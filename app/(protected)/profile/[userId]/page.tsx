import { notFound } from "next/navigation";

import { Avatar } from "@/components/shared/Avatar";
import { StampGrid } from "@/components/stamp/StampGrid";
import { auth } from "@/lib/auth";
import { formatJoinDate, getBaseUrl } from "@/lib/utils";
import type { ApiResponse, ProfilePayload } from "@/types/index";

type UserProfilePageProps = {
  params: Promise<{
    userId: string;
  }>;
};

export default async function UserProfilePage({ params }: UserProfilePageProps) {
  const session = await auth();
  const { userId } = await params;

  const response = await fetch(`${getBaseUrl()}/api/profile/${userId}`, {
    cache: "no-store",
  });
  const payload = (await response.json()) as ApiResponse<ProfilePayload>;

  if (!response.ok || !payload.success || !payload.data) {
    notFound();
  }

  return (
    <section className="space-y-6">
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-[0_10px_24px_rgba(15,23,42,0.05)]">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar
            src={payload.data.user.image}
            alt={payload.data.user.name}
            size={56}
            mode="letter"
          />
          <div>
            <h1 className="font-mono text-2xl text-zinc-900">{payload.data.user.name}</h1>
            {payload.data.user.bio ? (
              <p className="text-sm text-zinc-600">{payload.data.user.bio}</p>
            ) : null}
            {payload.data.user.createdAt ? (
              <p className="text-xs text-zinc-500">
                Joined {formatJoinDate(payload.data.user.createdAt)}
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <StampGrid
        stamps={payload.data.stamps}
        isAuthenticated={Boolean(session?.user)}
        currentUserId={session?.user?.id}
      />
    </section>
  );
}
