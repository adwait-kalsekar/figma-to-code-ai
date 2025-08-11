import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function SearchBar({
  value,
  onChange,
  onSearch,
  onClear,
  loading,
  placeholder = "Search…",
}: {
  value: string;
  onChange: (v: string) => void;
  onSearch: () => void;
  onClear: () => void;
  loading?: boolean;
  placeholder?: string;
}) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && onSearch()}
        placeholder={placeholder}
        className={cn(
          "h-11 w-full max-w-md rounded-2xl px-4 text-sm",
          "bg-white/5 placeholder:text-slate-400 border border-white/10",
          "focus:outline-none focus:ring-2 focus:ring-indigo-500/50",
        )}
      />
      <div className="flex items-center gap-2">
        <Button variant="outline" disabled={!!loading} onClick={onSearch}>
          {loading ? "Searching…" : "Search"}
        </Button>
        <Button
          variant="ghost"
          className="text-slate-300 hover:text-white"
          onClick={onClear}
        >
          Clear
        </Button>
      </div>
    </div>
  );
}
