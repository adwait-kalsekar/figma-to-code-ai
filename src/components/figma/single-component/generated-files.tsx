import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";

export type GenFile = { name: string; path: string; sizeKB?: number };

function GeneratedFilesSection({
  files,
  onCopyPath,
}: {
  files: GenFile[];
  onCopyPath: (path: string) => void;
}) {
  return (
    <div className="h-[62vh]">
      <ScrollArea className="h-full">
        <div className="space-y-2 p-4">
          {files.map((f) => (
            <div
              key={f.path}
              className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/40 p-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-zinc-100">
                  {f.name}
                </p>
                <p className="truncate text-xs text-zinc-400">{f.path}</p>
              </div>
              <div className="flex items-center gap-2">
                {typeof f.sizeKB === "number" && (
                  <span className="text-xs text-zinc-400">{f.sizeKB} KB</span>
                )}
                <Button
                  variant="secondary"
                  size="sm"
                  className="gap-2 bg-white/10 hover:bg-white/15"
                  onClick={() => onCopyPath(f.path)}
                >
                  <Copy className="size-3.5" /> Copy path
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
  );
}

export default GeneratedFilesSection;
