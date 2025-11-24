#!/bin/bash

# Cloud Scheduler Setup Script for Crawler Tasks
# Configures automatic product data refresh using Cloud Scheduler and Cloud Tasks

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
PROJECT_ID=${GCP_PROJECT_ID:-""}
REGION=${GCP_REGION:-"asia-east1"}
API_SERVICE_NAME="cost-calculator-api"
QUEUE_NAME="cost-calculator-crawler"
SCHEDULE_PATTERN=${SCHEDULE_PATTERN:-"0 2 * * *"}  # 每日 2 AM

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
    echo "Google Cloud Scheduler 設置工具"
    echo ""
    echo "用法: $0 [command]"
    echo ""
    echo "命令："
    echo "  setup           設置爬蟲定時任務"
    echo "  list            列出所有 Cloud Scheduler 任務"
    echo "  pause [job-id]  暫停任務"
    echo "  resume [job-id] 恢復任務"
    echo "  delete [job-id] 刪除任務"
    echo "  run [job-id]    立即運行任務"
    echo "  logs            查看爬蟲執行日誌"
    echo "  help            顯示幫助"
    echo ""
}

# Setup Cloud Scheduler
setup_scheduler() {
    print_header "設置爬蟲定時任務"

    if [ -z "$PROJECT_ID" ]; then
        PROJECT_ID=$(gcloud config get-value project)
    fi

    # Get API service URL
    print_info "獲取 API 服務 URL..."
    API_URL=$(gcloud run services describe $API_SERVICE_NAME \
        --region=$REGION \
        --format='value(status.url)' \
        --project=$PROJECT_ID 2>/dev/null)

    if [ -z "$API_URL" ]; then
        print_error "無法找到 API 服務，請先部署 API"
        exit 1
    fi

    print_success "API URL: $API_URL"

    # Option 1: Using Cloud Scheduler with HTTP target
    print_info ""
    print_info "方式 1: 使用 Cloud Scheduler (推薦)"
    
    # Create or update Cloud Scheduler Job
    JOB_NAME="cost-calculator-daily-crawl"
    
    if gcloud scheduler jobs describe $JOB_NAME --location=$REGION --project=$PROJECT_ID &> /dev/null; then
        print_info "更新現有的 Cloud Scheduler 任務..."
        
        gcloud scheduler jobs update http $JOB_NAME \
            --location=$REGION \
            --schedule="$SCHEDULE_PATTERN" \
            --uri="$API_URL/api/crawl" \
            --http-method=POST \
            --oidc-service-account-email=$(gcloud config get-value project)@appspot.gserviceaccount.com \
            --oidc-token-audience="$API_URL" \
            --time-zone="UTC" \
            --project=$PROJECT_ID
    else
        print_info "創建新的 Cloud Scheduler 任務..."
        
        # First, ensure the service account has the right permissions
        SERVICE_ACCOUNT=$(gcloud iam service-accounts list \
            --filter="displayName:cloud-run-api-sa" \
            --format='value(email)' \
            --project=$PROJECT_ID | head -1)
        
        if [ -z "$SERVICE_ACCOUNT" ]; then
            SERVICE_ACCOUNT="$(gcloud config get-value project)@appspot.gserviceaccount.com"
        fi

        gcloud scheduler jobs create http $JOB_NAME \
            --location=$REGION \
            --schedule="$SCHEDULE_PATTERN" \
            --uri="$API_URL/api/crawl" \
            --http-method=POST \
            --oidc-service-account-email=$SERVICE_ACCOUNT \
            --oidc-token-audience="$API_URL" \
            --time-zone="UTC" \
            --project=$PROJECT_ID
    fi

    print_success "Cloud Scheduler 任務已設置"
    print_info "調度模式: $SCHEDULE_PATTERN (UTC)"
    print_info "目標 URL: $API_URL/api/crawl"

    # Option 2: Using Cloud Tasks (for more control)
    echo ""
    print_info "方式 2: 配置 Cloud Tasks 隊列"
    
    # Create Cloud Tasks queue
    if ! gcloud tasks queues describe $QUEUE_NAME --location=$REGION --project=$PROJECT_ID &> /dev/null; then
        print_info "創建 Cloud Tasks 隊列..."
        
        gcloud tasks queues create $QUEUE_NAME \
            --location=$REGION \
            --max-concurrent-dispatches=1 \
            --max-dispatches-per-second=1 \
            --project=$PROJECT_ID
    fi
    
    print_success "Cloud Tasks 隊列已準備好"
    print_info "隊列名稱: $QUEUE_NAME"
    echo ""
    echo "使用 Cloud Tasks 添加任務的示例："
    echo "gcloud tasks create-app-engine-task crawl-task \\"
    echo "  --queue=$QUEUE_NAME \\"
    echo "  --location=$REGION \\"
    echo "  --http-method=POST \\"
    echo "  --uri=\"$API_URL/api/crawl\" \\"
    echo "  --project=$PROJECT_ID"
}

