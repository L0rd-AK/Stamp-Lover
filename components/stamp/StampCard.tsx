"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye, EyeOff, Trash2 } from "lucide-react";

import { Avatar } from "@/components/shared/Avatar";
import { LikeButton } from "@/components/shared/LikeButton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { StampType } from "@/types/index";

type StampCardProps = {
  stamp: StampType;
  showControls?: boolean;
  isAuthenticated?: boolean;
  currentUserId?: string;
  onVisibilityToggle?: (stamp: StampType) => void;
  onDelete?: (stamp: StampType) => void;
};

export function StampCard({
  stamp,
  showControls = false,
  isAuthenticated = false,
  currentUserId,
  onVisibilityToggle,
  onDelete,
}: StampCardProps) {
  const creator =
    typeof stamp.userId === "string"
      ? { _id: stamp.userId, name: "Unknown", image: "" }
      : stamp.userId;

  const likedByUser = currentUserId
    ? stamp.likes.map((entry) => String(entry)).includes(currentUserId)
    : false;

  const aspectClassMap: Record<StampType["aspectRatio"], string> = {
    "4:5": "aspect-[4/5]",
    "3:4": "aspect-[3/4]",
    "1:1": "aspect-square",
    "5:4": "aspect-[5/4]",
  };

  return (
    <Card className="group overflow-hidden transition-transform duration-200 ease-in-out hover:scale-[1.008]">
      <div className="bg-white p-1.5">
        <div className={cn("relative w-full overflow-hidden rounded-md bg-white", aspectClassMap[stamp.aspectRatio])}>
          <Image
            src={stamp.imageUrl}
            alt="Generated stamp"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            unoptimized={false}
          />
        </div>
      </div>

      <CardContent className="space-y-1.5 p-2">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/profile/${creator._id}`}
            className="inline-flex min-w-0 items-center gap-2 text-xs text-zinc-800 hover:text-(--accent)"
          >
            <Avatar src={creator.image} alt={creator.name} size={24} mode="letter" />
            <span className="truncate">{creator.name}</span>
          </Link>

          {showControls ? (
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.13em]",
                stamp.isPublic
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-zinc-100 text-zinc-600",
              )}
            >
              {stamp.isPublic ? "Public" : "Private"}
            </span>
          ) : (
            <LikeButton
              stampId={stamp._id}
              initialLiked={likedByUser}
              initialLikeCount={stamp.likeCount}
              isAuthenticated={isAuthenticated}
            />
          )}
        </div>

        {showControls ? (
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-500">{stamp.likeCount} likes</span>
            <div className="flex items-center gap-0.5">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onVisibilityToggle?.(stamp)}
                title={stamp.isPublic ? "Make private" : "Make public"}
                className="h-7 w-7"
              >
                {stamp.isPublic ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onDelete?.(stamp)}
                title="Delete stamp"
                className="h-7 w-7 text-red-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
