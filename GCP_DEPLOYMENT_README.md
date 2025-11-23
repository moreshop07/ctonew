# Google Cloud 部署 - 完整指南

## 📋 目錄和文件說明

本目錄包含了將商品成本計算系統部署到 Google Cloud 所需的所有文件和文檔。

### 📚 文檔文件

#### **GOOGLE_CLOUD_QUICKSTART.md** ⭐ 從這裡開始
快速部署指南 - 5 分鐘內部署應用。包含：
- 前置條件快速檢查
- 一鍵部署腳本使用
- 常見命令速查表
- 成本估算
- 故障排除

**適合場景：** 想快速部署到生產環境

#### **GOOGLE_CLOUD_DEPLOYMENT.md** 📖 詳細指南
完整的部署指南 - 包含所有細節。包含：
- 詳細的部署架構說明
- 逐步的手動部署步驟
- 服務管理和監視
- 備份和恢復
- 安全最佳實踐
- FAQ

**適合場景：** 需要理解每個部署步驟，或手動部署

#### **DEPLOYMENT_CHECKLIST.md** ✓ 驗證部署
部署檢查清單 - 確保所有步驟都完成。包含：
- 前置條件檢查
- 步驟驗證
- 功能驗證
- 生產檢查

**適合場景：** 確保部署完整且正確

### 🐳 Docker 文件

#### **Dockerfile.api**
API 服務的多階段構建 Dockerfile。
- 基礎鏡像：Node.js 20 Alpine
- 構建：TypeScript 編譯、Prisma 生成
- 運行：精簡的生產鏡像

#### **Dockerfile.web**
Web 應用的多階段構建 Dockerfile。
- 基礎鏡像：Node.js 20 Alpine
- 構建：Vite 打包
- 運行：使用 `serve` 提供靜態文件

#### **.dockerignore**
優化 Docker 構建的忽略文件。
- 排除不必要的文件和目錄
- 加速構建過程

### ☁️ Cloud Build 配置

#### **cloudbuild-api.yaml**
Cloud Build 管道配置（API 部署）。自動化流程：
1. 構建 Docker 鏡像
2. 推送到 Container Registry
3. 部署到 Cloud Run
4. 設置環境變數和資源限制

#### **cloudbuild-web.yaml**
Cloud Build 管道配置（Web 部署）。自動化流程：
1. 構建 Docker 鏡像
2. 推送到 Container Registry
3. 部署到 Cloud Run
4. 設置環境變數和資源限制

### ⚙️ Cloud Run 配置

#### **service-api.yaml**
Knative Service 配置文件（API）。定義：
- 容器規格
- 資源限制
- 環境變數
- 健康檢查
- 流量路由

#### **service-web.yaml**
Knative Service 配置文件（Web）。定義：
- 容器規格
- 資源限制
- 環境變數
- 健康檢查
- 流量路由

### 🔧 部署腳本

#### **scripts/deploy-gcp.sh** 🚀 主部署腳本
完整的一鍵部署腳本。自動：
- 檢查前置條件
- 配置 Google Cloud 項目
- 創建 Cloud SQL 數據庫
- 構建 Docker 鏡像
- 部署 API 和 Web 服務
- 提供訪問 URL

**使用方法：**
```bash
export GCP_PROJECT_ID="your-project"
export GCP_REGION="asia-east1"
export GCP_DB_PASSWORD="password"
./scripts/deploy-gcp.sh
```

#### **scripts/manage-database.sh** 🗄️ 數據庫管理
數據庫管理工具。功能：
- `migrate` - 運行數據庫遷移
- `seed` - 填充初始數據
- `backup` - 創建備份
- `restore` - 從備份恢復
- `connect` - 連接到數據庫
- `info` - 顯示數據庫信息
- `logs` - 查看數據庫操作日誌

**使用方法：**
```bash
./scripts/manage-database.sh migrate
./scripts/manage-database.sh backup
./scripts/manage-database.sh help
```

#### **scripts/setup-scheduler.sh** ⏰ 爬蟲調度
爬蟲定時任務設置。功能：
- `setup` - 設置定時爬蟲任務
- `list` - 列出所有任務
- `pause` - 暫停任務
- `resume` - 恢復任務
- `delete` - 刪除任務
- `run` - 立即運行任務
- `logs` - 查看爬蟲日誌

**使用方法：**
```bash
./scripts/setup-scheduler.sh setup
./scripts/setup-scheduler.sh list
./scripts/setup-scheduler.sh run cost-calculator-daily-crawl
```

## 🚀 快速開始

### 最簡單的方式（推薦）

```bash
# 1. 設置環境變數
export GCP_PROJECT_ID="your-google-cloud-project-id"
export GCP_REGION="asia-east1"
export GCP_DB_PASSWORD="YourSecurePassword123!"

# 2. 執行部署腳本
./scripts/deploy-gcp.sh

# 3. 等待部署完成（大約 10-15 分鐘）

# 4. 按照輸出中的 URL 訪問應用
```

### 完整部署流程

```bash
# 1. 快速部署
./scripts/deploy-gcp.sh

# 2. 運行數據庫遷移
./scripts/manage-database.sh migrate

# 3. 設置爬蟲任務
./scripts/setup-scheduler.sh setup

# 4. 驗證部署
./scripts/setup-scheduler.sh run cost-calculator-daily-crawl
```

## 📊 部署架構

