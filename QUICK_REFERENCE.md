# Google Cloud 部署 - 快速參考

## 🚀 一鍵部署命令

```bash
export GCP_PROJECT_ID="your-project-id"
export GCP_REGION="asia-east1"
export GCP_DB_PASSWORD="secure-password"
./scripts/deploy-gcp.sh
```

**預期時間：** 10-15 分鐘  
**結果：** 可訪問的 Web URL 和 API URL

## 📚 快速文檔查詢

| 需求 | 文檔 | 內容 |
|------|------|------|
| 馬上部署 | GOOGLE_CLOUD_QUICKSTART.md | 5 分鐘快速指南 |
| 詳細步驟 | GOOGLE_CLOUD_DEPLOYMENT.md | 完整部署指南 |
| 驗證部署 | DEPLOYMENT_CHECKLIST.md | 檢查清單 |
| 文件概覽 | GCP_DEPLOYMENT_README.md | 所有文件說明 |
| 部署摘要 | DEPLOYMENT_SUMMARY.md | 交付成果總結 |

## ⚡ 常用命令

### 部署和更新
```bash
# 一鍵部署
./scripts/deploy-gcp.sh

# 查看部署進度
gcloud run services list

# 更新代碼後重新部署
docker build -t gcr.io/$GCP_PROJECT_ID/cost-calculator-api:latest -f Dockerfile.api .
docker push gcr.io/$GCP_PROJECT_ID/cost-calculator-api:latest
gcloud run deploy cost-calculator-api --image=gcr.io/$GCP_PROJECT_ID/cost-calculator-api:latest --region=asia-east1
```

### 數據庫管理
```bash
# 運行遷移
./scripts/manage-database.sh migrate

# 連接到數據庫
./scripts/manage-database.sh connect

# 創建備份
./scripts/manage-database.sh backup

# 查看數據庫信息
./scripts/manage-database.sh info
```

### 爬蟲管理
```bash
# 設置定時爬蟲
./scripts/setup-scheduler.sh setup

# 列出所有任務
./scripts/setup-scheduler.sh list

# 立即執行爬蟲
./scripts/setup-scheduler.sh run cost-calculator-daily-crawl

# 查看爬蟲日誌
./scripts/setup-scheduler.sh logs

# 暫停爬蟲
./scripts/setup-scheduler.sh pause cost-calculator-daily-crawl

# 恢復爬蟲
./scripts/setup-scheduler.sh resume cost-calculator-daily-crawl
```

### 日誌和監視
```bash
# 查看 API 日誌（最後 50 行）
gcloud run logs read cost-calculator-api --limit=50

# 實時監視 API 日誌
gcloud run logs read cost-calculator-api --follow

# 查看 Web 日誌
gcloud run logs read cost-calculator-web --limit=50

# 查看所有 Cloud Run 服務
gcloud run services list --region=asia-east1

# 查看服務詳情
gcloud run services describe cost-calculator-api --region=asia-east1
```

### 診斷
```bash
# 檢查 API 健康
curl https://cost-calculator-api-xxxxx.run.app/health

# 測試搜索
curl "https://cost-calculator-api-xxxxx.run.app/products?query=test"

# 測試計算
curl -X POST https://cost-calculator-api-xxxxx.run.app/calculate \
  -H "Content-Type: application/json" \
  -d '{"productIds":[1],"quantities":[10]}'
```

## 🔧 環境變數

```bash
# 必需
export GCP_PROJECT_ID="your-google-cloud-project-id"
export GCP_REGION="asia-east1"  # 或 us-central1, europe-west1
export GCP_DB_PASSWORD="YourSecurePassword123!"

# 可選
export SCHEDULE_PATTERN="0 2 * * *"  # Cron pattern (default: 每日 2 AM UTC)
```

## 📊 系統詳情

### 部署後的 URL（示例）
- **Web 應用：** https://cost-calculator-web-abc123.run.app
- **API：** https://cost-calculator-api-xyz789.run.app
- **數據庫：** Cloud SQL (cost-calculator-db)

