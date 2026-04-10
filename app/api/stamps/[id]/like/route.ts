import { NextRequest } from "next/server";

import { errorResponse, successResponse } from "@/lib/api";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import StampModel from "@/models/Stamp";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(_request: NextRequest, { params }: Params) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }

    await connectDB();

    const { id } = await params;
    const userId = session.user.id;

    const existingLike = await StampModel.exists({
      _id: id,
      likes: userId,
    });

    if (existingLike) {
      const updatedStamp = await StampModel.findOneAndUpdate(
        { _id: id, likes: userId },
        {
          $pull: { likes: userId },
          $inc: { likeCount: -1 },
        },
        { new: true, projection: { likeCount: 1 } },
      );

      if (!updatedStamp) {
        return errorResponse("Stamp not found", 404);
      }

      return successResponse({
        liked: false,
        likeCount: Math.max(0, updatedStamp.likeCount),
      });
    }

    const updatedStamp = await StampModel.findOneAndUpdate(
      { _id: id, likes: { $ne: userId } },
      {
        $addToSet: { likes: userId },
        $inc: { likeCount: 1 },
      },
      { new: true, projection: { likeCount: 1 } },
    );

    if (!updatedStamp) {
      return errorResponse("Stamp not found", 404);
    }

    return successResponse({
      liked: true,
      likeCount: updatedStamp.likeCount,
    });
  } catch (error) {
    console.error("Toggle like route error", error);
    return errorResponse("Failed to toggle like", 500);
  }
}
