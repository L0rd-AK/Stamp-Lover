"use client";

import { useSession } from "next-auth/react";
import { useMemo } from "react";

import { StampGrid } from "@/components/stamp/StampGrid";
import { Button } from "@/components/ui/button";
import { useStamps } from "@/hooks/useStamps";
import type { StampSort, StampType } from "@/types/index";

type StampLibraryClientProps = {
  initialStamps: StampType[];
  initialPage: number;
  initialLimit: number;
  initialTotal: number;
  initialSort: StampSort;
};

export function StampLibraryClient({
  initialStamps,
  initialPage,
  initialLimit,
  initialTotal,
  initialSort,
}: StampLibraryClientProps) {
  const { data: session } = useSession();
  const { stamps, sort, updateSort, loadMore, loading, total } = useStamps({
    initialStamps,
    initialPage,
    initialLimit,
    initialTotal,
    initialSort,
  });

  const hasMore = useMemo(() => stamps.length < total, [stamps.length, total]);

  return (
    <div className="space-y-6 text-zinc-900">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant={sort === "newest" ? "default" : "secondary"}
          size="sm"
          onClick={() => void updateSort("newest")}
        >
          Newest
        </Button>
        <Button
          variant={sort === "mostLiked" ? "default" : "secondary"}
          size="sm"
          onClick={() => void updateSort("mostLiked")}
        >
          Most Liked
        </Button>
      </div>

      <StampGrid
        stamps={stamps}
        isAuthenticated={Boolean(session?.user)}
        currentUserId={session?.user?.id}
      />

      {hasMore ? (
        <div className="flex justify-center">
          <Button variant="secondary" onClick={() => void loadMore()} disabled={loading}>
            {loading ? "Loading..." : "Load More"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
