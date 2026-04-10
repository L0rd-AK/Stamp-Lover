import { NextRequest } from "next/server";

import { errorResponse, successResponse } from "@/lib/api";
import { auth } from "@/lib/auth";
import cloudinary from "@/lib/cloudinary";
import { UploadSchema } from "@/schemas/index";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return errorResponse("Unauthorized", 401);
    }

    const body = await request.json();
    const parsed = UploadSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message ?? "Invalid upload payload", 400);
    }

    const imagePayload = parsed.data.fileBase64.startsWith("data:")
      ? parsed.data.fileBase64
      : `data:image/png;base64,${parsed.data.fileBase64}`;

    const uploaded = await cloudinary.uploader.upload(imagePayload, {
      folder: "stamps",
      resource_type: "image",
      format: "png",
    });

    return successResponse(
      {
        publicId: uploaded.public_id,
        secureUrl: uploaded.secure_url,
      },
      201,
    );
  } catch (error) {
    console.error("Upload route error", error);
    return errorResponse("Failed to upload image", 500);
  }
}
