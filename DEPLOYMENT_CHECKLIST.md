# Google Cloud 部署檢查清單

這份檢查清單將幫助您確保所有部署步驟都正確完成。

## 前置條件檢查

- [ ] 已創建 Google Cloud 賬戶
- [ ] 已啟用計費
- [ ] 已創建新項目或選擇現有項目
- [ ] 已安裝 `gcloud` CLI（版本 >= 400）
- [ ] 已安裝 `docker` 和 `docker-cli`（版本 >= 20）
- [ ] 已安裝 Node.js >= 18 和 npm/pnpm
- [ ] 已使用 `gcloud auth login` 登入
- [ ] 已使用 `gcloud config set project YOUR_PROJECT_ID` 設置項目

## 環境變數設置

```bash
export GCP_PROJECT_ID="your-project-id"
export GCP_REGION="asia-east1"
export GCP_DB_PASSWORD="secure-password-with-12-chars-min"
```

- [ ] `GCP_PROJECT_ID` 已設置
- [ ] `GCP_REGION` 已設置（支持的區域：asia-east1, us-central1, europe-west1）
- [ ] `GCP_DB_PASSWORD` 已設置（至少 8 個字符）
- [ ] 環境變數已驗證：`echo $GCP_PROJECT_ID`

## API 啟用檢查

```bash
gcloud services list --enabled
```

- [ ] Cloud Run API 已啟用
- [ ] Cloud SQL API 已啟用
- [ ] Compute Engine API 已啟用
- [ ] Container Registry API 已啟用
- [ ] Cloud Scheduler API 已啟用
- [ ] Cloud Tasks API 已啟用
- [ ] Cloud Logging API 已啟用

## 代碼準備檢查

- [ ] 已從 Git 克隆最新代碼
- [ ] 已在正確的分支上工作（`deploy-cost-calculator-gcp`）
- [ ] 已檢查所有代碼是否已提交
- [ ] 無 `.env` 文件在工作目錄中
- [ ] `Dockerfile.api` 和 `Dockerfile.web` 存在
- [ ] 部署腳本可執行：`ls -la scripts/deploy-*.sh`

## 部署步驟

### 自動部署（推薦）

```bash
./scripts/deploy-gcp.sh
```

- [ ] 腳本執行無錯誤
- [ ] 選擇了正確的區域
- [ ] 提供了安全的數據庫密碼
- [ ] Cloud SQL 實例已創建
- [ ] Docker 鏡像已構建
- [ ] Docker 鏡像已推送到 Container Registry
- [ ] API 服務已部署到 Cloud Run
- [ ] Web 服務已部署到 Cloud Run

### 或者使用手動部署步驟

```bash
# 步驟 1: 設置 Google Cloud 項目
gcloud config set project $GCP_PROJECT_ID
gcloud services enable cloudbuild.googleapis.com run.googleapis.com sqladmin.googleapis.com
```

- [ ] 項目設置完成
- [ ] 所有必要的 APIs 已啟用

```bash
# 步驟 2: 創建 Cloud SQL
gcloud sql instances create cost-calculator-db \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=$GCP_REGION
```

- [ ] Cloud SQL 實例已創建
- [ ] 數據庫實例名稱正確

```bash
# 步驟 3: 設置數據庫密碼和創建數據庫
gcloud sql users set-password postgres \
  --instance=cost-calculator-db \
  --password=$GCP_DB_PASSWORD

gcloud sql databases create cost_calculator \
  --instance=cost-calculator-db
```

- [ ] 密碼已設置
- [ ] 數據庫已創建

```bash
# 步驟 4: 構建並推送鏡像
gcloud auth configure-docker gcr.io

docker build -t gcr.io/$GCP_PROJECT_ID/cost-calculator-api:latest -f Dockerfile.api .
docker push gcr.io/$GCP_PROJECT_ID/cost-calculator-api:latest

docker build -t gcr.io/$GCP_PROJECT_ID/cost-calculator-web:latest -f Dockerfile.web .
docker push gcr.io/$GCP_PROJECT_ID/cost-calculator-web:latest
```

