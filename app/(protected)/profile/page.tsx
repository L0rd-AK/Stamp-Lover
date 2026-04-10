"use client";

import axios from "axios";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { toast } from "sonner";

import { Avatar } from "@/components/shared/Avatar";
import { StampGrid } from "@/components/stamp/StampGrid";
import { useStamps } from "@/hooks/useStamps";
import type { ApiResponse, StampType } from "@/types/index";

export default function ProfilePage() {
  const { data: session } = useSession();
  const { stamps, loading, error, setStamps } = useStamps({ mine: true });

  const handleVisibilityToggle = async (stamp: StampType) => {
    const nextVisibility = !stamp.isPublic;

    setStamps((current) =>
      current.map((entry) =>
        entry._id === stamp._id ? { ...entry, isPublic: nextVisibility } : entry,
      ),
    );

    try {
      const response = await axios.patch<ApiResponse<StampType>>(`/api/stamps/${stamp._id}`, {
        isPublic: nextVisibility,
      });

      if (!response.data.success || !response.data.data) {
        throw new Error(response.data.error ?? "Unable to update visibility");
      }

      setStamps((current) =>
        current.map((entry) => (entry._id === stamp._id ? response.data.data! : entry)),
      );
    } catch (caughtError) {
      setStamps((current) =>
        current.map((entry) =>
          entry._id === stamp._id ? { ...entry, isPublic: stamp.isPublic } : entry,
        ),
      );
      toast.error(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to update stamp visibility",
      );
    }
  };

  const handleDelete = async (stamp: StampType) => {
    const shouldDelete = window.confirm("Delete this stamp permanently?");
    if (!shouldDelete) {
      return;
    }

    const previousStamps = stamps;
    setStamps((current) => current.filter((entry) => entry._id !== stamp._id));

    try {
      const response = await axios.delete<ApiResponse<{ deleted: boolean }>>(
        `/api/stamps/${stamp._id}`,
      );

      if (!response.data.success) {
        throw new Error(response.data.error ?? "Unable to delete stamp");
      }

      toast.success("Stamp deleted");
    } catch (caughtError) {
      setStamps(previousStamps);
      toast.error(caughtError instanceof Error ? caughtError.message : "Delete failed");
    }
  };

  return (
    <section className="space-y-5 text-zinc-900">
      <header className="flex items-center gap-3">
        <Avatar
          src={session?.user?.image}
          alt={session?.user?.name ?? "User"}
          size={56}
          mode="letter"
        />
        <div className="space-y-1">
          <h1 className="font-mono text-2xl text-zinc-900">My Profile</h1>
          <p className="text-sm text-zinc-600">Manage your stamp collection and visibility.</p>
        </div>
      </header>

      {loading && stamps.length === 0 ? (
        <p className="text-sm text-zinc-600">Loading your stamps...</p>
      ) : null}

      {error ? <p className="text-sm text-red-300">{error}</p> : null}

      {!loading && stamps.length === 0 ? (
        <div className="rounded-xl border border-zinc-200 bg-white p-6 text-center shadow-[0_10px_24px_rgba(15,23,42,0.05)]">
          <p className="text-zinc-700">You haven&apos;t created any stamps yet.</p>
          <Link href="/create" className="mt-2 inline-block text-(--accent) hover:underline">
            Create one now
          </Link>
        </div>
      ) : null}

      {stamps.length > 0 ? (
        <StampGrid
          stamps={stamps}
          showControls
          isAuthenticated={Boolean(session?.user)}
          currentUserId={session?.user?.id}
          onVisibilityToggle={handleVisibilityToggle}
          onDelete={handleDelete}
        />
      ) : null}
    </section>
  );
}
