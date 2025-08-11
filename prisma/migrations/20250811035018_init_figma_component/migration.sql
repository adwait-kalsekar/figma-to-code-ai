-- CreateEnum
CREATE TYPE "public"."NodeKind" AS ENUM ('COMPONENT', 'COMPONENT_SET', 'INSTANCE', 'SECTION', 'FRAME', 'GROUP');

-- CreateTable
CREATE TABLE "public"."FigmaComponent" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "projectName" TEXT NOT NULL,
    "fileKey" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "pageName" TEXT NOT NULL,
    "nodeId" TEXT NOT NULL,
    "nodeKind" "public"."NodeKind" NOT NULL,
    "nodeName" TEXT NOT NULL,
    "desiredName" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FigmaComponent_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "FigmaComponent_projectId_idx" ON "public"."FigmaComponent"("projectId");

-- CreateIndex
CREATE INDEX "FigmaComponent_fileKey_idx" ON "public"."FigmaComponent"("fileKey");

-- CreateIndex
CREATE INDEX "FigmaComponent_pageId_idx" ON "public"."FigmaComponent"("pageId");

-- CreateIndex
CREATE INDEX "FigmaComponent_nodeKind_idx" ON "public"."FigmaComponent"("nodeKind");

-- CreateIndex
CREATE UNIQUE INDEX "FigmaComponent_fileKey_nodeId_key" ON "public"."FigmaComponent"("fileKey", "nodeId");
