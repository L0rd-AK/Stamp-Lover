import { StampLibraryClient } from "@/components/stamp/StampLibraryClient";
import { getBaseUrl } from "@/lib/utils";
import type { ApiResponse, PaginatedStamps } from "@/types/index";

export default async function LibraryPage() {
  const response = await fetch(`${getBaseUrl()}/api/stamps?sort=newest&page=1&limit=20`, {
    cache: "no-store",
  });

  const payload = (await response.json()) as ApiResponse<PaginatedStamps>;

  const initial =
    payload.success && payload.data
      ? payload.data
      : {
          stamps: [],
          page: 1,
          limit: 20,
          total: 0,
        };

  return (
    <section className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 text-zinc-900 sm:px-6 lg:px-8">
      <header className="space-y-2">
        <h1 className="font-mono text-3xl text-zinc-900">Community Library</h1>
        <p className="max-w-2xl text-sm text-zinc-600">
          Browse public stamp creations from the community. Sort by freshness or popularity.
        </p>
      </header>

      <StampLibraryClient
        initialStamps={initial.stamps}
        initialPage={initial.page}
        initialLimit={initial.limit}
        initialTotal={initial.total}
        initialSort="newest"
      />
    </section>
  );
}
