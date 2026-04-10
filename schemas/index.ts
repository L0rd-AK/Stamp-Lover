import { z } from "zod";

export const RegisterSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(50),
    email: z.string().trim().email("Enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters").max(72),
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords must match",
    path: ["confirmPassword"],
  });

export const LoginSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72),
});

export const CreateStampSchema = z.object({
  cloudinaryPublicId: z.string().trim().min(1, "Missing Cloudinary ID"),
  imageUrl: z.string().trim().url("Invalid image URL"),
  aspectRatio: z.enum(["4:5", "3:4", "1:1", "5:4"]),
  perfSize: z.number().int().min(6).max(20),
  isPublic: z.boolean().default(true),
});

export const ToggleVisibilitySchema = z.object({
  isPublic: z.boolean(),
});

export const UploadSchema = z.object({
  fileBase64: z.string().trim().min(1, "Missing image data"),
});

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type CreateStampInput = z.infer<typeof CreateStampSchema>;
