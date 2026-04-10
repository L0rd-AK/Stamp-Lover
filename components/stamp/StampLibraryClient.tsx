"use client";

import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { useMemo, useState } from "react";

import { Avatar } from "@/components/shared/Avatar";
import { LikeButton } from "@/components/shared/LikeButton";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useStamps } from "@/hooks/useStamps";
import type { StampSort, StampType } from "@/types/index";

const aspectClassMap: Record<StampType["aspectRatio"], string> = {
  "4:5": "aspect-[4/5]",
  "3:4": "aspect-[3/4]",
  "1:1": "aspect-square",
  "5:4": "aspect-[5/4]",
};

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
  const [selectedStamp, setSelectedStamp] = useState<StampType | null>(null);

  const { stamps, sort, updateSort, loadMore, loading, total } = useStamps({
    initialStamps,
    initialPage,
    initialLimit,
    initialTotal,
    initialSort,
  });

  const hasMore = useMemo(() => stamps.length < total, [stamps.length, total]);

  const selectedPublisher =
    selectedStamp && typeof selectedStamp.userId !== "string"
      ? selectedStamp.userId
      : {
          _id:
            selectedStamp && typeof selectedStamp?.userId === "string"
              ? selectedStamp.userId
              : "",
          name: "Unknown Publisher",
          image: "",
        };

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

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {stamps.map((stamp) => (
          <button
            key={stamp._id}
            type="button"
            onClick={() => setSelectedStamp(stamp)}
            onTouchEnd={() => setSelectedStamp(stamp)}
            className={`relative w-full cursor-pointer touch-manipulation overflow-hidden text-left ${aspectClassMap[stamp.aspectRatio]}`}
            aria-label="Open stamp details"
            title="View stamp details"
          >
            <Image
              src={stamp.imageUrl}
              alt="Library stamp"
              fill
              className="pointer-events-none object-cover"
              sizes="(max-width: 1024px) 33vw, 16vw"
              priority={false}
            />
          </button>
        ))}
      </div>

      {hasMore ? (
        <div className="flex justify-center">
          <Button variant="secondary" onClick={() => void loadMore()} disabled={loading}>
            {loading ? "Loading..." : "Load More"}
          </Button>
        </div>
      ) : null}

      <Dialog open={Boolean(selectedStamp)} onOpenChange={(open) => !open && setSelectedStamp(null)}>
        {selectedStamp ? (
          <DialogContent className="w-[90vw] max-w-[320px] max-h-[88vh] overflow-y-auto p-4 sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>Stamp Details</DialogTitle>
              <DialogDescription>
                Published by {selectedPublisher.name}
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className={`relative mx-auto w-full max-w-[240px] overflow-hidden rounded-md sm:max-w-[280px] ${aspectClassMap[selectedStamp.aspectRatio]}`}>
                <Image
                  src={selectedStamp.imageUrl}
                  alt="Selected stamp"
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 240px, 280px"
                />
              </div>

              <div className="flex items-center justify-between gap-3 rounded-md border border-zinc-200 bg-zinc-50 p-3">
                <div className="flex items-center gap-2">
                  <Avatar src={selectedPublisher.image} alt={selectedPublisher.name} size={36} mode="letter" />
                  <div>
                    <p className="text-sm font-semibold text-zinc-900">{selectedPublisher.name}</p>
                    <p className="text-xs text-zinc-500">Tap heart to react</p>
                  </div>
                </div>

                <LikeButton
                  stampId={selectedStamp._id}
                  initialLiked={
                    session?.user?.id
                      ? selectedStamp.likes
                          .map((entry) => String(entry))
                          .includes(session.user.id)
                      : false
                  }
                  initialLikeCount={selectedStamp.likeCount}
                  isAuthenticated={Boolean(session?.user?.id)}
                />
              </div>

              {selectedPublisher._id ? (
                <div className="flex justify-end">
                  <Button variant="secondary" size="sm" asChild>
                    <Link href={`/profile/${selectedPublisher._id}`}>View Publisher Profile</Link>
                  </Button>
                </div>
              ) : null}
            </div>
          </DialogContent>
        ) : null}
      </Dialog>
    </div>
  );
}
