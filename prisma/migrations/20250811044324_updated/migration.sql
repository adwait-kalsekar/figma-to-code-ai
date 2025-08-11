/*
  Warnings:

  - You are about to drop the column `nodeId` on the `FigmaComponent` table. All the data in the column will be lost.
  - You are about to drop the column `nodeKind` on the `FigmaComponent` table. All the data in the column will be lost.
  - You are about to drop the column `nodeName` on the `FigmaComponent` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[fileKey,figmaNodeId]` on the table `FigmaComponent` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `figmaNodeId` to the `FigmaComponent` table without a default value. This is not possible if the table is not empty.
  - Added the required column `figmaNodeKind` to the `FigmaComponent` table without a default value. This is not possible if the table is not empty.
  - Added the required column `figmaNodeName` to the `FigmaComponent` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."FigmaNodeKind" AS ENUM ('COMPONENT', 'COMPONENT_SET', 'INSTANCE', 'SECTION', 'FRAME', 'GROUP');

-- DropIndex
DROP INDEX "public"."FigmaComponent_fileKey_nodeId_key";

-- DropIndex
DROP INDEX "public"."FigmaComponent_nodeKind_idx";

-- AlterTable
ALTER TABLE "public"."FigmaComponent" DROP COLUMN "nodeId",
DROP COLUMN "nodeKind",
DROP COLUMN "nodeName",
ADD COLUMN     "figmaNodeId" TEXT NOT NULL,
ADD COLUMN     "figmaNodeKind" "public"."FigmaNodeKind" NOT NULL,
ADD COLUMN     "figmaNodeName" TEXT NOT NULL;

-- DropEnum
DROP TYPE "public"."NodeKind";

-- CreateIndex
CREATE INDEX "FigmaComponent_figmaNodeKind_idx" ON "public"."FigmaComponent"("figmaNodeKind");

-- CreateIndex
CREATE UNIQUE INDEX "FigmaComponent_fileKey_figmaNodeId_key" ON "public"."FigmaComponent"("fileKey", "figmaNodeId");
