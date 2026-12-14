"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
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
import { RoomJoinLinkButton } from "./RoomJoinLinkButton";
import { UserAvatar } from "./UserAvatar";

function ProfileModalSkeleton() {
  return (
    <div className="space-y-4 sm:space-y-5 animate-pulse">
      <div className="flex items-center gap-3 sm:gap-4">
        <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-black/10 dark:bg-white/10 shrink-0" />
        <div className="space-y-2 flex-1 min-w-0">
          <div className="h-5 w-36 rounded-md bg-black/10 dark:bg-white/10" />
          <div className="h-4 w-28 rounded-md bg-black/10 dark:bg-white/10" />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-2.5 sm:p-3 space-y-2"
          >
            <div className="h-3 w-12 rounded-md bg-black/10 dark:bg-white/10" />
            <div className="h-6 w-9 rounded-md bg-black/10 dark:bg-white/10" />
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
  const pathname = usePathname();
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

  // Close the modal automatically if navigation moves away from /profile/[id]
  useEffect(() => {
    if (pathname && pathname !== `/profile/${userId}`) {
      setIsOpen(false);
    }
  }, [pathname, userId]);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      router.back();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="w-[calc(100%-1rem)] max-w-[calc(100%-1rem)] sm:max-w-[500px] p-4 sm:p-6 gap-4 sm:gap-5 rounded-xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader className="text-left pr-6">
          <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-primary-color shrink-0" />
            Member Profile
          </DialogTitle>
          <DialogDescription className="text-xs sm:text-sm">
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
          <div className="space-y-4 sm:space-y-5 min-w-0">
            {/* Header Summary */}
            <div className="flex items-center gap-3 sm:gap-4 min-w-0">
              <UserAvatar
                name={profile.name}
                imageUrl={profile.image_url}
                rank={profile.rank}
                className="w-14 h-14 sm:w-16 sm:h-16"
              />

              <div className="min-w-0 flex-1 space-y-1.5">
                <h3 className="text-base sm:text-lg font-bold truncate">
                  {profile.name}
                </h3>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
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
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="rounded-xl border border-border bg-card p-2.5 sm:p-3 space-y-1 min-w-0">
                <div className="flex items-center gap-1 text-[11px] sm:text-xs text-muted-foreground truncate">
                  <DoorOpen className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Rooms</span>
                </div>
                <p className="text-lg sm:text-xl font-bold">
                  {profile.roomsCount}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-2.5 sm:p-3 space-y-1 min-w-0">
                <div className="flex items-center gap-1 text-[11px] sm:text-xs text-muted-foreground truncate">
                  <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Msgs</span>
                </div>
                <p className="text-lg sm:text-xl font-bold">
                  {profile.messagesCount}
                </p>
              </div>

              <div className="rounded-xl border border-border bg-card p-2.5 sm:p-3 space-y-1 min-w-0">
                <div className="flex items-center gap-1 text-[11px] sm:text-xs text-muted-foreground truncate">
                  <ImageIcon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Media</span>
                </div>
                <p className="text-lg sm:text-xl font-bold">
                  {profile.mediaCount}
                </p>
              </div>
            </div>

            {/* Joined Public Rooms */}
            <div className="space-y-2.5 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-semibold truncate">
                  Joined Public Rooms
                </h4>
                <span className="text-xs text-muted-foreground shrink-0">
                  {profile.joinedPublicRooms.length} public
                </span>
              </div>

              {profile.joinedPublicRooms.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                  No public rooms joined yet.
                </div>
              ) : (
                <div
                  style={{ scrollbarWidth: "thin" }}
                  className="space-y-2 max-h-[180px] overflow-y-auto pr-1"
                >
                  {profile.joinedPublicRooms.slice(0, 4).map((room) => (
                    <div
                      key={room.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-xs sm:text-sm truncate">
                          {room.name}
                        </p>
                        <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                          <Users className="w-3 h-3" />
                          {room.memberCount}
                        </span>
                      </div>
                      <RoomJoinLinkButton
                        roomId={room.id}
                        isViewerMember={room.isViewerMember}
                        onBeforeNavigate={() => setIsOpen(false)}
                        size="sm"
                        className="h-7 px-2.5 text-xs shrink-0"
                      />
                    </div>
                  ))}
                  {profile.joinedPublicRooms.length > 4 && (
                    <p className="text-xs text-muted-foreground text-center pt-1">
                      +{profile.joinedPublicRooms.length - 4} more rooms on full
                      profile
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Footer Action */}
            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleOpenChange(false)}
                className="w-full sm:w-auto"
              >
                Close
              </Button>
              <Button
                size="sm"
                className="gap-1.5 w-full sm:w-auto"
                onClick={() => {
                  window.location.assign(`/profile/${userId}`);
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
