"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Copy, Loader2, Wand2, Eye } from "lucide-react";

import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";

// Types only — erased at build
import type { CodeFile } from "../../../../generated/prisma";

// Server action
import { generateCode } from "@/actions/ai/ai-service";

function labelForType(t: string) {
  return t === "JSX" ? "JSX" : "CSS";
}

export default function GeneratedFilesSection({
  files,
  figmaComponentId,
  figmaComponentName,
  onCopyCode,
  activeTab,
}: {
  files: CodeFile[];
  figmaComponentId: string;
  figmaComponentName: string;
  onCopyCode: (code: string) => void;
  activeTab: "design" | "code" | "files";
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  // Modal state
  const [viewerOpen, setViewerOpen] = useState(false);
  const [selected, setSelected] = useState<CodeFile | null>(null);

  // New: user instructions
  const [instructions, setInstructions] = useState("");

  const onGenerate = () => {
    startTransition(async () => {
      try {
        await generateCode({ figmaComponentId, instructions }); // <-- send to server
        router.refresh(); // fetch fresh files
      } catch (e) {
        console.error("Generate code failed:", e);
      }
    });
  };

  const openViewer = (file: CodeFile) => {
    setSelected(file);
    setViewerOpen(true);
  };

  const copyFromModal = async () => {
    if (!selected) return;
    try {
      onCopyCode?.(selected.code);
      await navigator.clipboard?.writeText(selected.code);
    } catch {
      // ignore
    }
  };

  return (
    <>
      <div className="h-[62vh] flex flex-col">
        <Button
          onClick={onGenerate}
          size="lg"
          disabled={
            isPending || (activeTab !== "code" && activeTab !== "files")
          }
          className="gap-2 mx-10 mt-4 bg-cyan-600/90 hover:bg-cyan-600 shadow-[0_0_0_1px_rgba(255,255,255,.08)] text-white disabled:opacity-70"
          aria-busy={isPending}
        >
          {isPending ? (
            <>
              <Loader2 className="size-5 animate-spin" />
              <span>Generating…</span>
            </>
          ) : (
            <>
              <Wand2 className="size-5" />
              <span>Generate React Code</span>
            </>
          )}
        </Button>

        {/* New: Additional instructions textarea */}
        <div className="mx-10 my-3">
          <Textarea
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Optional: add guidance for the generator (e.g., “Use Tailwind with shadcn UI, keep props minimal, accessibility-first, CSS variables for colors”)."
            spellCheck={false}
            className="min-h-24 resize-y rounded-xl border-white/10 bg-black/40 text-sm text-zinc-100 placeholder:text-zinc-500"
          />
          <div className="mt-1 text-xs text-zinc-400">
            These notes will be included with your code specification for
            generation.
          </div>
        </div>

        <ScrollArea className="h-full">
          <div className="space-y-2 p-4">
            {files.map((f) => (
              <div
                key={f.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/40 p-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-100">
                    {figmaComponentName}{" "}
                    {labelForType(f.fileType as unknown as string)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    className="gap-2 bg-white/10 hover:bg-white/15"
                    onClick={() => onCopyCode(f.code)}
                  >
                    <Copy className="size-3.5" />
                    Copy Code
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="gap-2 bg-white/10 hover:bg-white/15"
                    onClick={() => openViewer(f)}
                  >
                    <Eye className="size-3.5" />
                    View Code
                  </Button>
                </div>
              </div>
            ))}

            {files.length === 0 && (
              <div className="rounded-xl border border-white/10 bg-black/40 p-6 text-center text-sm text-zinc-400">
                No files yet. Generate to populate artifacts.
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* View Code Modal */}
      <Dialog open={viewerOpen} onOpenChange={setViewerOpen}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between gap-2">
              <span className="truncate">{figmaComponentName}</span>
              {selected && (
                <Badge variant="secondary" className="bg-white/10">
                  {labelForType(selected.fileType as unknown as string)}
                </Badge>
              )}
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Preview the generated{" "}
              {selected?.fileType === "JSX" ? "React (JSX)" : "CSS"} code.
            </DialogDescription>
          </DialogHeader>

          <div className="relative">
            {/* Horizontal + vertical scroll inside the block */}
            <pre
              className="
                w-[48vw] max-h-[48vh]
                overflow-x-auto overflow-y-auto
                rounded-lg border border-white/10 bg-black/60
                p-4 text-sm leading-6 text-zinc-100
              "
            >
              <code className="block min-w-max font-mono whitespace-pre">
                {selected?.code ?? ""}
              </code>
            </pre>

            {/* Small overlay toolbar (copy) */}
            <div className="pointer-events-none absolute right-3 top-3 flex gap-2">
              <div className="pointer-events-auto">
                <Button
                  size="sm"
                  variant="secondary"
                  className="gap-2 bg-white/10 hover:bg-white/15"
                  onClick={copyFromModal}
                >
                  <Copy className="size-3.5" />
                  Copy
                </Button>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="secondary" onClick={() => setViewerOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
