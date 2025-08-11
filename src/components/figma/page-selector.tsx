import * as React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

type FigmaPage = { id: string; name: string };

export function PageSelector({
  pages,
  value,
  onChange,
}: {
  pages: FigmaPage[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="text-sm text-slate-400">Page:</span>
      <Select value={value} onValueChange={onChange}>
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
  );
}
