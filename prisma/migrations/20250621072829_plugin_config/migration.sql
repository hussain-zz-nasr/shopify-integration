-- CreateTable
CREATE TABLE "PluginConfig" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "apiUrl" TEXT NOT NULL
);
