"use server";

import { z } from "zod";
import {
  createServerSupabaseAdminClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/utils/user";
import { getUserRankAction } from "./leaderboard";

export type SettingsProfile = {
  id: string;
  name: string;
  email: string;
  image_url: string | null;
  rank: number | null;
};

export type GetSettingsResponse =
  | { error: false; profile: SettingsProfile }
  | { error: true; message: string; unauthenticated?: boolean };

const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters")
    .max(50, "Display name must be under 50 characters"),
  image_url: z.string().nullable(),
});

export async function getSettingsProfileAction(): Promise<GetSettingsResponse> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return {
        error: true,
        message: "Please login to access settings.",
        unauthenticated: true,
      };
    }

    const supabase = await createServerSupabaseAdminClient();
    const [{ data: profileData, error }, rank] = await Promise.all([
      supabase
        .from("user_profiles")
        .select("id, name, email, image_url")
        .eq("id", user.id)
        .maybeSingle(),
      getUserRankAction(user.id),
    ]);

    if (error) {
      return {
        error: true,
        message: "Failed to load your profile settings.",
      };
    }

    return {
      error: false,
      profile: {
        id: user.id,
        name:
          profileData?.name ||
          (user.user_metadata?.name as string | undefined) ||
          "User",
        email: profileData?.email || user.email || "",
        image_url:
          profileData?.image_url ??
          (user.user_metadata?.avatar_url as string | undefined) ??
          null,
        rank,
      },
    };
  } catch {
    return {
      error: true,
      message: "An unexpected error occurred while loading settings.",
    };
  }
}

export async function updateProfileSettingsAction(input: {
  name: string;
  image_url: string | null;
}): Promise<
  | { error: false; profile: { name: string; image_url: string | null } }
  | { error: true; message: string }
> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return { error: true, message: "You must be logged in to update settings." };
    }

    const parsed = updateProfileSchema.safeParse(input);
    if (!parsed.success) {
      return {
        error: true,
        message: parsed.error.issues[0]?.message ?? "Invalid profile data.",
      };
    }

    const { name, image_url } = parsed.data;
    const adminSupabase = await createServerSupabaseAdminClient();

    const { error: dbError } = await adminSupabase
      .from("user_profiles")
      .update({
        name,
        image_url,
      })
      .eq("id", user.id);

    if (dbError) {
      return { error: true, message: "Failed to save profile changes." };
    }

    // Keep auth metadata in sync for Header display
    const serverSupabase = await createServerSupabaseClient();
    await serverSupabase.auth.updateUser({
      data: {
        name,
        avatar_url: image_url,
      },
    });

    return {
      error: false,
      profile: { name, image_url },
    };
  } catch {
    return {
      error: true,
      message: "An unexpected error occurred while updating profile.",
    };
  }
}
