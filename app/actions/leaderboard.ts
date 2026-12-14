"use server";

import { createServerSupabaseAdminClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/utils/user";

export type LeaderboardUser = {
  id: string;
  name: string;
  image_url: string | null;
  roomsCount: number;
  messagesCount: number;
  mediaCount: number;
  score: number;
  rank: number;
};

export type LeaderboardResponse =
  | {
      error: false;
      users: LeaderboardUser[];
      totalCount: number;
      page: number;
      pageSize: number;
      totalPages: number;
    }
  | {
      error: true;
      message: string;
    };

export type JoinedPublicRoom = {
  id: string;
  name: string;
  memberCount: number;
  isViewerMember: boolean;
};

export type UserProfileDetail = {
  id: string;
  name: string;
  image_url: string | null;
  rank: number;
  score: number;
  roomsCount: number;
  publicRoomsCount: number;
  messagesCount: number;
  mediaCount: number;
  textMessagesCount: number;
  imageMessagesCount: number;
  audioMessagesCount: number;
  lastActiveAt: string | null;
  joinedPublicRooms: JoinedPublicRoom[];
  isOwner: boolean;
};

export type UserProfileResponse =
  | {
      error: false;
      profile: UserProfileDetail;
    }
  | {
      error: true;
      message: string;
      notFound?: boolean;
    };

function computeScore(roomsCount: number, messagesCount: number, mediaCount: number) {
  return roomsCount * 10 + messagesCount + mediaCount * 2;
}

async function computeAllRankedUsers(): Promise<
  { error: false; users: LeaderboardUser[] } | { error: true; message: string }
> {
  try {
    const supabase = await createServerSupabaseAdminClient();

    const [profilesRes, membersRes, messagesRes] = await Promise.all([
      supabase.from("user_profiles").select("id, name, image_url"),
      supabase.from("chat_room_member").select("member_id, chat_room_id"),
      supabase.from("messages").select("author_id, image_url, audio_url"),
    ]);

    if (profilesRes.error || membersRes.error || messagesRes.error) {
      return {
        error: true,
        message: "Failed to load leaderboard data from the database.",
      };
    }

    const profiles = profilesRes.data ?? [];
    const members = membersRes.data ?? [];
    const messages = messagesRes.data ?? [];

    const roomsByUser = new Map<string, Set<string>>();
    for (const m of members) {
      if (!m.member_id || !m.chat_room_id) continue;
      let set = roomsByUser.get(m.member_id);
      if (!set) {
        set = new Set<string>();
        roomsByUser.set(m.member_id, set);
      }
      set.add(m.chat_room_id);
    }

    const msgStatsByUser = new Map<string, { total: number; media: number }>();
    for (const msg of messages) {
      if (!msg.author_id) continue;
      const current = msgStatsByUser.get(msg.author_id) ?? { total: 0, media: 0 };
      current.total += 1;
      if (msg.image_url || msg.audio_url) {
        current.media += 1;
      }
      msgStatsByUser.set(msg.author_id, current);
    }

    const unsorted: Omit<LeaderboardUser, "rank">[] = profiles.map((p) => {
      const roomsCount = roomsByUser.get(p.id)?.size ?? 0;
      const msgStats = msgStatsByUser.get(p.id) ?? { total: 0, media: 0 };
      const score = computeScore(roomsCount, msgStats.total, msgStats.media);

      return {
        id: p.id,
        name: p.name || "Anonymous User",
        image_url: p.image_url ?? null,
        roomsCount,
        messagesCount: msgStats.total,
        mediaCount: msgStats.media,
        score,
      };
    });

    unsorted.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (b.messagesCount !== a.messagesCount) return b.messagesCount - a.messagesCount;
      if (b.roomsCount !== a.roomsCount) return b.roomsCount - a.roomsCount;
      return a.name.localeCompare(b.name);
    });

    const ranked: LeaderboardUser[] = unsorted.map((u, idx) => ({
      ...u,
      rank: idx + 1,
    }));

    return { error: false, users: ranked };
  } catch {
    return {
      error: true,
      message: "An unexpected error occurred while loading the leaderboard.",
    };
  }
}

export async function getUserRankAction(
  userId: string,
): Promise<number | null> {
  if (!userId) return null;
  const result = await computeAllRankedUsers();
  if (result.error) return null;
  const found = result.users.find((u) => u.id === userId);
  return found ? found.rank : null;
}

