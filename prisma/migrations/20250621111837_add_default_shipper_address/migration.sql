-- CreateTable
CREATE TABLE "DefaultShipperAddress" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "addressLine1" TEXT NOT NULL,
    "addressLine2" TEXT,
    "addressLine3" TEXT,
    "postalCode" TEXT,
    "phone" TEXT,
    "mobile" TEXT NOT NULL,
    "companyName" TEXT,
    "countryName" TEXT NOT NULL,
    "cityName" TEXT NOT NULL,
    "stateName" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
