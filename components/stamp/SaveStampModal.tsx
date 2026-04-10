"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type SaveStampModalProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultIsPublic: boolean;
  isSaving?: boolean;
  onConfirm: (isPublic: boolean) => Promise<void>;
};

export function SaveStampModal({
  open,
  onOpenChange,
  defaultIsPublic,
  isSaving = false,
  onConfirm,
}: SaveStampModalProps) {
  const [isPublic, setIsPublic] = useState(defaultIsPublic);

  const handleOpenChange = (nextOpen: boolean) => {
    if (nextOpen) {
      setIsPublic(defaultIsPublic);
    }

    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Save Stamp</DialogTitle>
          <DialogDescription>
            Choose whether this stamp is public in the community library.
          </DialogDescription>
        </DialogHeader>

        <label className="mt-3 flex items-center gap-3 text-sm text-zinc-700">
          <input
            type="checkbox"
            checked={isPublic}
            onChange={(event) => setIsPublic(event.target.checked)}
            className="h-4 w-4 rounded border-zinc-300 bg-white accent-(--accent)"
          />
          Make this stamp public
        </label>

        <DialogFooter>
          <Button variant="secondary" onClick={() => onOpenChange(false)} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={() => void onConfirm(isPublic)} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save Stamp"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
