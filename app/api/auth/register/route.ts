import bcrypt from "bcryptjs";
import { NextRequest } from "next/server";

import { errorResponse, successResponse } from "@/lib/api";
import { connectDB } from "@/lib/mongodb";
import UserModel from "@/models/User";
import { RegisterSchema } from "@/schemas/index";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = RegisterSchema.safeParse(body);

    if (!parsed.success) {
      return errorResponse(parsed.error.issues[0]?.message ?? "Invalid request body", 400);
    }

    await connectDB();

    const normalizedEmail = parsed.data.email.toLowerCase();
    const existingUser = await UserModel.findOne({ email: normalizedEmail }).select("_id");

    if (existingUser) {
      return errorResponse("An account with this email already exists", 400);
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    const createdUser = await UserModel.create({
      name: parsed.data.name,
      email: normalizedEmail,
      passwordHash,
      provider: "credentials",
    });

    const safeUser = await UserModel.findById(createdUser._id).select("-passwordHash");

    return successResponse(safeUser, 201);
  } catch (error) {
    console.error("Register route error", error);
    return errorResponse("Unable to register user", 500);
  }
}
