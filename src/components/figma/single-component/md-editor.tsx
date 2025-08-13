"use client";

import { useState, useRef, useTransition } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import { Wand2, Loader2, Pencil, Eye } from "lucide-react";
import { useRouter } from "next/navigation";

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

// ⬇️ IMPORTANT: point this to the file that contains your server actions
import { generateDesignSpec, generateCodeSpec } from "@/actions/ai/ai-service"; // <-- change this path

type EditorMode = "edit" | "preview";

export default function EditorSection({
  id,
  label,
  value,
  activeTab,
  figmaComponentId,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  activeTab: "design" | "code" | "files";
  figmaComponentId: string;
  onChange: (v: string) => void;
}) {
  const [mode, setMode] = useState<EditorMode>("edit");
  const [isPending, startTransition] = useTransition();
  const ref = useRef<HTMLTextAreaElement | null>(null);
  const router = useRouter();

  const insert = (snippet: string) => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const before = value.slice(0, start);
    const after = value.slice(end);
    const next = `${before}${snippet}${after}`;
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + snippet.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const generate = () => {
    startTransition(async () => {
      try {
        if (activeTab === "design") {
          const res = await generateDesignSpec({ figmaComponentId });
          if (res?.markdown) onChange(res.markdown);
          router.refresh();
        } else if (activeTab === "code") {
          const res = await generateCodeSpec({ figmaComponentId });
          if (res?.markdown) onChange(res.markdown);
          router.refresh();
        }
      } catch (e) {
        console.error(e);
      }
    });
  };

  return (
    <div className="flex h-[62vh] min-h-0 flex-col">
      <Toolbar onInsert={insert} mode={mode} onModeChange={setMode} />
      <Button
        onClick={generate}
        size="lg"
        disabled={isPending || (activeTab !== "design" && activeTab !== "code")}
        className="gap-2 mx-10 my-4 bg-cyan-600/90 hover:bg-cyan-600 shadow-[0_0_0_1px_rgba(255,255,255,.08)] text-white disabled:opacity-70"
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
            <span>
              {activeTab === "design"
                ? "Generate Design Spec"
                : activeTab === "code"
                  ? "Generate Code Spec"
                  : "Generate"}
            </span>
          </>
        )}
      </Button>
      <Separator className="bg-white/10" />
      <div className="flex-1 min-h-0 overflow-hidden">
        <div className="grid h-full min-h-0 grid-rows-[auto_1fr] gap-2 p-4">
          <Label htmlFor={id} className="block text-zinc-300">
            {label}
          </Label>
          {mode === "edit" ? (
            <Textarea
              disabled={isPending}
              id={id}
              ref={ref}
              value={value}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
                onChange(e.target.value)
              }
              placeholder="Write markdown here..."
              spellCheck={false}
              className="h-full resize-none overflow-auto whitespace-pre-wrap rounded-xl border-white/10 bg-black/40 font-mono text-sm leading-6 text-zinc-100 placeholder:text-zinc-500"
            />
          ) : (
            <div className="h-full overflow-auto rounded-xl border border-white/10 bg-black/40 p-4">
              <div className="prose prose-invert max-w-none prose-headings:scroll-mt-24">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[rehypeRaw]}
                >
                  {value?.length ? value : "*Nothing to preview yet.*"}
                </ReactMarkdown>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface ToolbarProps {
  onInsert: (snippet: string) => void;
  mode: EditorMode;
  onModeChange: (m: EditorMode) => void;
}

function Toolbar({ onInsert, mode, onModeChange }: ToolbarProps) {
  return (
    <div className="flex items-center gap-2 p-2">
      <SmallButton onClick={() => onInsert("**bold**")}>**B**</SmallButton>
      <SmallButton onClick={() => onInsert("*italic*")}>*i*</SmallButton>
      <SmallButton onClick={() => onInsert("`code`")}>{`code`}</SmallButton>
      <SmallButton onClick={() => onInsert("\n\n## Heading\n\n")}>
        H2
      </SmallButton>
      <SmallButton onClick={() => onInsert("\n\n- List item\n- List item\n\n")}>
        •••
      </SmallButton>
      <div className="ml-auto">
        <ToggleGroup
          type="single"
          value={mode}
          onValueChange={(v) => v && onModeChange(v as EditorMode)}
          className="rounded-lg border border-white/10 bg-white/5 p-0.5"
        >
          <ToggleGroupItem
            value="edit"
            className="gap-1 data-[state=on]:bg-white/10 data-[state=on]:text-white"
          >
            <Pencil className="size-4" />
            <span className="text-xs">Edit</span>
          </ToggleGroupItem>
          <ToggleGroupItem
            value="preview"
            className="gap-1 data-[state=on]:bg-white/10 data-[state=on]:text-white"
          >
            <Eye className="size-4" />
            <span className="text-xs">Preview</span>
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
    </div>
  );
}

function SmallButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-xs text-zinc-200 hover:bg-white/10"
      type="button"
    >
      {children}
    </button>
  );
}
