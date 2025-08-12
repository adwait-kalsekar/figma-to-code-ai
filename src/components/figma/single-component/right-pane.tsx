"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ZoomIn, ZoomOut, Maximize2, Link2 } from "lucide-react";

function RightPane() {
  const [imageUrl, setImageUrl] = useState<string>(
    "https://figma-alpha-api.s3.us-west-2.amazonaws.com/images/c9c35939-6cde-4104-a20e-256dd7999f9d",
  );
  const [zoom, setZoom] = useState<number>(1);

  const clamped = (n: number) => Math.min(2, Math.max(0.5, n));

  return (
    <Card className="border-white/10 bg-white/[.03] backdrop-blur-xl">
      <CardHeader className="flex flex-col gap-3">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_auto_auto] md:items-end">
          <div>
            <Label htmlFor="imageUrl" className="text-zinc-300">
              Component Image
            </Label>
            <div className="mt-1.5 flex items-center gap-2">
              <Button
                variant="secondary"
                className="gap-2 bg-white/10 hover:bg-white/15"
                onClick={() => navigator.clipboard.writeText(imageUrl)}
              >
                <Link2 className="size-4" /> Copy URL
              </Button>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              className="bg-white/10 hover:bg-white/15"
              onClick={() => setZoom((z) => clamped(z - 0.1))}
            >
              <ZoomOut className="size-4" />
            </Button>
            <Button
              variant="secondary"
              className="bg-white/10 hover:bg-white/15"
              onClick={() => setZoom((z) => clamped(z + 0.1))}
            >
              <ZoomIn className="size-4" />
            </Button>
            <Button
              variant="secondary"
              className="bg-white/10 hover:bg-white/15"
              onClick={() => setZoom(1)}
            >
              <Maximize2 className="size-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="relative overflow-hidden rounded-xl border border-white/10 bg-black/40">
          {/* Image container */}
          <div className="relative aspect-video w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imageUrl}
              alt="Component"
              className="h-full w-full origin-center object-contain transition-transform duration-200"
              style={{ transform: `scale(${zoom})` }}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default RightPane;
