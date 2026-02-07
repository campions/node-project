-- Create enums
CREATE TYPE "Status" AS ENUM ('OK', 'WARN', 'ERROR');
CREATE TYPE "Language" AS ENUM ('en', 'ro', 'de');

-- Create Asset table
CREATE TABLE "Asset" (
    "id" UUID NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "status" "Status" NOT NULL DEFAULT 'OK',
    "location" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create KpiSnapshot table
CREATE TABLE "KpiSnapshot" (
    "id" UUID NOT NULL PRIMARY KEY,
    "label" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "delta" INTEGER,
    "unit" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create AppConfig table
CREATE TABLE "AppConfig" (
    "id" UUID NOT NULL PRIMARY KEY,
    "siteName" TEXT NOT NULL,
    "language" "Language" NOT NULL DEFAULT 'en',
    "refreshInterval" INTEGER NOT NULL,
    "enableAlerts" BOOLEAN NOT NULL,
    "threshold" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
