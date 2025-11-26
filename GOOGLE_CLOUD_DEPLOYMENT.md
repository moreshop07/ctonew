# Google Cloud 部署指南 - 商品成本計算系統

## 目錄
1. [部署架構概述](#部署架構概述)
2. [前置條件](#前置條件)
3. [快速部署](#快速部署)
4. [詳細部署步驟](#詳細部署步驟)
5. [服務管理](#服務管理)
6. [常見問題](#常見問題)

## 部署架構概述

本系統採用無伺服器架構部署到 Google Cloud：

```
┌─────────────────────────────────────────────────────────────┐
│                     Internet / Users                          │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────┐      ┌──────────────────┐             │
│  │ Cloud CDN / LB   │      │ Cloud Armor      │             │
│  └────────┬─────────┘      └────────┬─────────┘             │
│           │                         │                        │
│  ┌────────▼──────────────┐ ┌───────▼──────────────┐         │
│  │   Cloud Run (Web)     │ │   Cloud Run (API)    │         │
│  │   - React Vite App    │ │   - Express.js       │         │
│  │   - Frontend Assets   │ │   - REST Endpoints   │         │
│  │   - Static Files      │ │   - Business Logic   │         │
│  └────────┬──────────────┘ └───────┬──────────────┘         │
│           │                        │                        │
│           └────────────┬───────────┘                        │
│                        │                                    │
│                 ┌──────▼──────┐                            │
│                 │ Cloud SQL   │                            │
│                 │ PostgreSQL  │                            │
│                 │             │                            │
│                 │ - Products  │                            │
│                 │ - Rates     │                            │
│                 │ - Logs      │                            │
│                 └─────────────┘                            │
│                        │                                    │
│           ┌────────────┴────────────┐                      │
│           │                         │                      │
│    ┌──────▼──────┐         ┌───────▼────────┐             │
│    │   Cloud     │         │  Cloud Tasks   │             │
│    │ Scheduler   │         │   (Queue)      │             │
│    │ (定時觸發) │         │ (非同步任務)  │             │
│    └──────┬──────┘         └───────┬────────┘             │
│           │                         │                      │
│           └────────────┬────────────┘                      │
│                        │                                    │
│                 ┌──────▼──────┐                            │
│                 │  Crawler    │                            │
│                 │  Service    │                            │
│                 │ (定期抓取) │                            │
│                 └─────────────┘                            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## 前置條件

### 1. 系統需求
- Google Cloud 賬戶（需要計費卡）
- gcloud CLI 工具（版本 >= 400）
- Docker 和 Docker CLI（版本 >= 20）
- Node.js >= 18 和 npm/pnpm

### 2. 安裝 gcloud CLI

**Mac:**
```bash
curl https://sdk.cloud.google.com | bash
exec -l $SHELL
gcloud init
```

**Linux:**
```bash
curl https://sdk.cloud.google.com | bash
exec -l $SHELL
gcloud init
```

**Windows:**
下載並運行 [Google Cloud SDK 安裝程序](https://cloud.google.com/sdk/docs/install-sdk)

### 3. Google Cloud 項目設置

1. 訪問 [Google Cloud Console](https://console.cloud.google.com/)
2. 創建新項目
3. 啟用計費（需要信用卡）
4. 記錄項目 ID

## 快速部署

### 最簡單的方式 - 使用部署腳本

```bash
# 1. 克隆或進入項目目錄
cd /path/to/cost-calculator

# 2. 執行部署腳本
export GCP_PROJECT_ID="your-project-id"
export GCP_REGION="asia-east1"  # 或其他區域
export GCP_DB_PASSWORD="your-secure-password"

./scripts/deploy-gcp.sh
```

腳本將自動：
- ✓ 檢查環境和工具
- ✓ 配置 Google Cloud 專案
- ✓ 創建 Cloud SQL 數據庫
- ✓ 構建並推送 Docker 鏡像
- ✓ 部署 API 和 Web 應用到 Cloud Run
- ✓ 配置環境變數
- ✓ 顯示最終訪問 URL

### 部署後訪問

部署完成後，腳本將顯示：
```
API: https://cost-calculator-api-xxxxx.run.app
Web: https://cost-calculator-web-xxxxx.run.app
```

訪問 Web URL 即可使用系統。

## 詳細部署步驟

### 步驟 1: 設置 Google Cloud 專案

```bash
# 登入 Google Cloud
gcloud auth login

# 設置項目
gcloud config set project YOUR_PROJECT_ID

# 啟用必要的 APIs
gcloud services enable \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  sqladmin.googleapis.com \
  compute.googleapis.com \
  containerregistry.googleapis.com \
  cloudscheduler.googleapis.com \
  cloudtasks.googleapis.com
```

### 步驟 2: 創建 Cloud SQL PostgreSQL 數據庫

```bash
# 創建 Cloud SQL 實例
gcloud sql instances create cost-calculator-db \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=asia-east1 \
  --storage-auto-increase \
  --no-backup

# 設置 postgres 用戶密碼
gcloud sql users set-password postgres \
  --instance=cost-calculator-db \
  --password=YOUR_SECURE_PASSWORD

# 創建數據庫
gcloud sql databases create cost_calculator \
  --instance=cost-calculator-db
```

### 步驟 3: 構建並推送 Docker 鏡像

```bash
# 配置 Docker 認證
gcloud auth configure-docker gcr.io

# 構建 API 鏡像
docker build -t gcr.io/YOUR_PROJECT_ID/cost-calculator-api:latest -f Dockerfile.api .

# 推送 API 鏡像
docker push gcr.io/YOUR_PROJECT_ID/cost-calculator-api:latest

# 構建 Web 鏡像
docker build -t gcr.io/YOUR_PROJECT_ID/cost-calculator-web:latest -f Dockerfile.web .

# 推送 Web 鏡像
docker push gcr.io/YOUR_PROJECT_ID/cost-calculator-web:latest
```

### 步驟 4: 部署 API 到 Cloud Run

```bash
# 獲取 Cloud SQL 連接名稱
DB_CONNECTION=$(gcloud sql instances describe cost-calculator-db \
  --format='value(connectionName)')

# 構建數據庫連接字符串
DATABASE_URL="postgresql://postgres:PASSWORD@/cost_calculator?host=/cloudsql/$DB_CONNECTION"

# 部署 API
gcloud run deploy cost-calculator-api \
  --image=gcr.io/YOUR_PROJECT_ID/cost-calculator-api:latest \
  --platform=managed \
  --region=asia-east1 \
  --allow-unauthenticated \
  --set-env-vars=DATABASE_URL="$DATABASE_URL",NODE_ENV=production \
  --memory=512Mi \
  --cpu=1 \
  --timeout=900s \
  --max-instances=100 \
  --add-cloudsql-instances=$DB_CONNECTION

# 獲取 API URL
API_URL=$(gcloud run services describe cost-calculator-api \
  --region=asia-east1 --format='value(status.url)')
```

### 步驟 5: 部署 Web 應用到 Cloud Run

```bash
# 使用上面獲得的 API_URL
gcloud run deploy cost-calculator-web \
  --image=gcr.io/YOUR_PROJECT_ID/cost-calculator-web:latest \
  --platform=managed \
  --region=asia-east1 \
  --allow-unauthenticated \
  --set-env-vars=VITE_API_BASE_URL=$API_URL,NODE_ENV=production \
  --memory=256Mi \
  --cpu=1 \
  --timeout=900s \
  --max-instances=100

# 獲取 Web URL
WEB_URL=$(gcloud run services describe cost-calculator-web \
  --region=asia-east1 --format='value(status.url)')

echo "應用已部署到: $WEB_URL"
```

### 步驟 6: 運行數據庫遷移

#### 方式 A: 使用 Cloud SQL Proxy（本地運行）

```bash
# 安裝 Cloud SQL Proxy
curl -o cloud-sql-proxy https://dl.google.com/cloudsql/cloud-sql-proxy.linux.amd64
chmod +x cloud-sql-proxy

# 在後台運行 proxy
./cloud-sql-proxy YOUR_PROJECT_ID:asia-east1:cost-calculator-db &

# 設置連接字符串
export DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/cost_calculator"

# 運行遷移
cd packages/api
npx prisma migrate deploy
```

#### 方式 B: 使用 Cloud Run Job（推薦）

```bash
# 創建一個一次性 Job 來運行遷移
gcloud run jobs create cost-calculator-migration \
  --image=gcr.io/YOUR_PROJECT_ID/cost-calculator-api:latest \
  --set-env-vars=DATABASE_URL="$DATABASE_URL",NODE_ENV=production \
  --add-cloudsql-instances=$DB_CONNECTION \
  --memory=512Mi \
  --cpu=1 \
  --region=asia-east1 \
  --tasks=1

# 執行 Job
gcloud run jobs execute cost-calculator-migration --region=asia-east1

# 監視執行進度
gcloud run jobs describe cost-calculator-migration --region=asia-east1
```

### 步驟 7: 配置爬蟲定時任務

#### 使用 Cloud Scheduler

```bash
# 創建 Cloud Scheduler Job（每日凌晨 2 點執行）
gcloud scheduler jobs create pubsub crawler-daily \
  --location=asia-east1 \
  --schedule="0 2 * * *" \
  --topic=cost-calculator-crawler \
  --message-body='{"action":"crawl_products"}'
```

#### 使用 Cloud Tasks（更強大的選項）

```bash
# 創建任務隊列
gcloud tasks queues create cost-calculator-tasks \
  --location=asia-east1

# 添加爬蟲任務
gcloud tasks create-app-engine-task \
  --queue=cost-calculator-tasks \
  --location=asia-east1 \
  --http-method=POST \
  --uri=https://cost-calculator-api-xxxxx.run.app/api/crawl \
  --oidc-service-account-email=YOUR_SERVICE_ACCOUNT@appspot.gserviceaccount.com \
  --schedule="0 2 * * *"
```

## 服務管理

### 查看服務狀態

```bash
# 查看 API 服務
gcloud run services describe cost-calculator-api --region=asia-east1

# 查看 Web 服務
gcloud run services describe cost-calculator-web --region=asia-east1

# 查看所有服務
gcloud run services list --region=asia-east1
```

### 查看日誌

```bash
# API 日誌
gcloud run logs read cost-calculator-api --region=asia-east1 --limit=50

# Web 日誌
gcloud run logs read cost-calculator-web --region=asia-east1 --limit=50

# 實時日誌監視（需要另一個終端）
gcloud run logs read cost-calculator-api --region=asia-east1 --follow
```

### 更新配置

```bash
# 更新環境變數
gcloud run services update cost-calculator-api \
  --update-env-vars=NODE_ENV=production \
  --region=asia-east1

# 調整資源限制
gcloud run services update cost-calculator-api \
  --memory=1Gi \
  --cpu=2 \
  --region=asia-east1

# 調整並發限制
gcloud run services update cost-calculator-api \
  --concurrency=80 \
  --region=asia-east1
```

### 調整成本優化設置

```bash
# 減少最大實例數（降低成本）
gcloud run services update cost-calculator-api \
  --max-instances=50 \
  --region=asia-east1

# 設置最小實例數（保證響應速度）
gcloud run services update cost-calculator-api \
  --min-instances=1 \
  --region=asia-east1
```

### 刪除服務

```bash
# 刪除 API 服務
gcloud run services delete cost-calculator-api --region=asia-east1

# 刪除 Web 服務
gcloud run services delete cost-calculator-web --region=asia-east1

# 刪除 Cloud SQL 實例
gcloud sql instances delete cost-calculator-db

# 刪除 Cloud Storage 存儲桶（如使用）
gsutil -m rm -r gs://cost-calculator-PROJECTID/
```

## 常見問題

### Q: 部署後無法訪問 API

**A:** 檢查以下幾點：
1. 確認 API 服務已啟動：`gcloud run services describe cost-calculator-api`
2. 查看日誌：`gcloud run logs read cost-calculator-api --limit=50`
3. 檢查數據庫連接字符串是否正確
4. 確認 Cloud SQL 實例正在運行

### Q: 數據庫連接超時

**A:** 解決方案：
1. 確認 Cloud SQL 實例在運行
2. 驗證 Cloud Run 服務已添加到 Cloud SQL（`--add-cloudsql-instances`）
3. 檢查 VPC 網絡設置（Cloud SQL 應該在公共 IP 上）
4. 驗證防火牆規則允許連接

### Q: Web 應用加載緩慢

**A:** 優化建議：
1. 啟用 Cloud CDN（`gcloud compute backend-services update ...`）
2. 增加 Web 應用的內存（`--memory=512Mi`）
3. 啟用最小實例數（`--min-instances=1`）
4. 使用 Cloud Armor 進行 DDoS 保護

### Q: 如何更新應用代碼

**A:** 步驟：
1. 修改代碼
2. 提交到 Git
3. 重新構建 Docker 鏡像：`docker build -t gcr.io/PROJECT/app:latest .`
4. 推送鏡像：`docker push gcr.io/PROJECT/app:latest`
5. 部署新版本：`gcloud run deploy app --image=gcr.io/PROJECT/app:latest`

### Q: 如何監視成本

**A:** 使用 Google Cloud Console：
1. 訪問 [Billing Dashboard](https://console.cloud.google.com/billing)
2. 查看成本分析
3. 設置預算告警
4. 使用 `gcloud compute instances list` 查看正在運行的資源

### Q: 如何設置自定義域名

**A:** 步驟：
1. 在 Cloud Run 服務上添加自定義域名
2. 驗證域名所有權
3. Cloud Run 會提供 CNAME 記錄
4. 在域名提供商更新 DNS 記錄

```bash
# 添加自定義域名
gcloud run domain-mappings create \
  --service=cost-calculator-web \
  --domain=calculator.example.com \
  --region=asia-east1
```

### Q: 生產環境應該使用哪些設置

**A:** 推薦配置：

```bash
# API 生產配置
gcloud run deploy cost-calculator-api \
  --memory=512Mi \
  --cpu=1 \
  --max-instances=100 \
  --min-instances=2 \
  --concurrency=80 \
  --timeout=900s

# Web 生產配置
gcloud run deploy cost-calculator-web \
  --memory=512Mi \
  --cpu=1 \
  --max-instances=50 \
  --min-instances=1 \
  --concurrency=50

# Cloud SQL 生產配置
gcloud sql instances patch cost-calculator-db \
  --tier=db-standard-2 \
  --enable-bin-log \
  --database-flags=max_connections=100
```

## 成本估算

基於亞洲區域（asia-east1）的月度成本估算：

| 組件 | 規格 | 月度成本 |
|------|------|--------|
| Cloud Run (API) | 512Mi, 100 req/s, 2 min instances | ~$50-100 |
| Cloud Run (Web) | 256Mi, 50 req/s, 1 min instance | ~$30-50 |
| Cloud SQL | db-f1-micro, 5GB 存儲 | ~$15-20 |
| Cloud CDN | ~1TB 流量 | ~$50-100 |
| **總計** | - | **~$150-270** |

**成本優化建議：**
1. 使用預留實例（年度或多年承諾降低 30-70%）
2. 關閉非必需服務
3. 設置自動擴展策略
4. 監視並刪除未使用的資源

## 備份和恢復

### 自動備份

```bash
# 啟用備份
gcloud sql backups create \
  --instance=cost-calculator-db

# 配置自動備份
gcloud sql instances patch cost-calculator-db \
  --backup-start-time=03:00 \
  --retained-backups-count=30
```

### 手動備份

```bash
# 創建備份
gcloud sql backups create \
  --instance=cost-calculator-db \
  --description="Manual backup"

# 列出備份
gcloud sql backups list --instance=cost-calculator-db

# 從備份恢復（需要停止服務）
gcloud sql backups restore BACKUP_ID \
  --backup-instance=cost-calculator-db
```

## 安全最佳實踐

### 1. 使用 Secret Manager 存儲敏感信息

```bash
# 創建密鑰
echo -n "your-db-password" | gcloud secrets create db-password --data-file=-

# 授予 Cloud Run 訪問權限
gcloud secrets add-iam-policy-binding db-password \
  --member=serviceAccount:YOUR_PROJECT@appspot.gserviceaccount.com \
  --role=roles/secretmanager.secretAccessor

# 在部署中使用
gcloud run deploy cost-calculator-api \
  --set-env-vars=DATABASE_PASSWORD=gcp-secret:db-password:latest
```

### 2. 啟用 Cloud Armor

```bash
# 創建 Cloud Armor 安全策略
gcloud compute security-policies create cost-calculator-policy \
  --type=CLOUD_ARMOR

# 添加規則
gcloud compute security-policies rules create 1 \
  --security-policy=cost-calculator-policy \
  --action=deny-403 \
  --expression='origin.region_code == "CN"'
```

### 3. 啟用審計日誌

```bash
# 啟用 Cloud Logging
gcloud logging write cost-calculator-log "Application started" \
  --severity=INFO

# 查看所有日誌
gcloud logging read "resource.type=cloud_run_revision" --limit=50
```

## 聯繫支持

- **Google Cloud 支持：** https://cloud.google.com/support
- **文檔：** https://cloud.google.com/docs
- **社區：** https://stackoverflow.com/questions/tagged/google-cloud-platform

---

**最後更新：** 2024 年 11 月
**版本：** 1.0.0
