#!/bin/bash

# Google Cloud Deployment Script for Cost Calculator System
# Usage: ./scripts/deploy-gcp.sh [options]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
PROJECT_ID=${GCP_PROJECT_ID:-""}
REGION=${GCP_REGION:-"asia-east1"}
API_SERVICE_NAME="cost-calculator-api"
WEB_SERVICE_NAME="cost-calculator-web"
DB_INSTANCE_NAME="cost-calculator-db"
DB_NAME="cost_calculator"
DB_USER="postgres"
DB_PASSWORD=${GCP_DB_PASSWORD:-""}
DB_VERSION="POSTGRES_15"
DOCKER_REGISTRY="gcr.io"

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

# Check prerequisites
check_prerequisites() {
    print_header "檢查前置條件"

    # Check gcloud CLI
    if ! command -v gcloud &> /dev/null; then
        print_error "gcloud CLI 未安裝，請訪問: https://cloud.google.com/sdk/docs/install"
        exit 1
    fi
    print_success "gcloud CLI 已安裝"

    # Check Docker
    if ! command -v docker &> /dev/null; then
        print_error "Docker 未安裝，請訪問: https://www.docker.com/products/docker-desktop"
        exit 1
    fi
    print_success "Docker 已安裝"

    # Check if logged in to gcloud
    if ! gcloud auth list --filter=status:ACTIVE --format="value(account)" &> /dev/null; then
        print_info "請登入 Google Cloud"
        gcloud auth login
    fi
    print_success "已登入 Google Cloud"
}

# Set up Google Cloud project
setup_project() {
    print_header "設置 Google Cloud 專案"

    if [ -z "$PROJECT_ID" ]; then
        print_info "請輸入 Google Cloud 專案 ID"
        read -p "Project ID: " PROJECT_ID
    fi

    gcloud config set project $PROJECT_ID
    print_success "專案設置為: $PROJECT_ID"

    # Enable required APIs
    print_info "啟用必要的 Google Cloud APIs..."
    gcloud services enable \
        cloudbuild.googleapis.com \
        run.googleapis.com \
        sqladmin.googleapis.com \
        compute.googleapis.com \
        containerregistry.googleapis.com \
        cloudscheduler.googleapis.com \
        cloudtasks.googleapis.com
    print_success "APIs 已啟用"
}

# Create Cloud SQL database
setup_database() {
    print_header "設置 Cloud SQL 數據庫"

    if [ -z "$DB_PASSWORD" ]; then
        print_info "請輸入數據庫密碼（postgres 用戶）"
        read -sp "Database password: " DB_PASSWORD
        echo
    fi

    # Check if instance already exists
    if gcloud sql instances describe $DB_INSTANCE_NAME --project=$PROJECT_ID &> /dev/null; then
        print_info "數據庫實例已存在: $DB_INSTANCE_NAME"
    else
        print_info "創建 Cloud SQL 實例..."
        gcloud sql instances create $DB_INSTANCE_NAME \
            --database-version=$DB_VERSION \
            --tier=db-f1-micro \
            --region=$REGION \
            --storage-auto-increase \
            --storage-auto-increase-limit=100 \
            --no-backup \
            --enable-bin-log
        print_success "Cloud SQL 實例已創建"
    fi

    # Set root password
    print_info "設置數據庫密碼..."
    gcloud sql users set-password postgres \
        --instance=$DB_INSTANCE_NAME \
        --password=$DB_PASSWORD
    print_success "數據庫密碼已設置"

    # Create database
    gcloud sql databases create $DB_NAME \
        --instance=$DB_INSTANCE_NAME || print_info "數據庫已存在"
    print_success "數據庫已創建或已存在"
}

# Build and push Docker images
build_images() {
    print_header "構建並推送 Docker 鏡像"

    # Configure Docker authentication
    gcloud auth configure-docker $DOCKER_REGISTRY

    # Build and push API image
    print_info "構建 API 鏡像..."
    docker build -t $DOCKER_REGISTRY/$PROJECT_ID/$API_SERVICE_NAME:latest -f Dockerfile.api .
    print_success "API 鏡像構建完成"

    print_info "推送 API 鏡像..."
    docker push $DOCKER_REGISTRY/$PROJECT_ID/$API_SERVICE_NAME:latest
    print_success "API 鏡像已推送"

    # Build and push Web image
    print_info "構建 Web 鏡像..."
    docker build -t $DOCKER_REGISTRY/$PROJECT_ID/$WEB_SERVICE_NAME:latest -f Dockerfile.web .
    print_success "Web 鏡像構建完成"

    print_info "推送 Web 鏡像..."
    docker push $DOCKER_REGISTRY/$PROJECT_ID/$WEB_SERVICE_NAME:latest
    print_success "Web 鏡像已推送"
}

