# 簡單成本計算網頁工具

以每克新台幣 0.16 元為基準，輸入商品重量即可即時計算成本。匯率欄位（韓幣、人民幣）提供手動紀錄，方便未來進一步擴充跨幣別換算。整個工具純前端運算，不需後端服務，可直接部署到 Google Cloud Run 或 Cloud Storage。

## 功能亮點

- ✅ **輸入即時計算**：輸入商品重量（克）後立即顯示台幣成本，並提供公斤換算與每 100 克參考價。  
- ✅ **匯率備註欄位**：韓幣與人民幣匯率可自由編輯，目前僅作紀錄、暫不參與計算，為未來功能預留介面。  
- ✅ **響應式設計**：Tailwind CSS 4 打造手機與桌面皆易讀的卡片式介面。  
- ✅ **100% 前端邏輯**：所有計算在瀏覽器完成，無需額外 API。  
- ✅ **Google Cloud 友善**：提供 Dockerfile 與部署指引，可選擇 Cloud Run（動態）或 Cloud Storage（靜態）。

## 技術堆疊

- [Next.js 16](https://nextjs.org)（App Router、TypeScript、React 19）  
- [Tailwind CSS 4](https://tailwindcss.com) 最新樣式系統  
- ESLint 9 + TypeScript ESLint 8 + Prettier 3 規範  
- Docker 化部署流程，支援 Node 20 環境

## 專案啟動

```bash
npm install          # 安裝依賴
npm run dev          # 本地開發（http://localhost:3000）
npm run lint         # 程式碼檢查
npm run build        # 正式建置
```

如需產生純靜態輸出，可在建置後執行：

```bash
npx next export      # 產出 /out 目錄，適用 Cloud Storage
```

## 對應 Ticket 的使用方式

1. **商品重量輸入**：主輸入框支援整數與小數，會自動換算成本。
2. **成本顯示**：以卡片形式呈現台幣總額、公斤換算與每 100 克價格。
3. **匯率欄位**：韓幣與人民幣匯率可手動更新，當前僅做備註。
4. **結果展示**：所有文案採繁體中文，並附上操作提示與預設值重置按鈕。

## 部署指南（Google Cloud）

### 方案 A：Cloud Run（建議，已提供 Dockerfile）

1. 建立 Artifact Registry / Container Registry 並設定專案：
   ```bash
   gcloud config set project <PROJECT_ID>
   ```
2. 使用 Cloud Build 建立映像：
   ```bash
   gcloud builds submit --tag gcr.io/<PROJECT_ID>/cost-calculator
   ```
3. 佈署到 Cloud Run（公開存取）：
   ```bash
   gcloud run deploy cost-calculator \
     --image gcr.io/<PROJECT_ID>/cost-calculator \
     --platform managed \
     --region asia-east1 \
     --allow-unauthenticated \
     --port 8080
   ```
   部署完成後即可取得公開 URL，無需身分驗證。

### 方案 B：Cloud Storage（純靜態託管）

1. 產生靜態輸出：
   ```bash
   npm run build
   npx next export   # 產出的 /out 目錄包含靜態檔案
   ```
2. 建立啟用「網站託管」的 GCS Bucket（建議 `asia-east1`）。
3. 上傳檔案：
   ```bash
   gsutil rsync -r ./out gs://<BUCKET_NAME>
   ```
4. 設定預設首頁（`index.html`）與錯誤頁，並視需求透過 Cloud CDN/負載平衡器提供全球快取。

## 檔案結構速覽

```
app/
├─ layout.tsx          # 全站字型與中英文後設資料
├─ page.tsx            # 成本計算 UI（含 React 狀態與即時計算）
└─ globals.css         # Tailwind 4 + 基礎樣式
Dockerfile             # Cloud Run 容器化設定
.dockerignore          # 減少 build context
```

歡迎依公司內部流程調整成本公式或增加幣別。若需擴充 API 或資料儲存，可直接在 Next.js App Router 中新增 route handler。祝算價順利！
