-- CreateEnum
CREATE TYPE "public"."FigmaNodeKind" AS ENUM ('COMPONENT', 'COMPONENT_SET', 'INSTANCE', 'SECTION', 'FRAME', 'GROUP');

-- CreateEnum
CREATE TYPE "public"."CodeFileType" AS ENUM ('CSS', 'JSX');

-- CreateTable
CREATE TABLE "public"."FigmaComponent" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "projectName" TEXT NOT NULL,
    "fileKey" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "pageId" TEXT NOT NULL,
    "pageName" TEXT NOT NULL,
    "figmaNodeId" TEXT NOT NULL,
    "figmaNodeKind" "public"."FigmaNodeKind" NOT NULL,
    "figmaNodeName" TEXT NOT NULL,
    "figmaComponentUrl" TEXT NOT NULL,
    "figmaComponentJson" TEXT NOT NULL,
    "desiredName" TEXT NOT NULL,
    "designSpecId" TEXT,
    "codeSpecId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FigmaComponent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."DesignSpec" (
    "id" TEXT NOT NULL,
    "markdown" TEXT,

    CONSTRAINT "DesignSpec_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."CodeSpec" (
    "id" TEXT NOT NULL,
    "markdown" TEXT,

    CONSTRAINT "CodeSpec_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."CodeFile" (
    "id" TEXT NOT NULL,
    "componentId" TEXT NOT NULL,
    "fileType" "public"."CodeFileType" NOT NULL,
    "code" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CodeFile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "FigmaComponent_designSpecId_key" ON "public"."FigmaComponent"("designSpecId");

-- CreateIndex
CREATE UNIQUE INDEX "FigmaComponent_codeSpecId_key" ON "public"."FigmaComponent"("codeSpecId");

-- CreateIndex
CREATE INDEX "FigmaComponent_projectId_idx" ON "public"."FigmaComponent"("projectId");

-- CreateIndex
CREATE INDEX "FigmaComponent_fileKey_idx" ON "public"."FigmaComponent"("fileKey");

-- CreateIndex
CREATE INDEX "FigmaComponent_pageId_idx" ON "public"."FigmaComponent"("pageId");

-- CreateIndex
CREATE INDEX "FigmaComponent_figmaNodeKind_idx" ON "public"."FigmaComponent"("figmaNodeKind");

-- CreateIndex
CREATE UNIQUE INDEX "FigmaComponent_fileKey_figmaNodeId_key" ON "public"."FigmaComponent"("fileKey", "figmaNodeId");

-- CreateIndex
CREATE INDEX "CodeFile_componentId_idx" ON "public"."CodeFile"("componentId");

-- AddForeignKey
ALTER TABLE "public"."FigmaComponent" ADD CONSTRAINT "FigmaComponent_designSpecId_fkey" FOREIGN KEY ("designSpecId") REFERENCES "public"."DesignSpec"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."FigmaComponent" ADD CONSTRAINT "FigmaComponent_codeSpecId_fkey" FOREIGN KEY ("codeSpecId") REFERENCES "public"."CodeSpec"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."CodeFile" ADD CONSTRAINT "CodeFile_componentId_fkey" FOREIGN KEY ("componentId") REFERENCES "public"."FigmaComponent"("id") ON DELETE CASCADE ON UPDATE CASCADE;