- [ ] API 鏡像已構建
- [ ] API 鏡像已推送
- [ ] Web 鏡像已構建
- [ ] Web 鏡像已推送

```bash
# 步驟 5: 部署到 Cloud Run
# 獲取 Cloud SQL 連接名稱
DB_CONNECTION=$(gcloud sql instances describe cost-calculator-db \
  --format='value(connectionName)' --project=$GCP_PROJECT_ID)

DATABASE_URL="postgresql://postgres:$GCP_DB_PASSWORD@/$DB_NAME?host=/cloudsql/$DB_CONNECTION"

# 部署 API
gcloud run deploy cost-calculator-api \
  --image=gcr.io/$GCP_PROJECT_ID/cost-calculator-api:latest \
  --platform=managed \
  --region=$GCP_REGION \
  --allow-unauthenticated \
  --set-env-vars=DATABASE_URL="$DATABASE_URL",NODE_ENV=production \
  --memory=512Mi \
  --cpu=1 \
  --add-cloudsql-instances=$DB_CONNECTION
```

- [ ] API 已部署到 Cloud Run
- [ ] API 健康檢查正常（訪問 `/health` 端點）

```bash
# 部署 Web
API_URL=$(gcloud run services describe cost-calculator-api \
  --region=$GCP_REGION --format='value(status.url)' --project=$GCP_PROJECT_ID)

gcloud run deploy cost-calculator-web \
  --image=gcr.io/$GCP_PROJECT_ID/cost-calculator-web:latest \
  --platform=managed \
  --region=$GCP_REGION \
  --allow-unauthenticated \
  --set-env-vars=VITE_API_BASE_URL=$API_URL,NODE_ENV=production \
  --memory=256Mi \
  --cpu=1
```

- [ ] Web 已部署到 Cloud Run
- [ ] Web 應用可在瀏覽器中打開

## 數據庫配置

```bash
# 運行遷移
./scripts/manage-database.sh migrate
```

- [ ] 數據庫遷移已完成
- [ ] 所有表都已創建
- [ ] 沒有遷移錯誤

```bash
# 填充初始數據（可選）
./scripts/manage-database.sh seed
```

- [ ] 初始數據已填充（如果需要）
- [ ] 可以查詢產品列表

## 爬蟲配置

```bash
# 設置定時任務
./scripts/setup-scheduler.sh setup
```

- [ ] Cloud Scheduler 任務已創建
- [ ] 定時模式正確（每日 2 AM UTC）
- [ ] Cloud Tasks 隊列已創建

```bash
# 測試爬蟲
./scripts/setup-scheduler.sh run cost-calculator-daily-crawl
```

- [ ] 爬蟲任務成功執行
- [ ] 沒有錯誤日誌
- [ ] 爬蟲日誌可查看

## 功能驗證

### Web 應用驗證

訪問 Web 應用 URL（來自部署輸出）：

- [ ] 頁面加載正常
- [ ] 所有文字都是繁體中文
- [ ] 搜索功能可用
- [ ] 能夠搜索到產品
- [ ] 計算功能正常
- [ ] 匯率編輯功能可用
- [ ] 沒有 JavaScript 錯誤

### API 驗證

```bash
# 檢查 API 健康狀態
curl https://cost-calculator-api-xxxxx.run.app/health
```

- [ ] 返回 200 狀態碼
- [ ] 返回 `{"status":"ok"}`

```bash
# 測試搜索功能
curl "https://cost-calculator-api-xxxxx.run.app/products?query=test"
```

- [ ] 返回產品列表或空數組

```bash
# 測試計算功能
curl -X POST https://cost-calculator-api-xxxxx.run.app/calculate \
  -H "Content-Type: application/json" \
  -d '{"productIds":[1],"quantities":[10]}'
```

