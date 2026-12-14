"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { toast } from "react-toastify";
import {
  AlertCircle,
  Bell,
  Camera,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  Monitor,
  Moon,
  RefreshCw,
  Settings as SettingsIcon,
  Sun,
  User,
} from "lucide-react";
import {
  getSettingsProfileAction,
  updateProfileSettingsAction,
  type SettingsProfile,
} from "@/app/actions/settings";
import { uploadImage } from "@/app/actions/upload";
import { ScrollableWithHint } from "@/components/leaderboard/ScrollableWithHint";
import { UserAvatar } from "@/components/leaderboard/UserAvatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { createBrowserSupabaseClient } from "@/lib/supabase/client";
import { SettingsSkeleton } from "./SettingsSkeleton";

const PRESET_AVATARS = [
  "/profile/user-1.jpg",
  "/profile/user-2.webp",
  "/profile/user-3.jpg",
];

type ChatPreferences = {
  toastAlerts: boolean;
  soundEffects: boolean;
  enterToSend: boolean;
};

const PREFS_STORAGE_KEY = "rapidchat-preferences";

export default function SettingsClient() {
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isUnauthenticated, setIsUnauthenticated] = useState(false);
  const [profile, setProfile] = useState<SettingsProfile | null>(null);

  // Profile form state
  const [name, setName] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Preferences state
  const [prefs, setPrefs] = useState<ChatPreferences>({
    toastAlerts: true,
    soundEffects: true,
    enterToSend: true,
  });

  // Password form state
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const loadSettings = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    setIsUnauthenticated(false);
    try {
      const res = await getSettingsProfileAction();
      if (res.error) {
        if (res.unauthenticated) {
          setIsUnauthenticated(true);
          router.push("/login");
          return;
        }
        setErrorMessage(res.message);
        toast.error(res.message);
      } else {
        setProfile(res.profile);
        setName(res.profile.name);
        setImageUrl(res.profile.image_url);
      }
    } catch {
      const msg = "Failed to load settings. Please try again.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(PREFS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<ChatPreferences>;
        setPrefs((prev) => ({ ...prev, ...parsed }));
      }
    } catch {
      // Ignore malformed localStorage
    }
  }, []);

  const updatePreference = (key: keyof ChatPreferences, value: boolean) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
    toast.success("Preference saved");
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 3 * 1024 * 1024) {
      toast.error("Image size must be less than 3MB");
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      const res = await uploadImage(formData);
      if (!res.success) {
        toast.error(res.error || "Failed to upload avatar");
        return;
      }
      setImageUrl(res.url);
      toast.success("Avatar uploaded! Click Save Changes to apply.");
    } catch {
      toast.error("Failed to upload avatar");
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const initialName = (profile?.name ?? "").trim();
    const currentAvatar = imageUrl ?? null;
    const initialAvatar = profile?.image_url ?? null;

    if (trimmedName === initialName && currentAvatar === initialAvatar) {
      toast.info("You haven't changed anything");
      return;
    }

    setIsSavingProfile(true);
    try {
      const res = await updateProfileSettingsAction({
        name,
        image_url: imageUrl,
      });
      if (res.error) {
        toast.error(res.message);
        return;
      }
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              name: res.profile.name,
              image_url: res.profile.image_url,
            }
          : prev,
      );
      toast.success("Profile updated successfully");
      router.refresh();
    } catch {
      toast.error("Failed to save profile changes");
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const supabase = createBrowserSupabaseClient;
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) {
        toast.error(error.message || "Failed to update password");
        return;
      }
      toast.success("Password updated successfully");
      setNewPassword("");
      setConfirmPassword("");
    } catch {
      toast.error("Failed to update password");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const handleSignOut = async () => {
    setIsSigningOut(true);
    try {
      const supabase = createBrowserSupabaseClient;
      await supabase.auth.signOut();
      toast.success("Signed out");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to sign out");
    } finally {
      setIsSigningOut(false);
    }
  };

  if (isLoading) {
    return <SettingsSkeleton />;
  }

  if (isUnauthenticated) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center mt-10">
        <Card className="max-w-md w-full p-6 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Login Required</h2>
            <p className="text-sm text-muted-foreground">
              Please sign in to view and manage your account settings.
            </p>
          </div>
          <Button asChild size="sm">
            <Link href="/login">Open Login</Link>
          </Button>
        </Card>
      </div>
    );
  }

  if (errorMessage || !profile) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center mt-10">
        <Card className="max-w-md w-full p-6 text-center space-y-4 border-destructive/40">
          <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Failed to Load Settings</h2>
            <p className="text-sm text-muted-foreground">
              {errorMessage ?? "Unable to load your settings."}
            </p>
          </div>
          <div className="flex justify-center gap-3">
            <Button
              onClick={loadSettings}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              Retry
            </Button>
            <Button asChild size="sm">
              <Link href="/rooms">Go to Rooms</Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <ScrollableWithHint className="mt-6 sm:mt-8 w-full">
      <div className="w-full space-y-6 pb-10">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <SettingsIcon className="w-6 h-6 text-primary-color shrink-0" />
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Settings
              </h1>
            </div>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Manage your profile, appearance, chat preferences, and security
            </p>
          </div>

          <Button asChild variant="outline" size="sm" className="self-start sm:self-auto">
            <Link href={`/profile/${profile.id}`}>View Public Profile</Link>
          </Button>
        </div>

        {/* 1. Profile & Avatar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="w-5 h-5 text-primary/80" />
              Profile &amp; Avatar
            </CardTitle>
            <CardDescription>
              Update your display name and profile picture visible across rooms
              and the leaderboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                <UserAvatar
                  name={name || profile.name}
                  imageUrl={imageUrl}
                  rank={profile.rank ?? undefined}
                  className="w-20 h-20"
                />

                <div className="space-y-2.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isUploadingAvatar}
                      onClick={() => fileInputRef.current?.click()}
                      className="gap-1.5"
                    >
                      <Camera className="w-4 h-4" />
                      <LoadingSwap isLoading={isUploadingAvatar}>
                        Upload Image
                      </LoadingSwap>
                    </Button>
                    {imageUrl && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setImageUrl(null)}
                      >
                        Reset
                      </Button>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-muted-foreground">
                      Or pick a preset:
                    </span>
                    {PRESET_AVATARS.map((preset, idx) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setImageUrl(preset)}
                        className={`rounded-full p-0.5 border transition-all ${
                          imageUrl === preset
                            ? "border-primary scale-105"
                            : "border-transparent hover:border-border"
                        }`}
                        aria-label={`Select preset avatar ${idx + 1}`}
                      >
                        <Image
                          src={preset}
                          alt={`Preset ${idx + 1}`}
                          width={28}
                          height={28}
                          className="w-7 h-7 rounded-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="settings-name">Display Name</Label>
                  <Input
                    id="settings-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your display name"
                    required
                    minLength={2}
                    maxLength={50}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="settings-email">Email</Label>
                  <Input
                    id="settings-email"
                    value={profile.email}
                    disabled
                    className="opacity-70"
                  />
                </div>
              </div>

              <Button
                type="submit"
                size="sm"
                disabled={isSavingProfile || isUploadingAvatar}
              >
                <LoadingSwap isLoading={isSavingProfile}>
                  Save Changes
                </LoadingSwap>
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* 2. Appearance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sun className="w-5 h-5 text-primary/80" />
              Appearance
            </CardTitle>
            <CardDescription>
              Choose how RapidChat looks on your device
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 min-[340px]:grid-cols-3 gap-3">
              {[
                { id: "light", label: "Light", icon: Sun },
                { id: "dark", label: "Dark", icon: Moon },
                { id: "system", label: "System", icon: Monitor },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = theme === opt.id;
                return (
                  <Button
                    key={opt.id}
                    type="button"
                    variant={active ? "default" : "outline"}
                    onClick={() => setTheme(opt.id)}
                    className="justify-start gap-2 h-11"
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{opt.label}</span>
                  </Button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* 3. Notifications & Chat Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Bell className="w-5 h-5 text-primary/80" />
              Notifications &amp; Chat Preferences
            </CardTitle>
            <CardDescription>
              Saved locally on this device for your chat experience
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <div className="space-y-0.5">
                <p className="text-sm font-medium">Toast Notifications</p>
                <p className="text-xs text-muted-foreground">
                  Show popup alerts for room invites and actions
                </p>
              </div>
              <Checkbox
                checked={prefs.toastAlerts}
                onCheckedChange={(checked) =>
                  updatePreference("toastAlerts", Boolean(checked))
                }
              />
            </label>

            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <div className="space-y-0.5">
                <p className="text-sm font-medium">Message Sound Effects</p>
                <p className="text-xs text-muted-foreground">
                  Play subtle audio cues when receiving new messages
                </p>
              </div>
              <Checkbox
                checked={prefs.soundEffects}
                onCheckedChange={(checked) =>
                  updatePreference("soundEffects", Boolean(checked))
                }
              />
            </label>

            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <div className="space-y-0.5">
                <p className="text-sm font-medium">Press Enter to Send</p>
                <p className="text-xs text-muted-foreground">
                  Send messages immediately when pressing Enter in chat rooms
                </p>
              </div>
              <Checkbox
                checked={prefs.enterToSend}
                onCheckedChange={(checked) =>
                  updatePreference("enterToSend", Boolean(checked))
                }
              />
            </label>
          </CardContent>
        </Card>

        {/* 4. Account & Security */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Lock className="w-5 h-5 text-primary/80" />
              Account &amp; Security
            </CardTitle>
            <CardDescription>
              Update your password or sign out of your current session
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form onSubmit={handleUpdatePassword} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="new-password">New Password</Label>
                  <div className="relative">
                    <Input
                      id="new-password"
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimum 6 characters"
                      minLength={6}
                      required
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((v) => !v)}
                      aria-label={
                        showNewPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                      {showNewPassword ? (
                        <Eye className="w-4 h-4" />
                      ) : (
                        <EyeOff className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="confirm-password">Confirm Password</Label>
                  <Input
                    id="confirm-password"
                    type={showNewPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    minLength={6}
                    required
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <Button
                  type="submit"
                  size="sm"
                  disabled={isUpdatingPassword}
                >
                  <LoadingSwap isLoading={isUpdatingPassword}>
                    Update Password
                  </LoadingSwap>
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={isSigningOut}
                  onClick={handleSignOut}
                  className="gap-1.5"
                >
                  <LogOut className="w-4 h-4" />
                  <LoadingSwap isLoading={isSigningOut}>Sign Out</LoadingSwap>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </ScrollableWithHint>
  );
}
