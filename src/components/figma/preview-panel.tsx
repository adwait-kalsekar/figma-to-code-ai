import * as React from "react";
import Image from "next/image";
import { Card } from "@/components/ui/card";
import type { Item } from "@/components/figma/node-groups-list";

export function PreviewPanel({
  previewUrl,
  selectedItem,
  loading,
}: {
  previewUrl: string;
  selectedItem: Item | null;
  loading?: boolean;
}) {
  return (
    <Card className="bg-white/5 border-white/10 min-h-[360px] grid place-items-center p-3">
      {previewUrl ? (
        <div className="w-full">
          <div className="relative w-full max-w-4xl mx-auto">
            <Image
              src={previewUrl}
              alt="Node preview"
              width={1600}
              height={900}
              className="w-full h-auto max-h-[70vh] object-contain rounded-lg"
              sizes="(min-width: 1024px) 800px, 100vw"
            />
          </div>

          {selectedItem && (
            <div className="mt-3 flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2">
              <div className="truncate text-sm text-white/90">
                <span className="font-medium">{selectedItem.name}</span>
                <span className="ml-2 text-slate-400">
                  ({selectedItem.figmaNodeId})
                </span>
              </div>
              <span className="text-xs rounded-md border border-white/10 bg-white/5 px-2 py-1 text-slate-300">
                {selectedItem.kind === "COMPONENT_SET"
                  ? "Component set"
                  : selectedItem.kind.charAt(0) +
                    selectedItem.kind.slice(1).toLowerCase()}
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="text-slate-400">
          {loading ? "Loading preview…" : "Select a node to preview"}
        </div>
      )}
    </Card>
  );
}
