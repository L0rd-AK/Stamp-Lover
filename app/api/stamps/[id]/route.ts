import { NextRequest } from "next/server";

import { errorResponse, successResponse } from "@/lib/api";
import { auth } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";
import { connectDB } from "@/lib/mongodb";
import StampModel from "@/models/Stamp";
import { ToggleVisibilitySchema } from "@/schemas/index";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(_request: NextRequest, { params }: Params) {
  try {
    await connectDB();

    const { id } = await params;
    const stamp = await StampModel.findById(id).populate("userId", "name image").lean();

    if (!stamp) {
      return errorResponse("Stamp not found", 404);
    }

    if (!stamp.isPublic) {
      const session = await auth();

      if (!session?.user?.id) {
        return errorResponse("Unauthorized", 401);
      }

      const ownerId = (() => {
        const userValue: unknown = stamp.userId;

        if (typeof userValue === "string") {
          return userValue;
        }

        if (userValue && typeof userValue === "object" && "_id" in userValue) {
          const nestedId = (userValue as { _id: unknown })._id;
          return typeof nestedId === "string" ? nestedId : String(nestedId);
        }

        return String(userValue ?? "");
      })();

      if (ownerId !== session.user.id) {
        return errorResponse("Forbidden", 403);
      }
    }

    return successResponse(stamp);
  } catch (error) {
    console.error("Get stamp by id route error", error);
    return errorResponse("Failed to fetch stamp", 500);
  }
}

export async function PATCH(request: NextRequest, { params }: Params) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }

    await connectDB();

    const body = await request.json();
    const parsed = ToggleVisibilitySchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message ?? "Invalid payload", 400);
    }

    const { id } = await params;
    const stamp = await StampModel.findById(id);

    if (!stamp) {
      return errorResponse("Stamp not found", 404);
    }

    if (String(stamp.userId) !== session.user.id) {
      return errorResponse("Forbidden", 403);
    }

    stamp.isPublic = parsed.data.isPublic;
    await stamp.save();

    const updated = await StampModel.findById(id).populate("userId", "name image").lean();

    return successResponse(updated);
  } catch (error) {
    console.error("Patch stamp route error", error);
    return errorResponse("Failed to update stamp", 500);
  }
}

export async function DELETE(_request: NextRequest, { params }: Params) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }

    await connectDB();

    const { id } = await params;
    const stamp = await StampModel.findById(id);

    if (!stamp) {
      return errorResponse("Stamp not found", 404);
    }

    if (String(stamp.userId) !== session.user.id) {
      return errorResponse("Forbidden", 403);
    }

    await Promise.all([
      cloudinary.uploader.destroy(stamp.cloudinaryPublicId, {
        resource_type: "image",
      }),
      stamp.deleteOne(),
    ]);

    return successResponse({ id, deleted: true });
  } catch (error) {
    console.error("Delete stamp route error", error);
    return errorResponse("Failed to delete stamp", 500);
  }
}
