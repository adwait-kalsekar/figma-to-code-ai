"use client";

import * as React from "react";
import { ProjectSelector } from "@/components/figma/project-selector";
import { FilesGrid } from "@/components/figma/files-grid";
import { PageSelector } from "@/components/figma/page-selector";
import { SearchBar } from "@/components/figma/search-bar";
import {
  NodeGroupsList,
  type Item as NodeItem,
  type NodeKind,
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

// Groups typed to use figmaNodeId (matches your SelectionForm + node-groups-list types)
type Groups = {
  components: NodeItem[];
  componentSets: NodeItem[];
  instances: NodeItem[];
  sections: NodeItem[];
  frames: NodeItem[];
  groups: NodeItem[];
};

// Raw groups that might come back with nodeId; we normalize to figmaNodeId
type RawItem = {
  nodeId?: string;
  figmaNodeId?: string;
  name: string;
  kind: NodeKind;
  mainComponentId?: string;
};
type RawGroups = {
  components?: RawItem[];
  componentSets?: RawItem[];
  instances?: RawItem[];
  sections?: RawItem[];
  frames?: RawItem[];
  groups?: RawItem[];
};

export default function FigmaBrowserPage() {
  const [loading, setLoading] = React.useState(false);

  // Projects
  const [projects, setProjects] = React.useState<FigmaProject[]>([]);
  const [projectId, setProjectId] = React.useState("");

  // Files
  const [files, setFiles] = React.useState<FigmaFile[]>([]);
  const [fileKey, setFileKey] = React.useState("");

  // Pages
  const [pages, setPages] = React.useState<FigmaPage[]>([]);
  const [pageId, setPageId] = React.useState("");

  // Grouped nodes (source) + filtered view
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
  const [selectedItem, setSelectedItem] = React.useState<NodeItem | null>(null);
  const [previewUrl, setPreviewUrl] = React.useState("");

  // Search (applies on click)
  const [compQuery, setCompQuery] = React.useState("");

  // Load projects on mount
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

  function normalizeGroups(raw: RawGroups): Groups {
    const fix = (arr?: RawItem[]) =>
      (arr ?? [])
        .map((i) => ({
          figmaNodeId: i.figmaNodeId ?? i.nodeId ?? "",
          name: i.name,
          kind: i.kind,
          mainComponentId: i.mainComponentId,
        }))
        .filter((i) => !!i.figmaNodeId) as NodeItem[];
    return {
      components: fix(raw.components),
      componentSets: fix(raw.componentSets),
      instances: fix(raw.instances),
      sections: fix(raw.sections),
      frames: fix(raw.frames),
      groups: fix(raw.groups),
    };
  }

  async function loadFilesForProject(pid: string) {
    setLoading(true);
    try {
      const r = await fetch(`/api/figma/projects/${pid}/files`, {
        cache: "no-store",
      });
      const data = await r.json();
      setFiles(data.files ?? []);
      // reset downstream
      setFileKey("");
      setPages([]);
      setPageId("");
      setGroups(emptyGroups);
      setViewGroups(emptyGroups);
      setCompQuery("");
      setSelectedItem(null);
      setPreviewUrl("");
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
      setSelectedItem(null);
      setPreviewUrl("");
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
      const raw = (await r.json()) as RawGroups;
      const norm = normalizeGroups(raw);
      setGroups(norm);
      setViewGroups(norm);
      setCompQuery("");
      setSelectedItem(null);
      setPreviewUrl("");
    } finally {
      setLoading(false);
    }
  }

  async function previewNode(item: NodeItem) {
    setLoading(true);
    try {
      const r = await fetch(
        `/api/figma/images?fileKey=${encodeURIComponent(fileKey)}&ids=${encodeURIComponent(
          item.figmaNodeId,
        )}&format=png&scale=2`,
        { cache: "no-store" },
      );
      const data = await r.json(); // { images: { [id]: url } }
      setPreviewUrl(data.images?.[item.figmaNodeId] ?? "");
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
    const filterList = (arr: NodeItem[]) =>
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
                selectedNodeId={selectedItem?.figmaNodeId ?? ""}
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

      {/* Form section below everything */}
      <SelectionForm
        projectName={currentProjectName}
        projectId={projectId}
        file={selectedFile}
        page={selectedPage}
        selectedItem={selectedItem}
      />
    </main>
  );
}
