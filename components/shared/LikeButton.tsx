"use client";

import axios from "axios";
import { Heart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { ApiResponse } from "@/types/index";

type LikeResponse = {
  liked: boolean;
  likeCount: number;
};

type LikeButtonProps = {
  stampId: string;
  initialLiked: boolean;
  initialLikeCount: number;
  isAuthenticated: boolean;
};

export function LikeButton({
  stampId,
  initialLiked,
  initialLikeCount,
  isAuthenticated,
}: LikeButtonProps) {
  const [liked, setLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [isBusy, setIsBusy] = useState(false);

  const toggleLike = async () => {
    if (!isAuthenticated || isBusy) {
      return;
    }

    const optimisticLiked = !liked;
    const optimisticCount = optimisticLiked ? likeCount + 1 : Math.max(0, likeCount - 1);

    setLiked(optimisticLiked);
    setLikeCount(optimisticCount);
    setIsBusy(true);

    try {
      const response = await axios.post<ApiResponse<LikeResponse>>(
        `/api/stamps/${stampId}/like`,
      );

      if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error ?? "Unable to toggle like");
      }

      setLiked(response.data.data.liked);
      setLikeCount(response.data.data.likeCount);
    } catch (caughtError) {
      setLiked((current) => !current);
      setLikeCount((current) =>
        optimisticLiked ? Math.max(0, current - 1) : current + 1,
      );
      toast.error(
        caughtError instanceof Error ? caughtError.message : "Unable to toggle like",
      );
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleLike}
            disabled={!isAuthenticated || isBusy}
            className="group px-2"
          >
            <Heart
              className={`h-4 w-4 transition-all duration-200 ${
                liked
                  ? "scale-110 fill-red-500 text-red-500"
                  : "text-zinc-600 group-hover:text-red-500"
              }`}
            />
            <span className="text-xs text-zinc-700">{likeCount}</span>
          </Button>
        </TooltipTrigger>
        {!isAuthenticated ? (
          <TooltipContent side="top">Login to like this stamp</TooltipContent>
        ) : null}
      </Tooltip>
    </TooltipProvider>
  );
}