- [ ] 返回計算結果
- [ ] 包含所有必要的計算字段

### 數據庫驗證

```bash
# 連接並查看表
./scripts/manage-database.sh connect
```

在 psql 中：
```sql
SELECT * FROM products LIMIT 5;
SELECT * FROM exchange_rates;
SELECT * FROM crawl_logs ORDER BY created_at DESC LIMIT 5;
```

- [ ] `products` 表有數據（或為空）
- [ ] `exchange_rates` 表有匯率
- [ ] `crawl_logs` 表記錄爬蟲執行

## 監視和日誌

```bash
# 查看服務日誌
gcloud run logs read cost-calculator-api --limit=50
gcloud run logs read cost-calculator-web --limit=50
```

- [ ] 沒有 ERROR 級別日誌（除非預期）
- [ ] 服務健康狀態正常

```bash
# 查看爬蟲日誌
./scripts/setup-scheduler.sh logs
```

- [ ] 爬蟲執行日誌可見
- [ ] 最後的執行結果是成功的

## 生產檢查

### 安全檢查

- [ ] 所有服務都設置了 `--allow-unauthenticated`（前端應用）或適當的認證
- [ ] 敏感信息不在代碼中硬編碼
- [ ] 環境變數已正確設置
- [ ] 數據庫密碼已更改為強密碼
- [ ] SSL/TLS 已啟用（Google Cloud 自動提供）

### 性能檢查

- [ ] API 響應時間正常（< 1 秒）
- [ ] Web 應用加載時間正常（< 3 秒）
- [ ] 沒有明顯的內存洩漏
- [ ] 沒有明顯的 CPU 峰值

### 成本檢查

```bash
# 查看成本估算
gcloud billing accounts list
```

- [ ] 已查看估計的月度成本
- [ ] 成本在預期範圍內
- [ ] 已設置預算告警（可選）

## 備份和恢復

```bash
# 創建初始備份
./scripts/manage-database.sh backup
```

- [ ] 備份已成功創建
- [ ] 備份列表可查看

## 文檔和維護

- [ ] 已閱讀完整的部署文檔（GOOGLE_CLOUD_DEPLOYMENT.md）
- [ ] 已保存 API URL 和 Web URL
- [ ] 已保存 Google Cloud 項目 ID
- [ ] 已保存數據庫實例名稱
- [ ] 已理解如何更新應用
- [ ] 已理解如何管理成本
- [ ] 已理解如何監視和排除故障

## 完成和後續步驟

- [ ] 部署檢查清單全部完成
- [ ] 所有功能已驗證
- [ ] 有備份計劃
- [ ] 有監視計劃
- [ ] 有維護計劃

### 后续優化（可選）

- [ ] 設置自定義域名
- [ ] 啟用 Cloud CDN
- [ ] 實施實時爬蟲邏輯
- [ ] 設置監視告警
- [ ] 實施用戶認證
- [ ] 設置容量規劃

## 常見問題

### 部署失敗？

查看日誌：
```bash
gcloud run logs read cost-calculator-api --limit=100
gcloud run logs read cost-calculator-web --limit=100
```

查看錯誤和堆棧跟蹤。

### 無法連接到數據庫？

確認：
1. Cloud SQL 實例正在運行：`gcloud sql instances list`
2. 数据库已创建：`gcloud sql databases list --instance=cost-calculator-db`
3. 連接字符串正確：`./scripts/manage-database.sh info`
4. Cloud Run 有 Cloud SQL 連接：`gcloud run services describe cost-calculator-api`

### 應用很慢？

檢查：
1. 資源使用情況：`gcloud monitoring dashboards list`
2. 調整内存和 CPU：`gcloud run services update cost-calculator-api --memory=1Gi`
3. 增加最小實例數：`gcloud run services update cost-calculator-api --min-instances=1`

---

**部署日期：** ___________

**部署人員：** ___________

**備註：** _________________________________________________________

