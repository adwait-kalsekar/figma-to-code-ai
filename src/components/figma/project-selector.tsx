import * as React from "react";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

type FigmaProject = { id: string; name: string };

export function ProjectSelector({
  projects,
  value,
  onChange,
}: {
  projects: FigmaProject[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <Select value={value} onValueChange={onChange}>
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
  );
}