# Deploy API to Cloud Run
deploy_api() {
    print_header "部署 API 到 Cloud Run"

    # Get Cloud SQL connection name
    DB_CONNECTION_NAME=$(gcloud sql instances describe $DB_INSTANCE_NAME \
        --format='value(connectionName)' --project=$PROJECT_ID)

    # Build database URL
    DATABASE_URL="postgresql://$DB_USER:$DB_PASSWORD@/$DB_NAME?host=/cloudsql/$DB_CONNECTION_NAME"

    print_info "部署 API 服務..."
    gcloud run deploy $API_SERVICE_NAME \
        --image=$DOCKER_REGISTRY/$PROJECT_ID/$API_SERVICE_NAME:latest \
        --platform=managed \
        --region=$REGION \
        --allow-unauthenticated \
        --set-env-vars=DATABASE_URL="$DATABASE_URL",NODE_ENV=production \
        --memory=512Mi \
        --cpu=1 \
        --timeout=900s \
        --max-instances=100 \
        --add-cloudsql-instances=$DB_CONNECTION_NAME

    # Get the API service URL
    API_URL=$(gcloud run services describe $API_SERVICE_NAME \
        --region=$REGION --format='value(status.url)' --project=$PROJECT_ID)

    print_success "API 已部署: $API_URL"
}

# Deploy Web to Cloud Run
deploy_web() {
    print_header "部署 Web 應用到 Cloud Run"

    # Get API URL from deployed service
    API_URL=$(gcloud run services describe $API_SERVICE_NAME \
        --region=$REGION --format='value(status.url)' --project=$PROJECT_ID)

    print_info "部署 Web 服務..."
    gcloud run deploy $WEB_SERVICE_NAME \
        --image=$DOCKER_REGISTRY/$PROJECT_ID/$WEB_SERVICE_NAME:latest \
        --platform=managed \
        --region=$REGION \
        --allow-unauthenticated \
        --set-env-vars=VITE_API_BASE_URL=$API_URL,NODE_ENV=production \
        --memory=256Mi \
        --cpu=1 \
        --timeout=900s \
        --max-instances=100

    # Get the Web service URL
    WEB_URL=$(gcloud run services describe $WEB_SERVICE_NAME \
        --region=$REGION --format='value(status.url)' --project=$PROJECT_ID)

    print_success "Web 應用已部署: $WEB_URL"
}

# Run database migrations
run_migrations() {
    print_header "運行數據庫遷移"

    # Get Cloud SQL connection info
    DB_CONNECTION_NAME=$(gcloud sql instances describe $DB_INSTANCE_NAME \
        --format='value(connectionName)' --project=$PROJECT_ID)

    # Note: This would need to be run in a container with proper networking
    # For now, we'll provide instructions
    print_info "數據庫遷移步驟："
    echo "1. 連接到 Cloud SQL 實例"
    echo "   gcloud sql connect $DB_INSTANCE_NAME --user=postgres"
    echo ""
    echo "2. 運行 Prisma 遷移"
    echo "   npx prisma migrate deploy"
    echo ""
    echo "3. 或通過 Cloud Run Job 運行遷移"
}

# Display final information
display_summary() {
    print_header "部署完成"

    API_URL=$(gcloud run services describe $API_SERVICE_NAME \
        --region=$REGION --format='value(status.url)' --project=$PROJECT_ID)
    WEB_URL=$(gcloud run services describe $WEB_SERVICE_NAME \
        --region=$REGION --format='value(status.url)' --project=$PROJECT_ID)

    echo ""
    echo -e "${GREEN}部署信息：${NC}"
    echo "專案 ID: $PROJECT_ID"
    echo "區域: $REGION"
    echo ""
    echo -e "${GREEN}服務 URL：${NC}"
    echo "API: $API_URL"
    echo "Web: $WEB_URL"
    echo ""
    echo -e "${GREEN}數據庫信息：${NC}"
    echo "實例名稱: $DB_INSTANCE_NAME"
    echo "數據庫名稱: $DB_NAME"
    echo "用戶名: $DB_USER"
    echo ""
    echo -e "${YELLOW}下一步：${NC}"
    echo "1. 訪問 Web 應用: $WEB_URL"
    echo "2. 運行數據庫遷移（見上面的說明）"
    echo "3. 配置爬蟲任務（Cloud Scheduler）"
    echo ""
}

# Main execution
main() {
    print_header "成本計算系統 Google Cloud 部署"
    
    check_prerequisites
    setup_project
    setup_database
    build_images
    deploy_api
    deploy_web
    run_migrations
    display_summary
}

# Run main function
main "$@"