```
Internet Users
      │
      ▼
┌──────────────────┐
│   Cloud CDN      │ (可選加速)
└────────┬─────────┘
         │
    ┌────┴─────┬──────────┐
    ▼          ▼          ▼
┌────────┐ ┌────────┐ ┌────────┐
│ Cloud  │ │ Cloud  │ │Artifact│
│  Run   │ │  Run   │ │Registry│
│ (Web)  │ │ (API)  │ │(Images)│
└────┬───┘ └───┬────┘ └────────┘
     │         │
     └────┬────┘
          ▼
     ┌─────────────┐
     │ Cloud SQL   │
     │(PostgreSQL) │
     └─────────────┘
          │
    ┌─────┴──────┐
    ▼            ▼
┌────────┐  ┌──────────┐
│Products│  │ Exchange │
│        │  │  Rates   │
└────────┘  └──────────┘
```

## 🔐 安全考慮

### 已實現的安全措施
- ✓ 使用強密碼保護數據庫
- ✓ 環境變數存儲敏感信息
- ✓ HTTPS 由 Google Cloud 自動提供
- ✓ 無需公開 Cloud SQL（通過 Cloud Run 連接）
- ✓ 容器運行於隔離的沙箱中

### 推薦的額外安全措施
- [ ] 使用 Google Cloud Secret Manager 存儲密碼
- [ ] 啟用 Cloud Armor 防護 DDoS
- [ ] 配置 VPC 和防火牆規則
- [ ] 啟用審計日誌
- [ ] 實施 API 認證和授權

## 💰 成本優化

### 月度成本估算
| 組件 | 規格 | 成本 |
|------|------|------|
| Cloud Run (API) | 512MB, 2 min inst. | $50-100 |
| Cloud Run (Web) | 256MB, 1 min inst. | $30-50 |
| Cloud SQL | PostgreSQL, 5GB | $15-25 |
| **總計** | - | **~$95-175** |

### 成本節約提示
1. **使用預留實例** - 節省 25-70%
2. **調整最小實例數** - `--min-instances=0` 時閒置無費用
3. **使用 Cloud CDN** - 加速且節省 egress 成本
4. **定期審查資源** - 刪除未使用的資源
5. **設置預算告警** - 避免超支

## 📞 故障排除

### 常見問題

**Q: 部署卡在構建階段？**
```bash
# 查看構建日誌
gcloud builds log --stream
```

**Q: 應用無法連接到數據庫？**
```bash
# 檢查連接配置
./scripts/manage-database.sh info

# 查看 Cloud Run 日誌
gcloud run logs read cost-calculator-api
```

**Q: Web 應用無法連接到 API？**
```bash
# 驗證 API URL 已正確設置
gcloud run services describe cost-calculator-api
# 檢查 Web 環境變數
gcloud run services describe cost-calculator-web
```

查看詳細的故障排除指南：[GOOGLE_CLOUD_DEPLOYMENT.md](./GOOGLE_CLOUD_DEPLOYMENT.md)

## 📖 完整文檔索引

| 文檔 | 用途 | 何時閱讀 |
|------|------|--------|
| GOOGLE_CLOUD_QUICKSTART.md | 快速部署 | 首次部署時 |
| GOOGLE_CLOUD_DEPLOYMENT.md | 完整指南 | 需要詳細步驟時 |
| DEPLOYMENT_CHECKLIST.md | 驗證部署 | 部署後驗證時 |
| GCP_DEPLOYMENT_README.md | 本文件 | 了解文件結構時 |

## 🔄 更新和維護

### 更新應用代碼

```bash
# 1. 修改代碼
# 編輯 packages/api 或 packages/web

# 2. 提交到 Git
git add .
git commit -m "Your changes"
git push

# 3. 重新部署
./scripts/deploy-gcp.sh
# 或手動重新構建和推送鏡像
```

### 備份和恢復

```bash
# 創建備份
./scripts/manage-database.sh backup

# 列出備份
gcloud sql backups list --instance=cost-calculator-db

# 從備份恢復
./scripts/manage-database.sh restore BACKUP_ID
```

### 監視和日誌

```bash
# 實時監視日誌
gcloud run logs read cost-calculator-api --follow

# 查看爬蟲日誌
./scripts/setup-scheduler.sh logs

# 設置監視儀表板
# 訪問: https://console.cloud.google.com/monitoring
```

## 📞 獲取幫助

- **Google Cloud 文檔：** https://cloud.google.com/docs
- **Cloud Run 文檔：** https://cloud.google.com/run/docs
- **Cloud SQL 文檔：** https://cloud.google.com/sql/docs
- **Stack Overflow：** 標記 `google-cloud-platform`
- **GitHub Issues：** 本項目的 Issues 頁面

## ✅ 檢查清單

部署前確保完成：

- [ ] 已創建 Google Cloud 項目
- [ ] 已啟用計費
- [ ] 已安裝 gcloud CLI、Docker 和 Node.js
- [ ] 已登入 gcloud：`gcloud auth login`
- [ ] 已設置環境變數
- [ ] 已閱讀本文件和快速入門指南
- [ ] 代碼已提交到 Git

## 🎉 部署成功標誌

- ✓ API 服務在 Cloud Run 上運行
- ✓ Web 應用在瀏覽器中可訪問
- ✓ 數據庫遷移完成
- ✓ 爬蟲定時任務已設置
- ✓ 所有文字顯示為繁體中文
- ✓ 搜索和計算功能正常工作

---

**版本：** 1.0.0  
**最後更新：** 2024 年 11 月  
**支持區域：** asia-east1, us-central1, europe-west1

祝部署順利！🚀
