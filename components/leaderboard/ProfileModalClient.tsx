"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  DoorOpen,
  ExternalLink,
  Image as ImageIcon,
  MessageSquare,
  RefreshCw,
  Trophy,
  Users,
} from "lucide-react";
import {
  getUserProfileAction,
  type UserProfileDetail,
} from "@/app/actions/leaderboard";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

function ProfileModalSkeleton() {
  return (
    <div className="space-y-5 animate-pulse">
      <div className="flex items-center gap-4">
        <div className="h-16 w-16 rounded-full bg-black/10 dark:bg-white/10 shrink-0" />
        <div className="space-y-2 flex-1">
          <div className="h-5 w-40 rounded-md bg-black/10 dark:bg-white/10" />
          <div className="h-4 w-28 rounded-md bg-black/10 dark:bg-white/10" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-3 space-y-2"
          >
            <div className="h-3 w-14 rounded-md bg-black/10 dark:bg-white/10" />
            <div className="h-6 w-10 rounded-md bg-black/10 dark:bg-white/10" />
          </div>
        ))}
      </div>

      <div className="space-y-2">
        <div className="h-4 w-32 rounded-md bg-black/10 dark:bg-white/10" />
        {Array.from({ length: 2 }).map((_, i) => (
          <div
            key={i}
            className="h-12 rounded-xl border border-black/10 dark:bg-white/5 bg-black/5 dark:border-white/10"
          />
        ))}
      </div>
    </div>
  );
}

export default function ProfileModalClient({ userId }: { userId: string }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [profile, setProfile] = useState<UserProfileDetail | null>(null);

  const fetchProfile = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await getUserProfileAction(userId);
      if (res.error) {
        setErrorMessage(res.message);
      } else {
        setProfile(res.profile);
      }
    } catch {
      setErrorMessage("Failed to load user profile.");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      router.back();
    }
  };

  const initials = (profile?.name ?? "U")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="w-[calc(100%-2rem)] sm:max-w-[500px] p-6 gap-5 rounded-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Trophy className="w-5 h-5 text-primary-color" />
            Member Profile
          </DialogTitle>
          <DialogDescription>
            Activity summary and public rooms joined
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <ProfileModalSkeleton />
        ) : errorMessage || !profile ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto w-11 h-11 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
              <AlertCircle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="font-medium">Could not load profile</p>
              <p className="text-sm text-muted-foreground">
                {errorMessage ?? "User profile not found."}
              </p>
            </div>
            <div className="flex justify-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={fetchProfile}
                className="gap-1.5"
              >
                <RefreshCw className="w-4 h-4" />
                Retry
              </Button>
              <Button size="sm" onClick={() => handleOpenChange(false)}>
                Close
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Header Summary */}
            <div className="flex items-center gap-4">
              {profile.image_url ? (
                <img
                  src={profile.image_url}
                  alt={profile.name}
                  className="w-16 h-16 rounded-full object-cover border border-border shrink-0"
                />
              ) : (
                <div className="w-16 h-16 rounded-full bg-primary/10 text-primary border border-border flex items-center justify-center font-bold text-lg shrink-0">
                  {initials || "U"}
                </div>
              )}

              <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="text-lg font-bold truncate">{profile.name}</h3>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center rounded-full border border-border bg-secondary px-2.5 py-0.5 text-xs font-semibold">
                    Rank #{profile.rank}
                  </span>
                  <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 text-primary px-2.5 py-0.5 text-xs font-semibold">
                    {profile.score} pts
                  </span>
                </div>
              </div>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-xl border border-border bg-card p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <DoorOpen className="w-3.5 h-3.5" />
                  Rooms
                </div>
                <p className="text-xl font-bold">{profile.roomsCount}</p>
              </div>

              <div className="rounded-xl border border-border bg-card p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Messages
                </div>
                <p className="text-xl font-bold">{profile.messagesCount}</p>
              </div>

              <div className="rounded-xl border border-border bg-card p-3 space-y-1">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <ImageIcon className="w-3.5 h-3.5" />
                  Media
                </div>
                <p className="text-xl font-bold">{profile.mediaCount}</p>
              </div>
            </div>

            {/* Joined Public Rooms */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">Joined Public Rooms</h4>
                <span className="text-xs text-muted-foreground">
                  {profile.joinedPublicRooms.length} public
                </span>
              </div>

              {profile.joinedPublicRooms.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                  No public rooms joined yet.
                </div>
              ) : (
                <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                  {profile.joinedPublicRooms.slice(0, 4).map((room) => (
                    <Link
                      key={room.id}
                      href={`/rooms/${room.id}`}
                      className="flex items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2.5 hover:border-primary/40 transition-colors"
                    >
                      <span className="font-medium text-sm truncate">
                        {room.name}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground shrink-0 ml-2">
                        <Users className="w-3.5 h-3.5" />
                        {room.memberCount}
                      </span>
                    </Link>
                  ))}
                  {profile.joinedPublicRooms.length > 4 && (
                    <p className="text-xs text-muted-foreground text-center pt-1">
                      +{profile.joinedPublicRooms.length - 4} more rooms on full profile
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Footer Action */}
            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleOpenChange(false)}
              >
                Close
              </Button>
              <Button
                size="sm"
                className="gap-1.5"
                onClick={() => {
                  window.location.assign(`/leaderboard/${userId}`);
                }}
              >
                View Full Profile
                <ExternalLink className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
