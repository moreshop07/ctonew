# 開始 Google Cloud 部署 - 成本計算系統

## ⚡ 快速開始（5 分鐘）

### 前置條件檢查
```bash
# 1. 檢查必要工具
gcloud --version        # 應顯示版本信息
docker --version        # 應顯示版本信息
node --version          # 應為 v20+
pnpm --version          # 應為 8.10.0+

# 2. 登入 Google Cloud
gcloud auth login
```

### 環境變量設置
```bash
# 在終端設置環境變量（必需）
export GCP_PROJECT_ID="your-project-id"          # 例: my-cost-calculator-project
export GCP_REGION="asia-east1"                   # 區域選項: asia-east1, us-central1, europe-west1
export GCP_DB_PASSWORD="your-secure-password"    # 至少 8 個字符，請使用強密碼！

# 驗證環境變量
echo $GCP_PROJECT_ID
echo $GCP_REGION
echo $GCP_DB_PASSWORD
```

### 一鍵部署
```bash
# 進入項目目錄
cd /path/to/project

# 執行部署腳本（需要 10-15 分鐘）
./scripts/deploy-gcp.sh
```

部署完成後，您會看到類似這樣的輸出：
```
API: https://cost-calculator-api-abc123xyz.run.app
Web: https://cost-calculator-web-def456uvw.run.app
```

---

## 📋 完整步驟說明

### 步驟 1️⃣ : 準備 Google Cloud 項目

#### 方法 A: 使用 Google Cloud Console
1. 訪問 https://console.cloud.google.com/
2. 創建新項目（頂部藍色 "Create Project" 按鈕）
3. 輸入項目名稱（例如: "cost-calculator"）
4. 點擊 "Create"
5. 等待項目創建完成（1-2 分鐘）
6. 記住項目 ID（例如: `cost-calculator-abc123`）

#### 方法 B: 使用 gcloud 命令行
```bash
# 列出現有項目
gcloud projects list

# 創建新項目（可選）
gcloud projects create my-cost-calculator --name="Cost Calculator"
gcloud config set project my-cost-calculator
```

### 步驟 2️⃣ : 啟用計費

1. 進入 Google Cloud Console
2. 點擊左側菜單 → "Billing"
3. 選擇您的項目
4. 如果沒有計費帳戶，點擊 "Create Billing Account"
5. 輸入付款方式（信用卡）
6. 完成驗證

**重要**: 免費試用會提供 $300 USD 額度，足以運行此項目一個月

### 步驟 3️⃣ : 設置本地環境

```bash
# 1. 克隆或進入項目
cd /path/to/cost-calculator-project

# 2. 安裝依賴（如果尚未安裝）
pnpm install

# 3. 驗證構建
pnpm build

# 4. 檢查構建輸出
ls -la packages/api/dist/
ls -la packages/web/dist/
```

### 步驟 4️⃣ : 配置 gcloud

```bash
# 1. 登入 Google Cloud
gcloud auth login

# 2. 設置默認項目
gcloud config set project YOUR_PROJECT_ID

# 3. 設置默認區域
gcloud config set compute/region asia-east1

# 4. 驗證配置
gcloud config list
```

### 步驟 5️⃣ : 執行部署

```bash
# 設置環境變量
export GCP_PROJECT_ID="your-project-id"
export GCP_REGION="asia-east1"
export GCP_DB_PASSWORD="YourSecurePassword123!"

# 執行部署腳本
./scripts/deploy-gcp.sh

# 腳本會自動執行以下操作：
# ✓ 檢查前置條件
# ✓ 設置 Google Cloud 項目
# ✓ 啟用必要的 APIs
# ✓ 創建 Cloud SQL PostgreSQL 實例
# ✓ 構建 Docker 鏡像
# ✓ 推送鏡像到 Google Container Registry
# ✓ 部署 API 到 Cloud Run
# ✓ 部署 Web 應用到 Cloud Run
# ✓ 配置數據庫連接
# ✓ 顯示最終 URL
```

---

## ✅ 驗證部署成功

部署完成後（10-15 分鐘），請執行以下驗證：

### 1. 檢查服務狀態
```bash
# 列出所有 Cloud Run 服務
gcloud run services list

# 應該看到 cost-calculator-api 和 cost-calculator-web
```

### 2. 測試 API 健康
```bash
# 獲取 API URL（從部署輸出複製）
API_URL="https://cost-calculator-api-xxxxx.run.app"

# 測試 API
curl $API_URL/health

# 應返回: {"status":"ok","environment":"production"}
```

### 3. 訪問 Web 應用
```bash
# 從部署輸出複製 Web URL，在瀏覽器中打開
# 應該看到成本計算應用
```

### 4. 測試搜索功能
```bash
# 在瀏覽器中：
# 1. 輸入搜索詞（例如: "test"）
# 2. 點擊搜索
# 3. 應返回產品列表
```

### 5. 測試計算功能
```bash
# 在瀏覽器中：
# 1. 選擇產品
# 2. 輸入數量
# 3. 點擊計算
# 4. 應顯示成本
```

