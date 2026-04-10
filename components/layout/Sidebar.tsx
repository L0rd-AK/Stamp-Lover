import Link from "next/link";

import { Button } from "@/components/ui/button";

export function Sidebar() {
  return (
    <aside className="hidden w-56 shrink-0 border-r border-zinc-200 bg-white p-4 md:block">
      <div className="space-y-2">
        <Button variant="ghost" className="w-full justify-start" asChild>
          <Link href="/create">Create Stamp</Link>
        </Button>
        <Button variant="ghost" className="w-full justify-start" asChild>
          <Link href="/profile">My Profile</Link>
        </Button>
        <Button variant="ghost" className="w-full justify-start" asChild>
          <Link href="/library">Public Library</Link>
        </Button>
      </div>
    </aside>
  );
}
