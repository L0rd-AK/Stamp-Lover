"use client";

import axios from "axios";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { StampCanvas } from "@/components/stamp/StampCanvas";
import { blobToBase64 } from "@/lib/utils";
import type { ApiResponse, StampType } from "@/types/index";

type UploadResponse = {
  publicId: string;
  secureUrl: string;
};

export default function CreatePage() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async (payload: {
    blob: Blob;
    aspectRatio: StampType["aspectRatio"];
    perfSize: number;
    isPublic: boolean;
  }) => {
    setIsSaving(true);

    try {
      const fileBase64 = await blobToBase64(payload.blob);

      const uploadResponse = await axios.post<ApiResponse<UploadResponse>>("/api/upload", {
        fileBase64,
      });

      if (!uploadResponse.data.success || !uploadResponse.data.data) {
        throw new Error(uploadResponse.data.error ?? "Upload failed");
      }

      const stampResponse = await axios.post<ApiResponse<StampType>>("/api/stamps", {
        cloudinaryPublicId: uploadResponse.data.data.publicId,
        imageUrl: uploadResponse.data.data.secureUrl,
        aspectRatio: payload.aspectRatio,
        perfSize: payload.perfSize,
        isPublic: payload.isPublic,
      });

      if (!stampResponse.data.success) {
        throw new Error(stampResponse.data.error ?? "Could not save stamp");
      }

      toast.success("Stamp saved to your profile");
      router.push("/profile");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to save stamp");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="space-y-4 text-zinc-900">
      <header className="space-y-1">
        <h1 className="font-mono text-2xl text-zinc-900">Stamp Creator</h1>
        <p className="text-sm text-zinc-600">
          Upload an image, tune the edges, and save directly to your profile.
        </p>
      </header>

      <StampCanvas onSave={handleSave} isSaving={isSaving} />
    </section>
  );
}
