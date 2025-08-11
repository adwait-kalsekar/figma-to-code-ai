import * as React from "react";
import Image from "next/image";
import { cn } from "@/lib/utils";

type FigmaFile = {
  key: string;
  name: string;
  thumbnail_url?: string;
  last_modified?: string;
};

export function FilesGrid({
  files,
  onSelectFile,
}: {
  files: FigmaFile[];
  onSelectFile: (key: string) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {files.map((f) => (
        <button
          key={f.key}
          onClick={() => onSelectFile(f.key)}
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
  );
}
