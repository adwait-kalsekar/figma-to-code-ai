"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import Image from "next/image";

type FigmaProject = { id: string; name: string };
type FigmaFile = {
  key: string;
  name: string;
  thumbnail_url?: string;
  last_modified?: string;
};
type FigmaPage = { id: string; name: string };

type NodeKind =
  | "COMPONENT"
  | "COMPONENT_SET"
  | "INSTANCE"
  | "SECTION"
  | "FRAME"
  | "GROUP";

type Item = {
  nodeId: string;
  name: string;
  kind: NodeKind;
  mainComponentId?: string;
};

type Groups = {
  components: Item[];
  componentSets: Item[];
  instances: Item[];
  sections: Item[];
  frames: Item[];
  groups: Item[];
};

export default function FigmaBrowserPage() {
  const [loading, setLoading] = React.useState(false);

  // Projects
  const [projects, setProjects] = React.useState<FigmaProject[]>([]);
  const [projectId, setProjectId] = React.useState<string>("");

  // Files
  const [files, setFiles] = React.useState<FigmaFile[]>([]);
  const [fileKey, setFileKey] = React.useState<string>("");

  // Pages
  const [pages, setPages] = React.useState<FigmaPage[]>([]);
  const [pageId, setPageId] = React.useState<string>("");

  // Grouped nodes (original) + view (filtered)
  const [groups, setGroups] = React.useState<Groups>({
    components: [],
    componentSets: [],
    instances: [],
    sections: [],
    frames: [],
    groups: [],
  });
  const [viewGroups, setViewGroups] = React.useState<Groups>({
    components: [],
    componentSets: [],
    instances: [],
    sections: [],
    frames: [],
    groups: [],
  });

  // Selection
  const [selectedNodeId, setSelectedNodeId] = React.useState<string>("");
  const [selectedItem, setSelectedItem] = React.useState<Item | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string>("");

  // Search (applies only on click)
  const [compQuery, setCompQuery] = React.useState("");

  React.useEffect(() => {
    // load projects on mount (uses FIGMA_TEAM_ID by default)
    (async () => {
      const r = await fetch(`/api/figma/projects`, { cache: "no-store" });
      const data = await r.json();
      setProjects(data.projects ?? []);
    })();
  }, []);

  function currentProjectName() {
    return projects.find((p) => p.id === projectId)?.name ?? "";
  }

  async function loadFilesForProject(pid: string) {
    setLoading(true);
    try {
      const r = await fetch(`/api/figma/projects/${pid}/files`, {
        cache: "no-store",
      });
      const data = await r.json();
      setFiles(data.files ?? []);
      setFileKey("");
      setPages([]);
      setPageId("");
      resetGroups();
      clearSelection();
    } finally {
      setLoading(false);
    }
  }

  async function loadPagesForFile(key: string) {
    setLoading(true);
    try {
      const r = await fetch(`/api/figma/files/${key}/pages`, {
        cache: "no-store",
      });
      const data = await r.json();
      setPages(data.pages ?? []);
      setPageId("");
      resetGroups();
      clearSelection();
    } finally {
      setLoading(false);
    }
  }

  async function loadGroupsForPage(key: string, pid: string) {
    if (!pid) return;
    setLoading(true);
    try {
      const r = await fetch(
        `/api/figma/files/${encodeURIComponent(key)}/pages/${encodeURIComponent(pid)}/components`,
        { cache: "no-store" },
      );
      const data: Groups = await r.json();
      setGroups(data);
      setViewGroups(data); // reset filter view on new page
      setCompQuery("");
      clearSelection();
    } finally {
      setLoading(false);
    }
  }

  function resetGroups() {
    const empty: Groups = {
      components: [],
      componentSets: [],
      instances: [],
      sections: [],
      frames: [],
      groups: [],
    };
    setGroups(empty);
    setViewGroups(empty);
    setCompQuery("");
  }

  function clearSelection() {
    setSelectedNodeId("");
    setSelectedItem(null);
    setPreviewUrl("");
  }

  async function previewNode(item: Item) {
    setLoading(true);
    try {
      const r = await fetch(
        `/api/figma/images?fileKey=${encodeURIComponent(fileKey)}&ids=${encodeURIComponent(item.nodeId)}&format=png&scale=2`,
        { cache: "no-store" },
      );
      const data = await r.json(); // { images: { [nodeId]: url } }
      setPreviewUrl(data.images?.[item.nodeId] ?? "");
      setSelectedNodeId(item.nodeId);
      setSelectedItem(item);
    } finally {
      setLoading(false);
    }
  }

  function applySearch() {
    const q = compQuery.trim().toLowerCase();
    if (!q) {
      setViewGroups(groups);
      return;
    }
    const filterList = (arr: Item[]) =>
      arr.filter((i) => i.name.toLowerCase().includes(q));
    setViewGroups({
      components: filterList(groups.components),
      componentSets: filterList(groups.componentSets),
      instances: filterList(groups.instances),
      sections: filterList(groups.sections),
      frames: filterList(groups.frames),
      groups: filterList(groups.groups),
    });
  }

  function clearSearch() {
    setCompQuery("");
    setViewGroups(groups);
  }

  const totalCount =
    viewGroups.components.length +
    viewGroups.componentSets.length +
    viewGroups.instances.length +
    viewGroups.sections.length +
    viewGroups.frames.length +
    viewGroups.groups.length;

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

  function GroupList({ title, items }: { title: string; items: Item[] }) {
    if (!items.length) return null;
    return (
      <div className="space-y-2">
        <div className="text-xs font-medium text-slate-400">{title}</div>
        <div className="space-y-1">
          {items.map((it) => {
            const isSelected = selectedNodeId === it.nodeId;
            return (
              <Button
                key={it.nodeId}
                variant={isSelected ? "default" : "outline"}
                className={cn(
                  "w-full justify-between truncate",
                  isSelected
                    ? "bg-indigo-500/20 text-indigo-200 border-indigo-500/30 ring-2 ring-indigo-500/30"
                    : "bg-white/5 text-white/80 border-white/10 hover:bg-white/10",
                )}
                onClick={() => previewNode(it)}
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

  return (
    <main className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-white/90">
            Figma Projects
          </h2>
          <p className="text-sm text-slate-400">
            Pick a project → choose a file → pick a page → search & preview
            nodes.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Select
            value={projectId}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            onValueChange={(v: any) => {
              setProjectId(v);
              loadFilesForProject(v);
            }}
          >
            <SelectTrigger className="w-64 rounded-xl bg-white/5 border-white/10 text-white">
              <SelectValue placeholder="Select a project" />
            </SelectTrigger>
            <SelectContent className="bg-slate-900 text-white border-white/10">
              {projects.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          {/* Selected project highlight */}
          {projectId && (
            <span className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-200">
              Selected: {currentProjectName()}
            </span>
          )}
        </div>
      </header>

      {/* Files grid */}
      {!!files.length && (
        <section className="space-y-3">
          <h3 className="text-sm font-medium text-slate-300">
            Files in project
          </h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {files.map((f) => (
              <button
                key={f.key}
                onClick={() => {
                  setFileKey(f.key);
                  loadPagesForFile(f.key);
                }}
                className={cn(
                  "group rounded-2xl border border-white/10 bg-white/5 overflow-hidden text-left",
                  "hover:border-indigo-400/30 hover:bg-white/10 transition-colors",
                )}
              >
                <div className="aspect-video bg-white/5 overflow-hidden relative">
                  {f.thumbnail_url ? (
                    <Image
                      src={f.thumbnail_url}
                      alt={f.name}
                      width={640}
                      height={360}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      priority={false}
                    />
                  ) : (
                    <div className="h-full w-full grid place-items-center text-slate-500 text-sm">
                      No thumbnail
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <div className="text-white/90 font-medium">{f.name}</div>
                  <div className="text-xs text-slate-500">
                    {f.last_modified
                      ? new Date(f.last_modified).toLocaleString()
                      : ""}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Pages + Nodes + Preview */}
      {(!!pages.length || totalCount > 0) && (
        <section className="space-y-4">
          {/* Pages dropdown */}
          {!!pages.length && (
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm text-slate-400">Page:</span>
              <Select
                value={pageId}
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                onValueChange={(v: any) => {
                  setPageId(v);
                  loadGroupsForPage(fileKey, v);
                }}
              >
                <SelectTrigger className="w-64 rounded-xl bg-white/5 border-white/10 text-white">
                  <SelectValue placeholder="Select a page" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 text-white border-white/10">
                  {pages.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Search controls (applies on click, not on type) */}
          {pageId && (
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <input
                value={compQuery}
                onChange={(e) => setCompQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") applySearch();
                }}
                placeholder="Search nodes on this page…"
                className={cn(
                  "h-11 w-full max-w-md rounded-2xl px-4 text-sm",
                  "bg-white/5 placeholder:text-slate-400 border border-white/10",
                  "focus:outline-none focus:ring-2 focus:ring-indigo-500/50",
                )}
              />
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  disabled={loading}
                  onClick={applySearch}
                >
                  {loading ? "Searching…" : "Search"}
                </Button>
                <Button
                  variant="ghost"
                  className="text-slate-300 hover:text-white"
                  onClick={clearSearch}
                >
                  Clear
                </Button>
              </div>
            </div>
          )}

          {/* Grouped node lists + Preview */}
          {totalCount > 0 && (
            <div className="grid gap-6 lg:grid-cols-[360px,1fr]">
              <Card className="bg-white/5 border-white/10">
                <CardHeader>
                  <CardTitle className="text-white/90 text-base">
                    Nodes on page{" "}
                    <span className="ml-2 text-xs text-slate-400">
                      ({totalCount})
                    </span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="max-h-[520px] overflow-auto pr-1 space-y-4">
                    <GroupList
                      title={`Components (${viewGroups.components.length})`}
                      items={viewGroups.components}
                    />
                    <GroupList
                      title={`Component sets (${viewGroups.componentSets.length})`}
                      items={viewGroups.componentSets}
                    />
                    <GroupList
                      title={`Instances (${viewGroups.instances.length})`}
                      items={viewGroups.instances}
                    />
                    <GroupList
                      title={`Sections (${viewGroups.sections.length})`}
                      items={viewGroups.sections}
                    />
                    <GroupList
                      title={`Frames (${viewGroups.frames.length})`}
                      items={viewGroups.frames}
                    />
                    <GroupList
                      title={`Groups (${viewGroups.groups.length})`}
                      items={viewGroups.groups}
                    />
                  </div>
                </CardContent>
              </Card>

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

                    {/* Selected component info below the image */}
                    {selectedItem && (
                      <div className="mt-3 flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                        <div className="truncate text-sm text-white/90">
                          <span className="font-medium">
                            {selectedItem.name}
                          </span>
                          <span className="ml-2 text-slate-400">
                            ({selectedItem.nodeId})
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
            </div>
          )}
        </section>
      )}

      {loading && <div className="text-sm text-slate-400">Loading…</div>}
    </main>
  );
}
