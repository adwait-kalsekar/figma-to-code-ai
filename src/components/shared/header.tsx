import React from "react";
import Link from "next/link";

function Header() {
  return (
    <header className="mt-8 mb-8 flex items-center justify-between rounded-2xl bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-indigo-500/20 p-4 shadow-lg backdrop-blur-md border border-white/10">
      <Link href="/" className="flex items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-purple-400 via-pink-400 to-indigo-400 bg-clip-text text-transparent">
          Figma To Code
        </h1>
      </Link>

      <div className="flex items-center gap-2">
        <Link
          href="/ui-components/new"
          className="rounded-lg px-3 py-1.5 text-sm font-medium bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:opacity-90 transition-opacity shadow-md"
        >
          New Component
        </Link>
      </div>
    </header>
  );
}

export default Header;
