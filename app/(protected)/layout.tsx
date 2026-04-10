import { redirect } from "next/navigation";

import { Sidebar } from "@/components/layout/Sidebar";
import { auth } from "@/lib/auth";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user || (!session.user.id && !session.user.email)) {
    redirect("/login");
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl gap-0 px-0">
      <Sidebar />
      <section className="flex-1 p-4 sm:p-6">{children}</section>
    </div>
  );
}
