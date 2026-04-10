import { NextRequest } from "next/server";

import { errorResponse, successResponse } from "@/lib/api";
import { auth } from "@/lib/auth";
import { connectDB } from "@/lib/mongodb";
import StampModel from "@/models/Stamp";
import { CreateStampSchema } from "@/schemas/index";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const sort = searchParams.get("sort") === "mostLiked" ? "mostLiked" : "newest";
    const page = Math.max(1, Number(searchParams.get("page") ?? 1));
    const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? 20)));
    const mine = searchParams.get("mine") === "true";

    let query: Record<string, unknown> = { isPublic: true };

    if (mine) {
      const session = await auth();
      if (!session?.user?.id) {
        return errorResponse("Unauthorized", 401);
      }

      query = { userId: session.user.id };
    }

    const sortQuery: Record<string, 1 | -1> =
      sort === "mostLiked" ? { likeCount: -1, createdAt: -1 } : { createdAt: -1 };

    const [stamps, total] = await Promise.all([
      StampModel.find(query)
        .populate("userId", "name image")
        .sort(sortQuery)
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      StampModel.countDocuments(query),
    ]);

    return successResponse({
      stamps,
      page,
      limit,
      total,
    });
  } catch (error) {
    console.error("Get stamps route error", error);
    return errorResponse("Failed to fetch stamps", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }

    await connectDB();

    const body = await request.json();
    const parsed = CreateStampSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message ?? "Invalid stamp payload", 400);
    }

    const stamp = await StampModel.create({
      ...parsed.data,
      userId: session.user.id,
      likes: [],
      likeCount: 0,
    });

    const populatedStamp = await StampModel.findById(stamp._id)
      .populate("userId", "name image")
      .lean();

    return successResponse(populatedStamp, 201);
  } catch (error) {
    console.error("Create stamp route error", error);
    return errorResponse("Failed to create stamp", 500);
  }
}
