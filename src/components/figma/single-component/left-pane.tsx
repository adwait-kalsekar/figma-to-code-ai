"use client";

import { useState, useTransition } from "react";
import { FileCode2, FileText, ListTree } from "lucide-react";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import FooterBar from "./footer-bar";
import EditorSection from "./md-editor";
import GeneratedFilesSection from "./generated-files";
import { FigmaComponentWithRelations } from "@/utils/figma/data-fetching";
import { saveSpecsAction } from "@/actions/figma/save-specs";
import { CodeFile } from "../../../../generated/prisma";

function LeftPane({
  figmaComponent,
}: {
  figmaComponent: FigmaComponentWithRelations;
}) {
  const [activeTab, setActiveTab] = useState<"design" | "code" | "files">(
    "design",
  );
  const [designSpec, setDesignSpec] = useState<string>(
    figmaComponent.designSpec?.markdown || "",
  );
  const [codeSpec, setCodeSpec] = useState<string>(
    figmaComponent.codeSpec?.markdown || "",
  );
  const [generatedFiles, setGeneratedFiles] = useState<CodeFile[] | null>(
    figmaComponent.codeFiles || null,
  );

  const [isSaving, startTransition] = useTransition();

  const onCancel = () => {
    setDesignSpec(figmaComponent.designSpec?.markdown || "");
    setCodeSpec(figmaComponent.codeSpec?.markdown || "");
  };

  const onSave = () => {
    startTransition(async () => {
      const res = await saveSpecsAction({
        componentId: figmaComponent.id,
        designMarkdown: designSpec,
        codeMarkdown: codeSpec,
      });
      if (!res.ok) {
        alert(res.error);
        console.error(res.error);
        // optional: toast error
      } else {
        // optional: toast success
        alert("Saved");
        console.log("Saved", res.id);
      }
    });
  };

  const onReset = () => {
    setDesignSpec("");
    setCodeSpec("");
    setGeneratedFiles(null);
  };

  return (
    <Card className="border-white/10 bg-white/[.03] backdrop-blur-xl">
      <CardHeader className="border-b border-white/10 pb-3">
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "design" | "code" | "files")}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-3 bg-white/5">
            <TabsTrigger value="design" className="gap-2">
              <FileText className="size-4" />
              Design Spec
            </TabsTrigger>
            <TabsTrigger value="code" className="gap-2">
              <FileCode2 className="size-4" />
              Code Spec
            </TabsTrigger>
            <TabsTrigger value="files" className="gap-2">
              <ListTree className="size-4" />
              Generated Code
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </CardHeader>

      <CardContent className="p-0">
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "design" | "code" | "files")}
          className="w-full"
        >
          <TabsContent value="design" className="m-0">
            <EditorSection
              id="design"
              figmaComponentId={figmaComponent.id}
              activeTab={activeTab}
              label="Design Spec"
              value={designSpec}
              onChange={setDesignSpec}
            />
          </TabsContent>

          <TabsContent value="code" className="m-0">
            <EditorSection
              id="code"
              figmaComponentId={figmaComponent.id}
              activeTab={activeTab}
              label="Code Spec"
              value={codeSpec}
              onChange={setCodeSpec}
            />
          </TabsContent>

          <TabsContent value="files" className="m-0">
            <GeneratedFilesSection
              figmaComponentId={figmaComponent.id}
              figmaComponentName={figmaComponent.desiredName}
              files={generatedFiles || []}
              onCopyCode={(c: string) => navigator.clipboard.writeText(c)}
              activeTab={activeTab}
            />
          </TabsContent>
        </Tabs>

        <Separator className="bg-white/10" />

        <FooterBar
          onCancel={onCancel}
          onSave={onSave}
          onReset={onReset}
          isSaving={isSaving}
        />
      </CardContent>
    </Card>
  );
}

export default LeftPane;
