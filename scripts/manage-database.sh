#!/bin/bash

# Cloud SQL Database Management Script
# Usage: ./scripts/manage-database.sh [command] [options]

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
PROJECT_ID=${GCP_PROJECT_ID:-""}
INSTANCE_NAME=${DB_INSTANCE_NAME:-"cost-calculator-db"}
DB_NAME=${DB_NAME:-"cost_calculator"}
DB_USER=${DB_USER:-"postgres"}
DB_PASSWORD=${GCP_DB_PASSWORD:-""}
REGION=${GCP_REGION:-"asia-east1"}

# Functions
print_header() {
    echo -e "${BLUE}========================================${NC}"
    echo -e "${BLUE}$1${NC}"
    echo -e "${BLUE}========================================${NC}"
}

print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

# Show usage
show_usage() {
    echo "Google Cloud SQL 數據庫管理工具"
    echo ""
    echo "用法: $0 [command] [options]"
    echo ""
    echo "命令："
    echo "  migrate               運行數據庫遷移"
    echo "  seed                  填充初始數據"
    echo "  backup                創建備份"
    echo "  restore [backup-id]   從備份恢復"
    echo "  connect               使用 Cloud SQL Proxy 連接到數據庫"
    echo "  info                  顯示數據庫信息"
    echo "  logs                  查看 Cloud SQL 日誌"
    echo "  help                  顯示此幫助信息"
    echo ""
}

# Connect to database using Cloud SQL Proxy
connect_database() {
    print_header "連接到 Cloud SQL 數據庫"

    # Get connection name
    CONNECTION_NAME=$(gcloud sql instances describe $INSTANCE_NAME \
        --project=$PROJECT_ID --format='value(connectionName)')

    print_info "連接名稱: $CONNECTION_NAME"
    print_info "啟動 Cloud SQL Proxy..."

    # Download proxy if not exists
    if [ ! -f "./cloud-sql-proxy" ]; then
        print_info "下載 Cloud SQL Proxy..."
        curl -o cloud-sql-proxy https://dl.google.com/cloudsql/cloud-sql-proxy.linux.amd64
        chmod +x cloud-sql-proxy
    fi

    # Start proxy in background
    ./cloud-sql-proxy $CONNECTION_NAME &
    PROXY_PID=$!

    print_success "Proxy 已啟動 (PID: $PROXY_PID)"
    print_info "本地連接字符串: postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME"
    print_info "按 Ctrl+C 停止 Proxy"

    wait $PROXY_PID
}

# Run database migrations
migrate_database() {
    print_header "運行數據庫遷移"

    # Check if running locally or on Cloud Run
    if [ -n "$GOOGLE_CLOUD_PROJECT" ] || gcloud config get-value project &> /dev/null; then
        print_info "檢測到 Cloud 環境，使用 Cloud Run Job..."
        
        # Get connection name
        CONNECTION_NAME=$(gcloud sql instances describe $INSTANCE_NAME \
            --project=$PROJECT_ID --format='value(connectionName)')

        # Build database URL
        if [ -z "$DB_PASSWORD" ]; then
            print_error "需要設置 GCP_DB_PASSWORD 環境變數"
            exit 1
        fi
        
        DATABASE_URL="postgresql://$DB_USER:$DB_PASSWORD@/$DB_NAME?host=/cloudsql/$CONNECTION_NAME"

        # Run migration as Cloud Run Job
        print_info "創建並執行遷移 Job..."
        gcloud run jobs execute cost-calculator-migration \
            --region=$REGION \
            --wait

        print_success "遷移完成"
    else
        print_info "檢測到本地環境"
        
        # Connect to database and run migrations
        cd packages/api
        
        # Create .env file if it doesn't exist
        if [ ! -f ".env" ]; then
            print_info "創建 .env 文件..."
            echo "DATABASE_URL=postgresql://$DB_USER:$DB_PASSWORD@localhost:5432/$DB_NAME" > .env
        fi

        print_info "運行 Prisma 遷移..."
        npx prisma migrate deploy

        print_success "遷移完成"
        
        cd ../..
    fi
}

