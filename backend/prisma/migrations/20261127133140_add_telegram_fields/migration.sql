/*
  Warnings:

  - A unique constraint covering the columns `[telegramChatId]` on the table `Booking` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[telegramLinkToken]` on the table `Booking` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "telegramChatId" TEXT,
ADD COLUMN     "telegramLinkToken" TEXT,
ALTER COLUMN "barberName" SET DATA TYPE VARCHAR(30);

-- CreateIndex
CREATE UNIQUE INDEX "Booking_telegramChatId_key" ON "Booking"("telegramChatId");

-- CreateIndex
CREATE UNIQUE INDEX "Booking_telegramLinkToken_key" ON "Booking"("telegramLinkToken");