export async function getLeaderboardAction(
  page = 1,
  pageSize = 10,
): Promise<LeaderboardResponse> {
  const safePageSize = Math.max(1, Math.min(50, Math.floor(pageSize)));
  const result = await computeAllRankedUsers();

  if (result.error) {
    return result;
  }

  const totalCount = result.users.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / safePageSize));
  const safePage = Math.max(1, Math.min(totalPages, Math.floor(page)));
  const start = (safePage - 1) * safePageSize;
  const users = result.users.slice(start, start + safePageSize);

  return {
    error: false,
    users,
    totalCount,
    page: safePage,
    pageSize: safePageSize,
    totalPages,
  };
}

export async function getUserProfileAction(
  userId: string,
): Promise<UserProfileResponse> {
  try {
    const [supabase, viewer] = await Promise.all([
      createServerSupabaseAdminClient(),
      getCurrentUser(),
    ]);

    const [rankedResult, userMessagesRes, userRoomsRes] = await Promise.all([
      computeAllRankedUsers(),
      supabase
        .from("messages")
        .select("text, image_url, audio_url, created_at")
        .eq("author_id", userId)
        .order("created_at", { ascending: false }),
      supabase
        .from("chat_room_member")
        .select("chat_room_id, chat_rooms!inner(id, name, is_public)")
        .eq("member_id", userId),
    ]);

    if (rankedResult.error) {
      return { error: true, message: rankedResult.message };
    }

    const rankedUser = rankedResult.users.find((u) => u.id === userId);
    if (!rankedUser) {
      return { error: true, message: "User profile not found.", notFound: true };
    }

    if (userMessagesRes.error || userRoomsRes.error) {
      return {
        error: true,
        message: "Failed to load user activity details.",
      };
    }

    const userMessages = userMessagesRes.data ?? [];
    let textMessagesCount = 0;
    let imageMessagesCount = 0;
    let audioMessagesCount = 0;

    for (const msg of userMessages) {
      if (msg.image_url) imageMessagesCount += 1;
      if (msg.audio_url) audioMessagesCount += 1;
      if (msg.text && !msg.image_url && !msg.audio_url) textMessagesCount += 1;
    }

    const lastActiveAt = userMessages[0]?.created_at ?? null;

    const publicRoomsRaw = (userRoomsRes.data ?? [])
      .map((row) => {
        const room = Array.isArray(row.chat_rooms)
          ? row.chat_rooms[0]
          : row.chat_rooms;
        return room as { id: string; name: string; is_public: boolean } | null;
      })
      .filter((r): r is { id: string; name: string; is_public: boolean } =>
        Boolean(r && r.is_public),
      );

    // Deduplicate public rooms and fetch member counts
    const uniquePublicRoomsMap = new Map<string, { id: string; name: string }>();
    for (const r of publicRoomsRaw) {
      uniquePublicRoomsMap.set(r.id, { id: r.id, name: r.name });
    }
    const publicRoomIds = Array.from(uniquePublicRoomsMap.keys());

    let joinedPublicRooms: JoinedPublicRoom[] = [];
    if (publicRoomIds.length > 0) {
      const [{ data: roomCountsData }, viewerMembersRes] = await Promise.all([
        supabase
          .from("chat_rooms")
          .select("id, name, chat_room_member(count)")
          .in("id", publicRoomIds)
          .order("name", { ascending: true }),
        viewer
          ? supabase
              .from("chat_room_member")
              .select("chat_room_id")
              .eq("member_id", viewer.id)
              .in("chat_room_id", publicRoomIds)
          : Promise.resolve({ data: [] as { chat_room_id: string }[] }),
      ]);

      const viewerRoomSet = new Set(
        (viewerMembersRes.data ?? []).map((m) => m.chat_room_id),
      );

      joinedPublicRooms = (roomCountsData ?? []).map((room) => ({
        id: room.id,
        name: room.name,
        memberCount:
          (room.chat_room_member?.[0] as { count: number } | undefined)?.count ??
          0,
        isViewerMember: viewerRoomSet.has(room.id),
      }));
    }

    return {
      error: false,
      profile: {
        id: rankedUser.id,
        name: rankedUser.name,
        image_url: rankedUser.image_url,
        rank: rankedUser.rank,
        score: rankedUser.score,
        roomsCount: rankedUser.roomsCount,
        publicRoomsCount: joinedPublicRooms.length,
        messagesCount: rankedUser.messagesCount,
        mediaCount: rankedUser.mediaCount,
        textMessagesCount,
        imageMessagesCount,
        audioMessagesCount,
        lastActiveAt,
        joinedPublicRooms,
        isOwner: viewer?.id === rankedUser.id,
      },
    };
  } catch {
    return {
      error: true,
      message: "An unexpected error occurred while loading the user profile.",
    };
  }
}
