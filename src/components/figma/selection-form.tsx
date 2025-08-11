import * as React from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Item } from "@/components/figma/node-groups-list";

type FigmaFile = {
  key: string;
  name: string;
  thumbnail_url?: string;
  last_modified?: string;
};
type FigmaPage = { id: string; name: string };

export function SelectionForm({
  projectName,
  projectId,
  file,
  page,
  selectedItem,
  desiredName,
  setDesiredName,
  creating,
  onCreate,
}: {
  projectName: string;
  projectId: string;
  file: FigmaFile | null;
  page: FigmaPage | null;
  selectedItem: Item | null;
  desiredName: string;
  setDesiredName: (v: string) => void;
  creating?: boolean;
  onCreate: () => void;
}) {
  const disabled = !selectedItem || !desiredName.trim();

  return (
    <section className="space-y-3">
      <Card className="bg-white/5 border-white/10">
        <CardHeader>
          <CardTitle className="text-white/90 text-base">
            Create from selection
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Selection summary */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <SummaryItem
              label="Project"
              value={projectName || "—"}
              sub={projectId || ""}
            />
            <SummaryItem
              label="File"
              value={file?.name || "—"}
              sub={file?.key || ""}
            />
            <SummaryItem
              label="Page"
              value={page?.name || "—"}
              sub={page?.id || ""}
            />
            <SummaryItem
              label="Node"
              value={selectedItem?.name || "—"}
              sub={
                selectedItem
                  ? `${selectedItem.kind} • ${selectedItem.nodeId}`
                  : ""
              }
            />
          </div>

          {/* Input + create */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <input
              value={desiredName}
              onChange={(e) => setDesiredName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !disabled && onCreate()}
              placeholder="Enter component name to create…"
              className={cn(
                "h-11 w-full max-w-md rounded-2xl px-4 text-sm",
                "bg-white/5 placeholder:text-slate-400 border border-white/10",
                "focus:outline-none focus:ring-2 focus:ring-indigo-500/50",
              )}
            />
            <Button
              variant="outline"
              disabled={disabled || !!creating}
              onClick={onCreate}
              className={
                disabled || !!creating
                  ? "opacity-50 rounded-lg"
                  : "rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:opacity-90 transition-opacity shadow-md"
              }
            >
              {creating ? "Creating…" : "Create"}
            </Button>
          </div>

          {!selectedItem && (
            <p className="text-xs text-slate-400">
              Select a node from the list to enable creation.
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

function SummaryItem({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-3">
      <div className="text-[11px] uppercase tracking-wide text-slate-400">
        {label}
      </div>
      <div className="text-white/90 font-medium truncate">{value}</div>
      {sub ? (
        <div className="text-xs text-slate-500 truncate">{sub}</div>
      ) : null}
    </div>
  );
}
