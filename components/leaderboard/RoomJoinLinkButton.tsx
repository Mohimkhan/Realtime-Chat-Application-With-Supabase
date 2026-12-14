"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { Loader2 } from "lucide-react";
import { joinRoomAction } from "@/app/actions/rooms";
import { Button } from "@/components/ui/button";

export function RoomJoinLinkButton({
  roomId,
  isViewerMember,
  onBeforeNavigate,
  variant = "outline",
  size = "sm",
  className,
}: {
  roomId: string;
  isViewerMember: boolean;
  onBeforeNavigate?: () => void;
  variant?: "default" | "outline" | "secondary" | "ghost";
  size?: "default" | "sm" | "lg" | "icon";
  className?: string;
}) {
  const router = useRouter();
  const [isJoining, setIsJoining] = useState(false);

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (isViewerMember) {
      onBeforeNavigate?.();
      router.push(`/rooms/${roomId}`);
      return;
    }

    setIsJoining(true);
    try {
      const res = await joinRoomAction(roomId);
      if (res.error) {
        if (res.message.toLowerCase().includes("logged in")) {
          toast.info("Please login to join and view this room");
          onBeforeNavigate?.();
          router.push("/login");
          return;
        }
        toast.error(res.message);
        return;
      }

      toast.success("Joined room");
      onBeforeNavigate?.();
      router.push(`/rooms/${roomId}`);
    } catch {
      toast.error("Failed to open room");
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      disabled={isJoining}
      onClick={handleClick}
      className={className}
    >
      {isJoining ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : isViewerMember ? (
        "Enter Room"
      ) : (
        "Join & Enter"
      )}
    </Button>
  );
}
