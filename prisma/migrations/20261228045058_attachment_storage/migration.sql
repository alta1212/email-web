-- AlterTable
ALTER TABLE "Attachment" ADD COLUMN     "storageKey" TEXT;

-- AlterTable
ALTER TABLE "Email" ALTER COLUMN "raw" DROP NOT NULL;
