import * as React from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export type NodeKind =
  | "COMPONENT"
  | "COMPONENT_SET"
  | "INSTANCE"
  | "SECTION"
  | "FRAME"
  | "GROUP";

export type Item = {
  figmaNodeId: string;
  name: string;
  kind: NodeKind;
  mainComponentId?: string;
};

export type Groups = {
  components: Item[];
  componentSets: Item[];
  instances: Item[];
  sections: Item[];
  frames: Item[];
  groups: Item[];
};

function KindBadge({ kind }: { kind: NodeKind }) {
  const label =
    kind === "COMPONENT_SET"
      ? "Component set"
      : kind.charAt(0) + kind.slice(1).toLowerCase();
  return (
    <span className="ml-2 text-[10px] uppercase tracking-wide rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-slate-300">
      {label}
    </span>
  );
}

function GroupSection({
  title,
  items,
  selectedNodeId,
  onSelect,
}: {
  title: string;
  items: Item[];
  selectedNodeId: string;
  onSelect: (item: Item) => void;
}) {
  if (!items.length) return null;
  return (
    <div className="space-y-2">
      <div className="text-xs font-medium text-slate-400">{title}</div>
      <div className="space-y-1">
        {items.map((it, i) => {
          const isSelected = selectedNodeId === it.figmaNodeId;
          return (
            <Button
              key={`${i}-${it.figmaNodeId}`}
              variant={isSelected ? "default" : "outline"}
              className={cn(
                "w-full justify-between truncate",
                isSelected
                  ? "bg-indigo-500/20 text-indigo-200 border-indigo-500/30 ring-2 ring-indigo-500/30"
                  : "bg-white/5 text-white/80 border-white/10 hover:bg-white/10",
              )}
              onClick={() => onSelect(it)}
            >
              <span className="truncate">{it.name}</span>
              <KindBadge kind={it.kind} />
            </Button>
          );
        })}
      </div>
    </div>
  );
}

export function NodeGroupsList({
  groups,
  selectedNodeId,
  onSelect,
  totalCount,
}: {
  groups: Groups;
  selectedNodeId: string;
  onSelect: (item: Item) => void;
  totalCount: number;
}) {
  return (
    <Card className="bg-white/5 border-white/10">
      <CardHeader>
        <CardTitle className="text-white/90 text-base">
          Nodes on page{" "}
          <span className="ml-2 text-xs text-slate-400">({totalCount})</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="max-h-[520px] overflow-auto pr-1 space-y-4">
          <GroupSection
            title={`Components (${groups.components.length})`}
            items={groups.components}
            selectedNodeId={selectedNodeId}
            onSelect={onSelect}
          />
          <GroupSection
            title={`Component sets (${groups.componentSets.length})`}
            items={groups.componentSets}
            selectedNodeId={selectedNodeId}
            onSelect={onSelect}
          />
          <GroupSection
            title={`Instances (${groups.instances.length})`}
            items={groups.instances}
            selectedNodeId={selectedNodeId}
            onSelect={onSelect}
          />
          <GroupSection
            title={`Sections (${groups.sections.length})`}
            items={groups.sections}
            selectedNodeId={selectedNodeId}
            onSelect={onSelect}
          />
          <GroupSection
            title={`Frames (${groups.frames.length})`}
            items={groups.frames}
            selectedNodeId={selectedNodeId}
            onSelect={onSelect}
          />
          <GroupSection
            title={`Groups (${groups.groups.length})`}
            items={groups.groups}
            selectedNodeId={selectedNodeId}
            onSelect={onSelect}
          />
        </div>
      </CardContent>
    </Card>
  );
}
