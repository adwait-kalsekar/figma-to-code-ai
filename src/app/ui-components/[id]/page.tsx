import LeftPane from "@/components/figma/single-component/left-pane";
import RightPane from "@/components/figma/single-component/right-pane";

export default function SingleComponentPage() {
  return (
    <div className="min-h-dvh w-full ">
      <div className="mx-auto max-w-[1400px] px-4 py-6 md:py-8">
        <header className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
              Spec Builder
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Draft design & code specs, then generate code artifacts.
            </p>
          </div>
        </header>

        <main className="grid grid-cols-1 gap-4 md:grid-cols-12 md:gap-6">
          <section className="order-2 md:order-1 md:col-span-7">
            <LeftPane />
          </section>
          <section className="order-1 md:order-2 md:col-span-5">
            <RightPane />
          </section>
        </main>
      </div>
    </div>
  );
}