# Seed initial data
seed_database() {
    print_header "填充初始數據"

    cd packages/api

    print_info "運行初始種子數據..."
    
    # Create a seed script if it doesn't exist
    if [ ! -f "prisma/seed.ts" ]; then
        print_info "創建初始種子腳本..."
        mkdir -p prisma
        
        cat > prisma/seed.ts << 'EOF'
import { PrismaClient, Decimal } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Clear existing data
  await prisma.calculationCache.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.exchangeRate.deleteMany({});
  await prisma.crawlLog.deleteMany({});

  // Seed exchange rates
  await prisma.exchangeRate.create({
    data: {
      currency: 'KRW',
      rate: new Decimal('1300.00'),
    },
  });

  await prisma.exchangeRate.create({
    data: {
      currency: 'CNY',
      rate: new Decimal('7.50'),
    },
  });

  console.log('✓ 初始數據已填充');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
EOF
    fi

    # Run seed
    npx ts-node prisma/seed.ts || npx prisma db seed

    print_success "初始數據已填充"
    cd ../..
}

# Show database info
show_info() {
    print_header "數據庫信息"

    # Get instance info
    gcloud sql instances describe $INSTANCE_NAME \
        --project=$PROJECT_ID \
        --format="table(
            name,
            databaseVersion,
            state,
            region,
            tier,
            publicIpAddress,
            settings.ipConfiguration.requireSsl
        )"

    echo ""
    print_info "連接信息："
    CONNECTION_NAME=$(gcloud sql instances describe $INSTANCE_NAME \
        --project=$PROJECT_ID --format='value(connectionName)')
    echo "連接名稱: $CONNECTION_NAME"

    echo ""
    print_info "備份信息："
    gcloud sql backups list \
        --instance=$INSTANCE_NAME \
        --project=$PROJECT_ID \
        --limit=5 \
        --format="table(name, status, windowStartTime)"

    echo ""
    print_info "數據庫列表："
    gcloud sql databases list \
        --instance=$INSTANCE_NAME \
        --project=$PROJECT_ID \
        --format="table(name)"
}

# View logs
view_logs() {
    print_header "Cloud SQL 日誌"

    gcloud sql operations list \
        --instance=$INSTANCE_NAME \
        --project=$PROJECT_ID \
        --limit=20 \
        --format="table(
            name,
            status,
            insertTime,
            operationType
        )"
}

# Create backup
create_backup() {
    print_header "創建備份"

    BACKUP_ID=$(date +%Y%m%d_%H%M%S)_backup

    print_info "創建備份: $BACKUP_ID..."

    gcloud sql backups create \
        --instance=$INSTANCE_NAME \
        --project=$PROJECT_ID \
        --description="Backup created on $(date)"

    print_success "備份已創建"

    # List recent backups
    echo ""
    print_info "最近的備份："
    gcloud sql backups list \
        --instance=$INSTANCE_NAME \
        --project=$PROJECT_ID \
        --limit=5 \
        --format="table(name, windowStartTime, status)"
}

# Restore from backup
restore_backup() {
    if [ -z "$1" ]; then
        print_error "請指定備份 ID"
        echo "用法: $0 restore [backup-id]"
        exit 1
    fi

    BACKUP_ID=$1

    print_header "從備份恢復"

    read -p "警告：這將覆蓋現有數據。確認繼續? (yes/no): " confirm
    if [ "$confirm" != "yes" ]; then
        print_info "已取消"
        exit 0
    fi

    print_info "從備份恢復: $BACKUP_ID..."

    gcloud sql backups restore $BACKUP_ID \
        --backup-instance=$INSTANCE_NAME \
        --project=$PROJECT_ID

    print_success "數據已恢復"
}

# Main
if [ -z "$PROJECT_ID" ]; then
    PROJECT_ID=$(gcloud config get-value project)
fi

case "${1:-help}" in
    migrate)
        migrate_database
        ;;
    seed)
        seed_database
        ;;
    backup)
        create_backup
        ;;
    restore)
        restore_backup "$2"
        ;;
    connect)
        connect_database
        ;;
    info)
        show_info
        ;;
    logs)
        view_logs
        ;;
    help)
        show_usage
        ;;
    *)
        print_error "未知命令: $1"
        show_usage
        exit 1
        ;;
esac
