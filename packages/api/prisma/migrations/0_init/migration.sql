-- CreateTable products
CREATE TABLE "products" (
  "id" SERIAL NOT NULL PRIMARY KEY,
  "name" TEXT NOT NULL,
  "grams" DECIMAL(10,2) NOT NULL,
  "krwPrice" DECIMAL(12,2) NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable exchange_rates
CREATE TABLE "exchange_rates" (
  "currency" TEXT NOT NULL PRIMARY KEY,
  "rate" DECIMAL(10,6) NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable calculations_cache
CREATE TABLE "calculations_cache" (
  "id" SERIAL NOT NULL PRIMARY KEY,
  "productId" INTEGER NOT NULL,
  "totalWeight" DECIMAL(10,2) NOT NULL,
  "costTwd" DECIMAL(12,2) NOT NULL,
  "computedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  
  CONSTRAINT "calculations_cache_productId_fkey" FOREIGN KEY ("productId") REFERENCES "products" ("id") ON DELETE CASCADE
);

-- CreateTable crawl_logs
CREATE TABLE "crawl_logs" (
  "id" SERIAL NOT NULL PRIMARY KEY,
  "source" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "message" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateIndex
CREATE UNIQUE INDEX "calculations_cache_productId_totalWeight_key" ON "calculations_cache"("productId", "totalWeight");