---

## 📊 部署後的配置

### 運行數據庫遷移
```bash
./scripts/manage-database.sh migrate
```

### 配置爬蟲定時任務（可選）
```bash
# 設置每天凌晨 2 點 UTC 執行爬蟲
./scripts/setup-scheduler.sh setup

# 立即測試爬蟲
./scripts/setup-scheduler.sh run cost-calculator-daily-crawl

# 查看爬蟲日誌
./scripts/setup-scheduler.sh logs
```

---

## 🔍 監控和日誌

### 查看 API 日誌
```bash
# 最後 50 行
gcloud run logs read cost-calculator-api --limit=50

# 實時監控（按 Ctrl+C 停止）
gcloud run logs read cost-calculator-api --follow
```

### 查看 Web 日誌
```bash
# 最後 50 行
gcloud run logs read cost-calculator-web --limit=50
```

### 查看部署詳情
```bash
# API 詳情
gcloud run services describe cost-calculator-api --region=asia-east1

# Web 詳情
gcloud run services describe cost-calculator-web --region=asia-east1
```

---

## ❌ 常見問題和解決方案

### 問題: "找不到 gcloud 命令"
**解決方案**: 安裝 Google Cloud SDK
- macOS: `brew install google-cloud-sdk`
- Linux: `curl https://sdk.cloud.google.com | bash`
- Windows: 下載安裝程序 https://cloud.google.com/sdk/docs/install

### 問題: "權限被拒絕 (Permission denied)"
**解決方案**: 
```bash
gcloud auth login
gcloud auth application-default login
```

### 問題: "部署卡在'構建鏡像'"
**解決方案**: 
```bash
# 檢查 Docker 守護進程
docker ps

# 如果失敗，重啟 Docker
# macOS: 點擊菜單欄中的 Docker 圖標 > Restart
# Linux: sudo systemctl restart docker
```

### 問題: "無法連接到數據庫"
**解決方案**:
```bash
# 檢查 Cloud SQL 實例狀態
gcloud sql instances describe cost-calculator-db

# 檢查數據庫信息
./scripts/manage-database.sh info
```

### 問題: "部署失敗，返回 500 錯誤"
**解決方案**:
```bash
# 查看詳細日誌
gcloud run logs read cost-calculator-api --limit=100 --format=json

# 檢查環境變量
gcloud run services describe cost-calculator-api --region=asia-east1
```

---

## 💰 成本管理

### 查看成本
```bash
# 在 Google Cloud Console 查看
# 導航到: Cloud Console > Billing > Cost analysis
```

### 降低成本的方法
```bash
# 減少最大實例數量
gcloud run services update cost-calculator-api \
  --max-instances=10 \
  --region=asia-east1

# 設置最小實例為 0（完全按需）
gcloud run services update cost-calculator-api \
  --min-instances=0 \
  --region=asia-east1

# 減少內存使用
gcloud run services update cost-calculator-api \
  --memory=256Mi \
  --cpu=0.5 \
  --region=asia-east1
```

---

## 🔐 安全建議

1. **強密碼**: 為數據庫使用 >12 個字符的強密碼
2. **保密信息**: 不要在代碼中保存密碼，使用環境變量
3. **備份**: 定期創建數據庫備份
4. **日誌**: 監控和審計日誌以發現異常活動
5. **防火牆**: 配置 Cloud SQL 防火牆規則
6. **SSL/TLS**: Google Cloud 自動提供 HTTPS

---

## 📚 進階操作

### 配置自定義域名
```bash
gcloud run domain-mappings create \
  --service=cost-calculator-web \
  --domain=your-domain.com \
  --region=asia-east1
```

### 停止服務（暫不刪除）
```bash
# 無法直接暫停，但可以更新最大實例為 0
gcloud run services update cost-calculator-api \
  --max-instances=0 \
  --region=asia-east1
```

### 刪除部署
```bash
# 刪除 API 服務
gcloud run services delete cost-calculator-api --region=asia-east1

# 刪除 Web 服務
gcloud run services delete cost-calculator-web --region=asia-east1

# 刪除數據庫（警告：會刪除所有數據！）
gcloud sql instances delete cost-calculator-db
```

---

## 📖 更多文檔

- `DEPLOYMENT_REPORT.md` - 詳細的部署報告
- `GOOGLE_CLOUD_QUICKSTART.md` - 快速開始指南
- `GOOGLE_CLOUD_DEPLOYMENT.md` - 完整部署文檔
- `QUICK_REFERENCE.md` - 快速命令參考
- `DEPLOYMENT_CHECKLIST.md` - 驗證清單

---

## ✨ 就這麼簡單！

```bash
# 只需 3 個命令：

# 1. 設置環境變量
export GCP_PROJECT_ID="your-project-id"
export GCP_REGION="asia-east1"
export GCP_DB_PASSWORD="your-password"

# 2. 執行部署
./scripts/deploy-gcp.sh

# 3. 訪問您的應用
# https://cost-calculator-web-xxxxx.run.app
```

---

**祝您部署愉快！** 🚀
