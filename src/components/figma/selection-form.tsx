"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";

import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { cn } from "@/lib/utils";
import type { Item } from "@/components/figma/node-groups-list";
import { createFigmaComponentAction } from "@/actions/figma/create-figma-component";
import {
  createUiComponentSchema,
  type CreateUiComponentSchema,
} from "@/validators/figma/create-ui-component";

type FigmaFile = {
  key: string;
  name: string;
  thumbnail_url?: string;
  last_modified?: string;
};
type FigmaPage = { id: string; name: string };

export function SelectionForm({
  projectName,
  projectId,
  file,
  page,
  selectedItem,
}: {
  projectName: string;
  projectId: string;
  file: FigmaFile | null;
  page: FigmaPage | null;
  selectedItem: Item | null;
}) {
  const router = useRouter();
  const [lastResult, setLastResult] = React.useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const form = useForm<CreateUiComponentSchema>({
    resolver: zodResolver(createUiComponentSchema),
    defaultValues: {
      // visible field
      desiredName: "",
      // context fields (populated via setValue below)
      projectId: "",
      projectName: "",
      fileKey: "",
      fileName: "",
      pageId: "",
      pageName: "",
      figmaNodeId: "",
      figmaNodeKind: "COMPONENT",
      figmaNodeName: "",
    },
  });

  // Keep context in RHF state (no hidden inputs needed)
  React.useEffect(() => {
    form.setValue("projectId", projectId ?? "");
    form.setValue("projectName", projectName ?? "");
    form.setValue("fileKey", file?.key ?? "");
    form.setValue("fileName", file?.name ?? "");
    form.setValue("pageId", page?.id ?? "");
    form.setValue("pageName", page?.name ?? "");
  }, [
    projectId,
    projectName,
    file?.key,
    file?.name,
    page?.id,
    page?.name,
    form,
  ]);

  // Sync selected node into RHF; prefill desiredName if empty
  React.useEffect(() => {
    form.setValue("figmaNodeId", selectedItem?.figmaNodeId ?? "");
    form.setValue("figmaNodeKind", selectedItem?.kind ?? "COMPONENT");
    form.setValue("figmaNodeName", selectedItem?.name ?? "");
    if (!form.getValues("desiredName") && selectedItem?.name) {
      form.setValue("desiredName", selectedItem.name);
    }
  }, [selectedItem, form]);

  async function onSubmit(values: CreateUiComponentSchema) {
    const res = await createFigmaComponentAction(values);
    if (res.ok) {
      router.push(`/ui-components/${res.id}`);
    } else {
      setLastResult({ ok: false, message: res.error });
    }
  }

  const desiredName = form.watch("desiredName");
  const submitDisabled = !selectedItem || !desiredName?.trim();

  return (
    <section className="space-y-3">
      <Card className="bg-white/5 border-white/10">
        <CardHeader>
          <CardTitle className="text-white/90 text-base">
            Create from selection
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Selection summary */}
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <SummaryItem
              label="Project"
              value={projectName || "—"}
              sub={projectId || ""}
            />
            <SummaryItem
              label="File"
              value={file?.name || "—"}
              sub={file?.key || ""}
            />
            <SummaryItem
              label="Page"
              value={page?.name || "—"}
              sub={page?.id || ""}
            />
            <SummaryItem
              label="Node"
              value={selectedItem?.name || "—"}
              sub={
                selectedItem
                  ? `${selectedItem.kind} • ${selectedItem.figmaNodeId}`
                  : ""
              }
            />
          </div>

          {/* Form */}
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="desiredName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Desired name</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter component name to create…"
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      The name of the component to create.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                variant="outline"
                type="submit"
                disabled={submitDisabled}
                className={
                  submitDisabled
                    ? "opacity-50 rounded-lg"
                    : "rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:opacity-90 transition-opacity shadow-md"
                }
              >
                Create
              </Button>
            </form>
          </Form>

          {/* Helper text / result */}
          {!selectedItem && (
            <p className="text-xs text-slate-400">
              Select a node from the list to enable creation.
            </p>
          )}
          {lastResult && (
            <p
              className={cn(
                "text-xs",
                lastResult.ok ? "text-emerald-300" : "text-rose-300",
              )}
            >
              {lastResult.message}
            </p>
          )}
        </CardContent>
      </Card>
    </section>
  );
}

function SummaryItem({
  label,
  value,
  sub,
}: {
  label: string;
  value: string;
  sub?: string;
}) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/5 p-3">
      <div className="text-[11px] uppercase tracking-wide text-slate-400">
        {label}
      </div>
      <div className="text-white/90 font-medium truncate">{value}</div>
      {sub ? (
        <div className="text-xs text-slate-500 truncate">{sub}</div>
      ) : null}
    </div>
  );
}
