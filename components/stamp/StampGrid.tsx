"use client";

import type { StampType } from "@/types/index";

import { StampCard } from "@/components/stamp/StampCard";

type StampGridProps = {
  stamps: StampType[];
  showControls?: boolean;
  isAuthenticated?: boolean;
  currentUserId?: string;
  onVisibilityToggle?: (stamp: StampType) => void;
  onDelete?: (stamp: StampType) => void;
};

export function StampGrid({
  stamps,
  showControls = false,
  isAuthenticated = false,
  currentUserId,
  onVisibilityToggle,
  onDelete,
}: StampGridProps) {
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4">
      {stamps.map((stamp) => (
        <StampCard
          key={stamp._id}
          stamp={stamp}
          showControls={showControls}
          isAuthenticated={isAuthenticated}
          currentUserId={currentUserId}
          onVisibilityToggle={onVisibilityToggle}
          onDelete={onDelete}
        />
      ))}
    </div>
  );
}
