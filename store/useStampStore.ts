import { create } from "zustand";

import type { AspectRatio } from "@/types/index";

type StampCreatorState = {
  sourceImageFile: File | null;
  aspectRatio: AspectRatio;
  perfSize: number;
  isPublic: boolean;
  setSourceImageFile: (file: File | null) => void;
  setAspectRatio: (ratio: AspectRatio) => void;
  setPerfSize: (size: number) => void;
  setIsPublic: (value: boolean) => void;
  resetCreator: () => void;
};

export const useStampStore = create<StampCreatorState>((set) => ({
  sourceImageFile: null,
  aspectRatio: "4:5",
  perfSize: 11,
  isPublic: true,
  setSourceImageFile: (file) => set({ sourceImageFile: file }),
  setAspectRatio: (ratio) => set({ aspectRatio: ratio }),
  setPerfSize: (size) => set({ perfSize: size }),
  setIsPublic: (value) => set({ isPublic: value }),
  resetCreator: () =>
    set({
      sourceImageFile: null,
      aspectRatio: "4:5",
      perfSize: 11,
      isPublic: true,
    }),
}));
