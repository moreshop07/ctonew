# Google Cloud 快速部署指南 - 商品成本計算系統

## 5 分鐘快速部署

這個指南將幫助您在 5 分鐘內將應用部署到 Google Cloud。

### 前置準備（2 分鐘）

1. **創建 Google Cloud 賬戶並啟用計費**
   - 訪問 [Google Cloud Console](https://console.cloud.google.com/)
   - 創建新項目
   - 啟用計費功能

2. **安裝所需工具**
   ```bash
   # macOS
   brew install google-cloud-sdk
   
   # Linux
   curl https://sdk.cloud.google.com | bash
   
   # 驗證安裝
   gcloud --version
   docker --version
   ```

3. **登入並配置 gcloud**
   ```bash
   gcloud auth login
   gcloud config set project YOUR_PROJECT_ID
   ```

### 自動部署（3 分鐘）

使用我們提供的部署腳本一鍵部署：

```bash
# 設置環境變數
export GCP_PROJECT_ID="your-project-id"
export GCP_REGION="asia-east1"  # 也可選擇: us-central1, europe-west1
export GCP_DB_PASSWORD="your-secure-password"  # 最少 8 個字符

# 運行部署腳本
./scripts/deploy-gcp.sh
```

**就這麼簡單！** 腳本將自動：
- ✓ 檢查環境和依賴
- ✓ 配置 Google Cloud 項目
- ✓ 創建 Cloud SQL PostgreSQL 數據庫
- ✓ 構建 Docker 鏡像
- ✓ 部署 API 服務
- ✓ 部署 Web 應用
- ✓ 配置爬蟲定時任務
- ✓ 提供訪問 URL

### 訪問您的應用

部署完成後，您會看到類似的輸出：

```
API: https://cost-calculator-api-abc123.run.app
Web: https://cost-calculator-web-xyz789.run.app
```

**點擊 Web URL 開始使用！**

## 部署後的配置

### 1. 運行數據庫遷移

```bash
# 自動遷移（推薦）
./scripts/manage-database.sh migrate

# 或查看更多選項
./scripts/manage-database.sh help
```

### 2. 配置爬蟲定時任務

```bash
# 設置爬蟲每日運行（凌晨 2 點）
./scripts/setup-scheduler.sh setup

# 查看所有定時任務
./scripts/setup-scheduler.sh list

# 立即測試運行
./scripts/setup-scheduler.sh run cost-calculator-daily-crawl
```

### 3. 驗證部署

```bash
# 檢查 API 健康狀態
curl https://cost-calculator-api-xxxxx.run.app/health

# 查看爬蟲日誌
./scripts/setup-scheduler.sh logs
```

## 常見命令速查表

### 查看服務狀態

```bash
# 列出所有 Cloud Run 服務
gcloud run services list

# 查看 API 詳細信息
gcloud run services describe cost-calculator-api --region=asia-east1

# 查看 Web 詳細信息
gcloud run services describe cost-calculator-web --region=asia-east1
```

### 查看日誌

```bash
# 查看 API 最後 50 行日誌
gcloud run logs read cost-calculator-api --limit=50

# 查看 Web 最後 50 行日誌
gcloud run logs read cost-calculator-web --limit=50

# 實時監視日誌（按 Ctrl+C 停止）
gcloud run logs read cost-calculator-api --follow
```

### 管理數據庫

```bash
# 連接到數據庫進行查詢
./scripts/manage-database.sh connect

# 創建備份
./scripts/manage-database.sh backup

# 查看備份
gcloud sql backups list --instance=cost-calculator-db

# 查看數據庫信息
./scripts/manage-database.sh info
```

### 更新應用

```bash
# 修改代碼後，重新構建並部署
docker build -t gcr.io/YOUR_PROJECT_ID/cost-calculator-api:latest -f Dockerfile.api .
docker push gcr.io/YOUR_PROJECT_ID/cost-calculator-api:latest

gcloud run deploy cost-calculator-api \
  --image=gcr.io/YOUR_PROJECT_ID/cost-calculator-api:latest \
  --region=asia-east1
```

### 停止或刪除服務

```bash
# 暫停爬蟲任務
./scripts/setup-scheduler.sh pause cost-calculator-daily-crawl

# 恢復爬蟲任務
./scripts/setup-scheduler.sh resume cost-calculator-daily-crawl

# 刪除 API 服務
gcloud run services delete cost-calculator-api --region=asia-east1

# 刪除 Web 服務
gcloud run services delete cost-calculator-web --region=asia-east1

# 刪除數據庫（警告：會刪除所有數據）
gcloud sql instances delete cost-calculator-db
```

## 成本預估

基於 **亞洲地區（asia-east1）**，月度成本估算：

| 服務 | 規格 | 月度成本 |
|------|------|--------|
| Cloud Run (API) | 512MB 內存, 100 並發 | ~$50-100 |
| Cloud Run (Web) | 256MB 內存, 50 並發 | ~$30-50 |
| Cloud SQL | PostgreSQL, 5GB 存儲 | ~$15-25 |
| 總計 | - | **~$95-175** |

**降低成本的方法：**
1. 使用預留實例 (節省 25-70%)
2. 調整 `--min-instances=0` 減少閒置費用
3. 使用 Cloud Run 的按請求定價模式

## 下一步

1. **配置自定義域名**
   ```bash
   gcloud run domain-mappings create \
     --service=cost-calculator-web \
     --domain=your-domain.com \
     --region=asia-east1
   ```

2. **設置監控告警**
   - 訪問 [Google Cloud Monitoring](https://console.cloud.google.com/monitoring)
   - 為服務創建告警規則

3. **實施爬蟲邏輯**
   - 編輯 `/packages/api/src/index.ts` 中的爬蟲端點
   - 連接到真實的產品數據源
   - 定期抓取並更新數據庫

4. **啟用更多功能**
   - Cloud CDN 加速靜態資源
   - Cloud Armor 防護 DDoS 攻擊
   - Secret Manager 管理敏感信息

## 故障排除

### 部署卡住了？

```bash
# 查看部署狀態
gcloud run services describe cost-calculator-api --region=asia-east1

# 查看最近的日誌
gcloud run logs read cost-calculator-api --limit=100
```

### 無法連接到數據庫？

```bash
# 檢查 Cloud SQL 實例狀態
gcloud sql instances describe cost-calculator-db

# 檢查連接配置
./scripts/manage-database.sh info
```

### 應用返回 500 錯誤？

```bash
# 查看詳細錯誤日誌
gcloud logging read "resource.type=cloud_run_revision" --limit=50 --format=json
```

## 完整文檔

詳細的部署指南，包括手動步驟、配置選項和高級功能，請參閱：
[GOOGLE_CLOUD_DEPLOYMENT.md](./GOOGLE_CLOUD_DEPLOYMENT.md)

## 需要幫助？

- **Google Cloud 文檔：** https://cloud.google.com/docs
- **Cloud Run：** https://cloud.google.com/run/docs
- **Cloud SQL：** https://cloud.google.com/sql/docs
- **Stack Overflow：** 標記 `google-cloud-platform`

---

**部署愉快！** 🚀
