"use client";

import { useState } from "react";
import { FileCode2, FileText, ListTree } from "lucide-react";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import FooterBar from "./footer-bar";
import EditorSection from "./md-editor";
import GeneratedFilesSection from "./generated-files";
import { GenFile } from "./generated-files";

const DEFAULT_DESIGN_SPEC = `# Component: Pricing Card\n\n**Goal**: A compact, dark-themed pricing card with clear CTAs.\n\n**Layout**\n- Title, price, bullet list\n- Primary CTA\n\n**States**\n- :hover elevates card\n- :focus-visible outlines CTAs\n`;

const DEFAULT_CODE_SPEC = `## Tech\n- React + Tailwind + Shadcn\n- Accessible buttons and links\n\n## Props\n- title: string\n- price: string\n- features: string[]\n- onSelect: () => void\n`;

const DEFAULT_FILES: GenFile[] = [
  { name: "PricingCard.tsx", path: "components/PricingCard.tsx", sizeKB: 4 },
  { name: "pricing-card.css", path: "styles/pricing-card.css", sizeKB: 2 },
  { name: "index.ts", path: "components/index.ts", sizeKB: 1 },
];

function LeftPane() {
  const [activeTab, setActiveTab] = useState<string>("design");
  const [designSpec, setDesignSpec] = useState<string>(DEFAULT_DESIGN_SPEC);
  const [codeSpec, setCodeSpec] = useState<string>(DEFAULT_CODE_SPEC);
  const [generatedFiles, setGeneratedFiles] =
    useState<GenFile[]>(DEFAULT_FILES);

  const onCancel = () => {
    setDesignSpec("");
    setCodeSpec("");
  };

  const onSave = () => {
    // Wire up to persistence later
    console.log({ designSpec, codeSpec, generatedFiles });
  };

  const onReset = () => {
    setDesignSpec(DEFAULT_DESIGN_SPEC);
    setCodeSpec(DEFAULT_CODE_SPEC);
    setGeneratedFiles(DEFAULT_FILES);
  };

  return (
    <Card className="border-white/10 bg-white/[.03] backdrop-blur-xl">
      <CardHeader className="border-b border-white/10 pb-3">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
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
        <Tabs value={activeTab} className="w-full">
          <TabsContent value="design" className="m-0">
            <EditorSection
              id="design"
              label="Design Spec"
              value={designSpec}
              onChange={setDesignSpec}
            />
          </TabsContent>

          <TabsContent value="code" className="m-0">
            <EditorSection
              id="code"
              label="Code Spec"
              value={codeSpec}
              onChange={setCodeSpec}
            />
          </TabsContent>

          <TabsContent value="files" className="m-0">
            <GeneratedFilesSection
              files={generatedFiles}
              onCopyPath={(p: string) => navigator.clipboard.writeText(p)}
            />
          </TabsContent>
        </Tabs>

        <Separator className="bg-white/10" />

        <FooterBar onCancel={onCancel} onSave={onSave} onReset={onReset} />
      </CardContent>
    </Card>
  );
}

export default LeftPane;
