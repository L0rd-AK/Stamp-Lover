"use client";

import { Upload, XCircle } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { useStampCanvas } from "@/hooks/useStampCanvas";
import { useStampStore } from "@/store/useStampStore";
import type { AspectRatio } from "@/types/index";
import { SaveStampModal } from "@/components/stamp/SaveStampModal";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

type SavePayload = {
  blob: Blob;
  aspectRatio: AspectRatio;
  perfSize: number;
  isPublic: boolean;
};

type StampCanvasProps = {
  isSaving?: boolean;
  onSave: (payload: SavePayload) => Promise<void>;
};

export function StampCanvas({ isSaving = false, onSave }: StampCanvasProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const {
    sourceImageFile,
    aspectRatio,
    perfSize,
    isPublic,
    setSourceImageFile,
    setAspectRatio,
    setPerfSize,
    resetCreator,
  } = useStampStore();

  const { canvasRef, hasImage, error, loadImageFile, clearCanvas, downloadPng, toBlob } =
    useStampCanvas(aspectRatio, perfSize);

  const loadIncomingFile = useCallback(
    async (file: File) => {
      if (!file.type.startsWith("image/")) {
        toast.error("Please upload an image file");
        return;
      }

      try {
        setSourceImageFile(file);
        await loadImageFile(file);
      } catch (caughtError) {
        toast.error(caughtError instanceof Error ? caughtError.message : "Invalid image file");
      }
    },
    [loadImageFile, setSourceImageFile],
  );

  const handleDrop: React.DragEventHandler<HTMLDivElement> = async (event) => {
    event.preventDefault();
    setIsDragOver(false);

    const droppedFile = event.dataTransfer.files?.[0];
    if (droppedFile) {
      await loadIncomingFile(droppedFile);
    }
  };

  const handlePaste = useCallback(
    (event: ClipboardEvent) => {
      const item = Array.from(event.clipboardData?.items ?? []).find((entry) =>
        entry.type.startsWith("image/"),
      );

      if (!item) {
        return;
      }

      const pastedFile = item.getAsFile();
      if (!pastedFile) {
        return;
      }

      event.preventDefault();
      void loadIncomingFile(pastedFile);
    },
    [loadIncomingFile],
  );

  const clearAll = () => {
    clearCanvas();
    resetCreator();
  };

  const handleConfirmSave = async (visibility: boolean) => {
    const blob = await toBlob();

    if (!blob) {
      toast.error("Create a stamp first before saving");
      return;
    }

    await onSave({
      blob,
      aspectRatio,
      perfSize,
      isPublic: visibility,
    });

    setModalOpen(false);
  };

  useEffect(() => {
    window.addEventListener("paste", handlePaste);
    return () => window.removeEventListener("paste", handlePaste);
  }, [handlePaste]);

  useEffect(() => {
    if (sourceImageFile) {
      void loadIncomingFile(sourceImageFile);
    }
  }, [sourceImageFile, loadIncomingFile]);

  return (
    <div className="space-y-6 text-zinc-900">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setIsDragOver(true);
        }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`cursor-pointer rounded-xl border border-dashed p-8 text-center transition-all duration-200 ${
          isDragOver
            ? "border-(--accent) bg-(--accent)/10"
            : "border-zinc-200 bg-white hover:border-zinc-300"
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          title="Upload image"
          aria-label="Upload image"
          className="hidden"
          onChange={(event) => {
            const selectedFile = event.target.files?.[0];
            if (selectedFile) {
              void loadIncomingFile(selectedFile);
            }
          }}
        />

        <Upload className="mx-auto mb-3 h-7 w-7 text-zinc-500" />
        <p className="text-sm text-zinc-700">
          Drag and drop, click to browse, or press Ctrl+V to paste an image
        </p>
      </div>

      <div className="grid gap-4 rounded-xl border border-zinc-200 bg-white p-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="ratio">Aspect Ratio</Label>
          <select
            id="ratio"
            title="Select aspect ratio"
            aria-label="Select aspect ratio"
            value={aspectRatio}
            onChange={(event) => setAspectRatio(event.target.value as AspectRatio)}
            className="h-10 w-full rounded-md border border-zinc-300 bg-white px-3 text-sm text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent)"
          >
            <option value="4:5">4:5</option>
            <option value="3:4">3:4</option>
            <option value="1:1">1:1</option>
            <option value="5:4">5:4</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="perfs">Perforation Size: {perfSize}px</Label>
          <input
            id="perfs"
            type="range"
            title="Adjust perforation size"
            aria-label="Adjust perforation size"
            min={6}
            max={20}
            step={1}
            value={perfSize}
            onChange={(event) => setPerfSize(Number(event.target.value))}
            className="h-10 w-full"
          />
        </div>
      </div>

      <div className="overflow-auto rounded-xl border border-zinc-200 bg-white p-4 shadow-[0_10px_25px_rgba(15,23,42,0.04)]">
        <canvas ref={canvasRef} className="mx-auto max-w-full rounded-sm shadow-[0_16px_32px_rgba(0,0,0,0.45)]" />
      </div>

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => setModalOpen(true)} disabled={!hasImage || isSaving}>
          {isSaving ? "Saving..." : "Save to Profile"}
        </Button>
        <Button variant="secondary" onClick={downloadPng} disabled={!hasImage}>
          Download PNG
        </Button>
        <Button variant="ghost" onClick={clearAll} disabled={!hasImage}>
          <XCircle className="mr-2 h-4 w-4" />
          Clear
        </Button>
      </div>

      <SaveStampModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        defaultIsPublic={isPublic}
        isSaving={isSaving}
        onConfirm={handleConfirmSave}
      />
    </div>
  );
}