# List Cloud Scheduler jobs
list_jobs() {
    print_header "Cloud Scheduler 任務列表"

    gcloud scheduler jobs list \
        --location=$REGION \
        --format="table(
            name,
            schedule,
            state,
            lastExecutionTime,
            nextExecutionTime
        )" \
        --project=$PROJECT_ID
}

# Pause job
pause_job() {
    if [ -z "$1" ]; then
        print_error "請指定任務 ID"
        exit 1
    fi

    JOB_ID=$1

    print_info "暫停任務: $JOB_ID..."
    
    gcloud scheduler jobs pause $JOB_ID \
        --location=$REGION \
        --project=$PROJECT_ID

    print_success "任務已暫停"
}

# Resume job
resume_job() {
    if [ -z "$1" ]; then
        print_error "請指定任務 ID"
        exit 1
    fi

    JOB_ID=$1

    print_info "恢復任務: $JOB_ID..."
    
    gcloud scheduler jobs resume $JOB_ID \
        --location=$REGION \
        --project=$PROJECT_ID

    print_success "任務已恢復"
}

# Delete job
delete_job() {
    if [ -z "$1" ]; then
        print_error "請指定任務 ID"
        exit 1
    fi

    JOB_ID=$1

    read -p "確認刪除任務 $JOB_ID? (yes/no): " confirm
    if [ "$confirm" != "yes" ]; then
        print_info "已取消"
        return
    fi

    print_info "刪除任務: $JOB_ID..."
    
    gcloud scheduler jobs delete $JOB_ID \
        --location=$REGION \
        --project=$PROJECT_ID

    print_success "任務已刪除"
}

# Run job immediately
run_job() {
    if [ -z "$1" ]; then
        print_error "請指定任務 ID"
        exit 1
    fi

    JOB_ID=$1

    print_info "立即運行任務: $JOB_ID..."
    
    gcloud scheduler jobs run $JOB_ID \
        --location=$REGION \
        --project=$PROJECT_ID

    print_success "任務已觸發"
    print_info "檢查日誌: gcloud logs read \"resource.type=cloud_scheduler_job\""
}

# View crawler logs
view_logs() {
    print_header "爬蟲執行日誌"

    echo "查詢最近 50 條日誌..."
    echo ""

    # Try to find logs from the crawler endpoint
    gcloud logging read "resource.type=cloud_run_revision AND jsonPayload.crawler=true" \
        --limit=50 \
        --format="table(
            timestamp,
            jsonPayload.status,
            jsonPayload.message,
            severity
        )" \
        --project=$PROJECT_ID || \
    
    # Fallback to general Cloud Run logs
    gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=cost-calculator-api" \
        --limit=50 \
        --format="table(
            timestamp,
            textPayload,
            severity
        )" \
        --project=$PROJECT_ID
}

# Main
if [ -z "$PROJECT_ID" ]; then
    PROJECT_ID=$(gcloud config get-value project)
fi

case "${1:-setup}" in
    setup)
        setup_scheduler
        ;;
    list)
        list_jobs
        ;;
    pause)
        pause_job "$2"
        ;;
    resume)
        resume_job "$2"
        ;;
    delete)
        delete_job "$2"
        ;;
    run)
        run_job "$2"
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
