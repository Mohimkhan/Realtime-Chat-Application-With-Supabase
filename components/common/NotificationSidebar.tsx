"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import {
  AlertCircle,
  Bell,
  CheckCheck,
  Info,
  MailOpen,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  clearReadNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from "@/app/actions/notifications";
import { joinRoomAction } from "@/app/actions/rooms";
import { UserAvatar } from "@/components/leaderboard/UserAvatar";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { LoadingSwap } from "@/components/ui/loading-swap";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { NotificationType, useNotifications } from "@/hooks/useNotifications";

function NotificationListSkeleton() {
  return (
    <div className="space-y-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="rounded-xl border border-black/10 dark:border-white/10 bg-black/5 dark:bg-white/5 p-4 animate-pulse flex items-start gap-3"
        >
          <div className="h-10 w-10 rounded-full bg-black/10 dark:bg-white/10 shrink-0" />
          <div className="space-y-2 flex-1">
            <div className="h-4 w-1/2 rounded-md bg-black/10 dark:bg-white/10" />
            <div className="h-3 w-4/5 rounded-md bg-black/10 dark:bg-white/10" />
            <div className="h-3 w-1/3 rounded-md bg-black/10 dark:bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}

export const NotificationSidebar = () => {
  const {
    notifications,
    unreadCount,
    isLoading,
    error,
    refetch,
    markAsRead,
    markAllAsReadLocal,
    clearReadLocal,
  } = useNotifications();
  const [selectedInvite, setSelectedInvite] =
    useState<NotificationType | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const router = useRouter();

  const sortedNotifications = [...notifications].sort((a, b) => {
    if (a.is_read === b.is_read) {
      return (
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
    }
    return a.is_read ? 1 : -1;
  });

  const handleNotificationClick = async (notif: NotificationType) => {
    if (!notif.is_read) {
      markAsRead(notif.id);
      const res = await markNotificationAsRead(notif.id);
      if (res.error) {
        toast.error(res.message);
      }
    }

    if (notif.type === "invite") {
      setSelectedInvite(notif);
      setIsSidebarOpen(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!selectedInvite?.metadata?.roomId) return;
    setIsJoining(true);
    const result = await joinRoomAction(selectedInvite.metadata.roomId);
    setIsJoining(false);

    if (result.error) {
      toast.error(result.message);
    } else {
      toast.success("Joined room successfully!");
      const roomId = selectedInvite.metadata.roomId;
      setSelectedInvite(null);
      router.push(`/rooms/${roomId}`);
    }
  };

  const handleMarkAllRead = async () => {
    setIsMarkingAll(true);
    markAllAsReadLocal();
    const result = await markAllNotificationsAsRead();
    setIsMarkingAll(false);
    if (result.error) {
      toast.error(result.message);
      refetch();
    } else {
      toast.success("All notifications marked as read");
    }
  };

  const handleClearRead = async () => {
    setIsClearing(true);
    clearReadLocal();
    const result = await clearReadNotifications();
    setIsClearing(false);
    if (result.error) {
      toast.error(result.message);
      refetch();
    } else {
      toast.success("Read notifications cleared!");
    }
  };

  const hasReadNotifications = sortedNotifications.some((n) => n.is_read);

  return (
    <>
      <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
        <SheetTrigger asChild>
          <button
            type="button"
            aria-label="Open notifications"
            className="relative flex items-center justify-center text-xl dark:text-[#e6eef7] text-[#1e293b] hover:scale-125 transition-transform"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 px-1 items-center justify-center rounded-full bg-red-500 text-[10px] font-semibold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
        </SheetTrigger>

        <SheetContent className="w-full sm:max-w-md bg-background text-foreground border-l border-border p-4 sm:p-6 flex flex-col gap-4">
          <SheetHeader className="text-left space-y-1.5 pr-6 shrink-0">
            <div className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-primary-color shrink-0" />
              <SheetTitle className="text-lg font-bold">
                Notifications
              </SheetTitle>
              {unreadCount > 0 && (
                <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 text-primary px-2 py-0.5 text-xs font-semibold">
                  {unreadCount} new
                </span>
              )}
            </div>
            <SheetDescription className="text-xs">
              Room invitations and activity updates
            </SheetDescription>
          </SheetHeader>

          {/* Action Bar */}
          {(unreadCount > 0 || hasReadNotifications) && !isLoading && !error && (
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-border shrink-0">
              {unreadCount > 0 ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isMarkingAll}
                  onClick={handleMarkAllRead}
                  className="h-8 gap-1.5 text-xs"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </Button>
              ) : (
                <span />
              )}

              {hasReadNotifications && (
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive hover:bg-destructive/10 h-8 gap-1.5 text-xs"
                      disabled={isClearing}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      {isClearing ? "Clearing..." : "Clear Read"}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent className="w-[calc(100%-1.5rem)] max-w-md rounded-xl">
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Clear read notifications?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete all your read
                        notifications.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleClearRead}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Yes, clear them
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              )}
            </div>
          )}

          {/* Notification List */}
          <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 min-h-0">
            {isLoading ? (
              <NotificationListSkeleton />
            ) : error ? (
              <div className="rounded-xl border border-destructive/40 bg-card p-6 text-center space-y-3">
                <div className="mx-auto w-10 h-10 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-semibold">
                    Failed to load notifications
                  </p>
                  <p className="text-xs text-muted-foreground">{error}</p>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={refetch}
                  className="gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry
                </Button>
              </div>
            ) : notifications.length === 0 ? (
              <Empty className="border border-dashed border-border py-10">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Bell className="size-6" />
                  </EmptyMedia>
                  <EmptyTitle className="text-base">
                    No Notifications Yet
                  </EmptyTitle>
                  <EmptyDescription className="text-xs">
                    When someone invites you to a chat room, it will appear
                    here.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            ) : (
              sortedNotifications.map((notif) => (
                <button
                  key={notif.id}
                  type="button"
                  onClick={() => handleNotificationClick(notif)}
                  className={`w-full text-left flex items-start gap-3 rounded-xl border p-3.5 transition-all ${
                    notif.is_read
                      ? "border-border bg-card/60 opacity-75 hover:opacity-100 hover:border-border"
                      : "border-primary/40 bg-card hover:border-primary/70 shadow-sm"
                  }`}
                >
                  <div className="shrink-0 pt-0.5">
                    {notif.type === "invite" && notif.sender ? (
                      <UserAvatar
                        name={notif.sender.name || "User"}
                        imageUrl={notif.sender.image_url}
                        className="w-10 h-10"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary border border-border">
                        <Info className="h-5 w-5" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold leading-none truncate">
                        {notif.type === "invite"
                          ? "Room Invitation"
                          : "System Notification"}
                      </p>
                      {!notif.is_read && (
                        <span
                          aria-label="Unread"
                          className="h-2 w-2 rounded-full bg-primary-color shrink-0"
                        />
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {notif.message}
                    </p>
                    <p className="text-[11px] text-muted-foreground/80">
                      {new Date(notif.created_at).toLocaleString()}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </SheetContent>
      </Sheet>

      {/* Invite Detail Dialog */}
      <Dialog
        open={!!selectedInvite}
        onOpenChange={(open) => !open && setSelectedInvite(null)}
      >
        <DialogContent className="w-[calc(100%-1.5rem)] max-w-[calc(100%-1.5rem)] sm:max-w-md p-4 sm:p-6 gap-4 rounded-xl">
          <DialogHeader className="text-left pr-6">
            <DialogTitle className="flex items-center gap-2 text-base sm:text-lg">
              <MailOpen className="h-5 w-5 text-primary-color shrink-0" />
              Room Invitation
            </DialogTitle>
            <DialogDescription className="text-xs sm:text-sm">
              You have been invited to join a chat room.
            </DialogDescription>
          </DialogHeader>

          {selectedInvite && selectedInvite.metadata && (
            <div className="flex flex-col items-center gap-4 py-2">
              {selectedInvite.sender && (
                <div className="flex flex-col items-center gap-2">
                  <UserAvatar
                    name={selectedInvite.sender.name || "User"}
                    imageUrl={selectedInvite.sender.image_url}
                    className="w-16 h-16"
                  />
                  <p className="text-sm text-center">
                    <span className="font-semibold">
                      {selectedInvite.sender.name}
                    </span>{" "}
                    <span className="text-muted-foreground">invited you</span>
                  </p>
                </div>
              )}

              <div className="w-full rounded-xl border border-border bg-card p-4">
                <div className="grid grid-cols-2 gap-2.5 text-sm">
                  <div className="text-muted-foreground">Room Name</div>
                  <div
                    className="font-medium text-right truncate"
                    title={selectedInvite.metadata.roomName}
                  >
                    {selectedInvite.metadata.roomName || "Unknown"}
                  </div>
                  <div className="text-muted-foreground">Type</div>
                  <div className="font-medium text-right">
                    {selectedInvite.metadata.isPublic ? "Public" : "Private"}
                  </div>
                  <div className="text-muted-foreground">Members</div>
                  <div className="font-medium text-right">
                    {selectedInvite.metadata.memberCount ?? 0}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedInvite(null)}
              className="w-full sm:w-auto"
            >
              Decline / Later
            </Button>
            <Button
              size="sm"
              onClick={handleJoinRoom}
              disabled={isJoining}
              className="w-full sm:w-auto"
            >
              <LoadingSwap isLoading={isJoining}>Accept &amp; Join</LoadingSwap>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};