### API 端點
| 端點 | 方法 | 說明 |
|------|------|------|
| `/health` | GET | 健康檢查 |
| `/products` | GET | 搜索產品 (query=搜索詞) |
| `/api/rates` | GET | 獲取匯率 |
| `/api/rates/:currency` | GET | 獲取特定匯率 |
| `/calculate` | POST | 計算成本 |
| `/exchange-rates` | POST | 更新匯率 |
| `/api/crawl` | POST | 觸發爬蟲 |
| `/api/logs` | GET | 獲取爬蟲日誌 |

### 數據庫表
- `products` - 商品信息
- `exchange_rates` - 匯率
- `calculations_cache` - 計算結果緩存
- `crawl_logs` - 爬蟲執行日誌

## ❌ 故障排除

| 問題 | 解決方案 |
|------|--------|
| 無法連接到數據庫 | `gcloud sql instances describe cost-calculator-db` 檢查狀態 |
| API 返回 500 | `gcloud run logs read cost-calculator-api --limit=100` 查看錯誤 |
| Web 無法載入 | 檢查環境變數：`gcloud run services describe cost-calculator-web` |
| 爬蟲不執行 | `./scripts/setup-scheduler.sh logs` 查看日誌 |

## 💰 成本控制

```bash
# 減少最大實例（降低成本）
gcloud run services update cost-calculator-api --max-instances=10 --region=asia-east1

# 設置最小實例為 0（完全按需付費）
gcloud run services update cost-calculator-api --min-instances=0 --region=asia-east1

# 調整內存和 CPU（降低單個實例成本）
gcloud run services update cost-calculator-api --memory=256Mi --cpu=0.5 --region=asia-east1
```

## 🔐 安全檢查

- [ ] 使用強密碼（>12 個字符）
- [ ] 啟用 HTTPS（Google Cloud 自動）
- [ ] 檢查防火牆規則
- [ ] 啟用審計日誌
- [ ] 定期備份數據庫

## 📋 部署檢查清單

- [ ] 已閱讀 GOOGLE_CLOUD_QUICKSTART.md
- [ ] 已創建 Google Cloud 項目
- [ ] 已啟用計費
- [ ] 已設置環境變數
- [ ] 已執行 `./scripts/deploy-gcp.sh`
- [ ] 已運行 `./scripts/manage-database.sh migrate`
- [ ] 已執行 `./scripts/setup-scheduler.sh setup`
- [ ] 已訪問 Web URL 驗證功能
- [ ] 已驗證 API 健康狀態
- [ ] 已測試爬蟲

## 🎯 成功標誌

✅ 所有檢查清單完成時：
- Web 應用可在瀏覽器中打開
- 搜索功能正常
- 計算功能正常
- 爬蟲定時執行
- 所有文字為繁體中文

## 📞 獲取幫助

1. 查看相關文檔（見上表）
2. 查看 Google Cloud 官方文檔：https://cloud.google.com/docs
3. Stack Overflow 標記 `google-cloud-platform`

## 📁 部署文件清單

```
根目錄/
├── Dockerfile.api              # API 容器
├── Dockerfile.web              # Web 容器
├── .dockerignore               # Docker 忽略
├── cloudbuild-api.yaml         # API 構建管道
├── cloudbuild-web.yaml         # Web 構建管道
├── service-api.yaml            # API 服務配置
├── service-web.yaml            # Web 服務配置
├── scripts/
│   ├── deploy-gcp.sh          # 一鍵部署
│   ├── manage-database.sh     # 數據庫管理
│   └── setup-scheduler.sh     # 爬蟲設置
├── GOOGLE_CLOUD_QUICKSTART.md     # ⭐ 開始這裡
├── GOOGLE_CLOUD_DEPLOYMENT.md     # 完整指南
├── DEPLOYMENT_CHECKLIST.md        # 驗證清單
├── GCP_DEPLOYMENT_README.md       # 文件概覽
├── DEPLOYMENT_SUMMARY.md          # 交付摘要
└── QUICK_REFERENCE.md            # 本文件
```

---

**最後更新：** 2024 年 11 月 23 日  
**版本：** 1.0.0
