"use client";

import * as React from "react";

import { ProjectSelector } from "@/components/figma/project-selector";
import { FilesGrid } from "@/components/figma/files-grid";
import { PageSelector } from "@/components/figma/page-selector";
import { SearchBar } from "@/components/figma/search-bar";
import {
  NodeGroupsList,
  type Item,
  type Groups,
} from "@/components/figma/node-groups-list";
import { PreviewPanel } from "@/components/figma/preview-panel";
import { SelectionForm } from "@/components/figma/selection-form";

type FigmaProject = { id: string; name: string };
type FigmaFile = {
  key: string;
  name: string;
  thumbnail_url?: string;
  last_modified?: string;
};
type FigmaPage = { id: string; name: string };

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

  // Grouped nodes (source) + view (filtered)
  const emptyGroups: Groups = React.useMemo(
    () => ({
      components: [],
      componentSets: [],
      instances: [],
      sections: [],
      frames: [],
      groups: [],
    }),
    [],
  );
  const [groups, setGroups] = React.useState<Groups>(emptyGroups);
  const [viewGroups, setViewGroups] = React.useState<Groups>(emptyGroups);

  // Selection + preview
  const [selectedNodeId, setSelectedNodeId] = React.useState<string>("");
  const [selectedItem, setSelectedItem] = React.useState<Item | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState<string>("");

  // Search (applies on click)
  const [compQuery, setCompQuery] = React.useState("");

  // Form state
  const [desiredName, setDesiredName] = React.useState("");
  const [creating, setCreating] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      const r = await fetch(`/api/figma/projects`, { cache: "no-store" });
      const data = await r.json();
      setProjects(data.projects ?? []);
    })();
  }, []);

  const currentProjectName = React.useMemo(
    () => projects.find((p) => p.id === projectId)?.name ?? "",
    [projects, projectId],
  );
  const selectedFile = React.useMemo(
    () => files.find((f) => f.key === fileKey) ?? null,
    [files, fileKey],
  );
  const selectedPage = React.useMemo(
    () => pages.find((p) => p.id === pageId) ?? null,
    [pages, pageId],
  );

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
      setGroups(emptyGroups);
      setViewGroups(emptyGroups);
      setCompQuery("");
      setSelectedNodeId("");
      setSelectedItem(null);
      setPreviewUrl("");
      setDesiredName("");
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
      setGroups(emptyGroups);
      setViewGroups(emptyGroups);
      setCompQuery("");
      setSelectedNodeId("");
      setSelectedItem(null);
      setPreviewUrl("");
      setDesiredName("");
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
      setViewGroups(data);
      setCompQuery("");
      setSelectedNodeId("");
      setSelectedItem(null);
      setPreviewUrl("");
      setDesiredName("");
    } finally {
      setLoading(false);
    }
  }

  async function previewNode(item: Item) {
    setLoading(true);
    try {
      const r = await fetch(
        `/api/figma/images?fileKey=${encodeURIComponent(fileKey)}&ids=${encodeURIComponent(
          item.nodeId,
        )}&format=png&scale=2`,
        { cache: "no-store" },
      );
      const data = await r.json();
      setPreviewUrl(data.images?.[item.nodeId] ?? "");
      setSelectedNodeId(item.nodeId);
      setSelectedItem(item);
      // prefill desired name with selection (editable)
      setDesiredName(item.name);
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

  async function handleCreate() {
    if (!selectedItem || !desiredName.trim()) return;
    setCreating(true);
    try {
      // TODO: replace with your real endpoint
      // Example payload you might POST:
      const payload = {
        projectId,
        projectName: currentProjectName,
        fileKey,
        fileName: selectedFile?.name,
        pageId,
        pageName: selectedPage?.name,
        nodeId: selectedItem.nodeId,
        nodeKind: selectedItem.kind,
        desiredName: desiredName.trim(),
      };
      // await fetch("/api/components/create", { method: "POST", body: JSON.stringify(payload) });

      // For now, just log:
      console.log("Create payload:", payload);
    } finally {
      setCreating(false);
    }
  }

  const totalCount =
    viewGroups.components.length +
    viewGroups.componentSets.length +
    viewGroups.instances.length +
    viewGroups.sections.length +
    viewGroups.frames.length +
    viewGroups.groups.length;

  return (
    <main className="space-y-6">
      {/* Header */}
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

        <div className="flex flex-wrap items-center gap-3">
          <ProjectSelector
            projects={projects}
            value={projectId}
            onChange={(id) => {
              setProjectId(id);
              loadFilesForProject(id);
            }}
          />
          {projectId && (
            <span className="rounded-full border border-indigo-400/30 bg-indigo-500/10 px-3 py-1 text-xs text-indigo-200">
              Selected: {currentProjectName}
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
          <FilesGrid
            files={files}
            onSelectFile={(key) => {
              setFileKey(key);
              loadPagesForFile(key);
            }}
          />
        </section>
      )}

      {/* Pages + Search + Lists + Preview */}
      {(!!pages.length || totalCount > 0) && (
        <section className="space-y-4">
          {!!pages.length && (
            <PageSelector
              pages={pages}
              value={pageId}
              onChange={(pid) => {
                setPageId(pid);
                loadGroupsForPage(fileKey, pid);
              }}
            />
          )}

          {!!pageId && (
            <SearchBar
              value={compQuery}
              loading={loading}
              onChange={setCompQuery}
              onSearch={applySearch}
              onClear={clearSearch}
              placeholder="Search nodes on this page…"
            />
          )}

          {totalCount > 0 && (
            <div className="grid gap-6 lg:grid-cols-[360px,1fr]">
              <NodeGroupsList
                groups={viewGroups}
                selectedNodeId={selectedNodeId}
                onSelect={previewNode}
                totalCount={totalCount}
              />

              <PreviewPanel
                previewUrl={previewUrl}
                selectedItem={selectedItem}
                loading={loading}
              />
            </div>
          )}
        </section>
      )}

      {/* NEW: Form section below everything */}
      <SelectionForm
        projectName={currentProjectName}
        projectId={projectId}
        file={selectedFile}
        page={selectedPage}
        selectedItem={selectedItem}
        desiredName={desiredName}
        setDesiredName={setDesiredName}
        creating={creating}
        onCreate={handleCreate}
      />

      {loading && <div className="text-sm text-slate-400">Loading…</div>}
    </main>
  );
}
