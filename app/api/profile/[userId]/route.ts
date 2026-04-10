import { NextRequest } from "next/server";

import { errorResponse, successResponse } from "@/lib/api";
import { connectDB } from "@/lib/mongodb";
import StampModel from "@/models/Stamp";
import UserModel from "@/models/User";

type Params = {
  params: Promise<{
    userId: string;
  }>;
};

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    await connectDB();

    const { userId } = await params;

    const user = await UserModel.findById(userId)
      .select("name image bio createdAt")
      .lean();

    if (!user) {
      return errorResponse("User not found", 404);
    }

    const stamps = await StampModel.find({
      userId,
      isPublic: true,
    })
      .populate("userId", "name image")
      .sort({ createdAt: -1 })
      .lean();

    return successResponse({ user, stamps });
  } catch (error) {
    console.error("Get profile route error", error);
    return errorResponse("Failed to fetch profile", 500);
  }
}
