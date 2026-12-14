import { useCallback, useEffect, useState } from "react";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { useCurrentUser } from "./index";
import { fetchNotifications } from "@/app/actions/notifications";

export type NotificationType = {
  id: string;
  created_at: string;
  type: string;
  sender_id: string;
  receiver_id: string;
  message: string;
  is_read: boolean;
  link: string | null;
  metadata: {
    roomId?: string;
    roomName?: string;
    isPublic?: boolean;
    memberCount?: number;
  } | null;
  sender?: {
    id: string;
    name: string;
    image_url: string | null;
    email: string;
  };
};

export const useNotifications = () => {
  const { user } = useCurrentUser();
  const [notifications, setNotifications] = useState<NotificationType[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadNotifications = useCallback(async () => {
    if (!user) {
      setNotifications([]);
      setUnreadCount(0);
      setIsLoading(false);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      const { data, error: fetchError, message } = await fetchNotifications();
      if (fetchError || !data) {
        setError(message || "Failed to fetch notifications");
      } else {
        const list = data as NotificationType[];
        setNotifications(list);
        setUnreadCount(list.filter((n) => !n.is_read).length);
      }
    } catch {
      setError("Failed to fetch notifications");
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    if (!user) return;

    const supabase = createBrowserSupabaseClient;

    const channel = supabase
      .channel(`notifications-${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "notifications",
          filter: `receiver_id=eq.${user.id}`,
        },
        async (payload) => {
          if (payload.eventType === "INSERT") {
            const newNotif = payload.new as NotificationType;

            const { data: senderData } = await supabase
              .from("user_profiles")
              .select("id, name, image_url, email")
              .eq("id", newNotif.sender_id)
              .maybeSingle();

            if (senderData) {
              newNotif.sender = senderData;
            }

            setNotifications((prev) => {
              if (prev.some((n) => n.id === newNotif.id)) return prev;
              const next = [newNotif, ...prev];
              setUnreadCount(next.filter((n) => !n.is_read).length);
              return next;
            });
          } else if (payload.eventType === "UPDATE") {
            const updatedNotif = payload.new as NotificationType;
            setNotifications((prev) => {
              const next = prev.map((n) =>
                n.id === updatedNotif.id ? { ...n, ...updatedNotif } : n,
              );
              setUnreadCount(next.filter((n) => !n.is_read).length);
              return next;
            });
          } else if (payload.eventType === "DELETE") {
            setNotifications((prev) => {
              const next = prev.filter((n) => n.id !== payload.old.id);
              setUnreadCount(next.filter((n) => !n.is_read).length);
              return next;
            });
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  const markAsRead = (id: string) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, is_read: true } : n));
      setUnreadCount(next.filter((n) => !n.is_read).length);
      return next;
    });
  };

  const markAllAsReadLocal = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    setUnreadCount(0);
  };

  const clearReadLocal = () => {
    setNotifications((prev) => {
      const next = prev.filter((n) => !n.is_read);
      setUnreadCount(next.length);
      return next;
    });
  };

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    refetch: loadNotifications,
    markAsRead,
    markAllAsReadLocal,
    clearReadLocal,
  };
};
