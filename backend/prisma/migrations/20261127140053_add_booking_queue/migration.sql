-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('WAITING', 'COMPLETED', 'CANCELLED');

-- AlterTable
ALTER TABLE "Booking" ADD COLUMN     "completedAt" TIMESTAMP(3),
ADD COLUMN     "status" "BookingStatus" NOT NULL DEFAULT 'WAITING';

-- CreateIndex
CREATE INDEX "Booking_barberName_status_createdAt_idx" ON "Booking"("barberName", "status", "createdAt");
