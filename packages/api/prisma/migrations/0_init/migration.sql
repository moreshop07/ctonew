-- CreateTable exchange_rates
CREATE TABLE "exchange_rates" (
  "id" SERIAL NOT NULL PRIMARY KEY,
  "currency" TEXT NOT NULL UNIQUE,
  "rate" DOUBLE PRECISION NOT NULL,
  "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable crawl_logs
CREATE TABLE "crawl_logs" (
  "id" SERIAL NOT NULL PRIMARY KEY,
  "source" TEXT NOT NULL,
  "status" TEXT NOT NULL,
  "message" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
