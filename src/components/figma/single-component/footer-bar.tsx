"use client";

import { Button } from "@/components/ui/button";
import { X, RotateCcw, Save } from "lucide-react";

function FooterBar({
  onCancel,
  onSave,
  onReset,
  isSaving,
}: {
  onCancel: () => void;
  onSave: () => void;
  onReset: () => void;
  isSaving: boolean;
}) {
  return (
    <div className="bottom-0 z-10 flex items-center justify-between gap-3 p-4">
      <p className="text-xs text-zinc-400">
        Your drafts are local until you save.
      </p>
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          className="gap-2 text-zinc-300 hover:bg-white/10"
          onClick={onCancel}
        >
          <X className="size-4" /> Cancel
        </Button>
        <Button
          variant="secondary"
          className="gap-2 bg-white/10 text-zinc-100 hover:bg-white/15"
          onClick={onReset}
        >
          <RotateCcw className="size-4" /> Reset
        </Button>
        <Button
          className="gap-2 bg-emerald-600/90 hover:bg-emerald-600"
          onClick={onSave}
          disabled={isSaving}
        >
          <Save className="size-4" /> {isSaving ? "Saving..." : "Save"}
        </Button>
      </div>
    </div>
  );
}

export default FooterBar;
