import Link from "next/link";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CheckCircle2, SquareArrowUpRightIcon } from "lucide-react";
import { fetchAllFigmaComponents } from "@/utils/figma/data-fetching";

export const dynamic = "force-dynamic";

function Tick({ on }: { on: boolean }) {
  if (!on) return <span className="text-white/40">—</span>;
  return (
    <CheckCircle2 aria-label="exists" className="size-4 text-emerald-400" />
  );
}

export default async function FigmaComponentsTable() {
  const components = await fetchAllFigmaComponents();

  return (
    <div className="mx-auto w-full max-w-6xl p-6">
      <h1 className="mb-4 text-2xl font-semibold tracking-tight">
        Figma Components
      </h1>

      <Table className="bg-white/[.03] backdrop-blur-xl border border-white/10">
        <TableCaption>
          {components.length === 0
            ? "No components yet."
            : `Showing ${components.length} item(s).`}
        </TableCaption>

        <TableHeader className="border-b border-white/10">
          <TableRow>
            <TableHead className="w-[38%]">Name</TableHead>
            <TableHead className="w-[32%]">Image URL</TableHead>
            <TableHead className="w-[15%] text-center">designSpecId</TableHead>
            <TableHead className="w-[15%] text-center">codeSpecId</TableHead>
            <TableHead className="w-[15%] text-center">published</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {components.map((c) => {
            const name = c.desiredName?.trim() || c.figmaNodeName;
            return (
              <TableRow key={c.id} className="hover:bg-white/[.04]">
                <TableCell>
                  <div className="flex flex-col">
                    <Link
                      href={`/ui-components/${c.id}`}
                      className="font-medium underline-offset-4 hover:underline"
                    >
                      {name}
                    </Link>
                    {/* <div className="text-xs text-white/60">id: {c.id}</div> */}
                  </div>
                </TableCell>

                <TableCell>
                  {c.figmaComponentUrl ? (
                    <a
                      href={c.figmaComponentUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-blue-300 underline-offset-4 hover:underline break-all"
                      title={c.figmaComponentUrl}
                    >
                      <SquareArrowUpRightIcon className="size-6" />
                    </a>
                  ) : (
                    <span className="text-white/40">—</span>
                  )}
                </TableCell>

                <TableCell className="text-center">
                  <div className="flex items-center justify-center">
                    <Tick on={Boolean(c.designSpecId)} />
                  </div>
                </TableCell>

                <TableCell className="text-center">
                  <div className="flex items-center justify-center">
                    <Tick on={Boolean(c.codeSpecId)} />
                  </div>
                </TableCell>

                <TableCell className="text-center">
                  <div className="flex items-center justify-center">
                    <Tick on={Boolean(c.published)} />
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}
