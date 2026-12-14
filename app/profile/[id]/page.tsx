import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  DoorOpen,
  Image as ImageIcon,
  MessageSquare,
  Mic,
  ShieldCheck,
  Trophy,
  Type,
  Users,
} from "lucide-react";
import { getUserProfileAction } from "@/app/actions/leaderboard";
import { RoomJoinLinkButton } from "@/components/leaderboard/RoomJoinLinkButton";
import { ScrollableWithHint } from "@/components/leaderboard/ScrollableWithHint";
import { UserAvatar } from "@/components/leaderboard/UserAvatar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default async function UserProfilePage({
  params: { id },
}: {
  params: { id: string };
}) {
  const res = await getUserProfileAction(id);

  if (res.error) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center mt-10">
        <Card className="max-w-md w-full p-6 text-center space-y-4 border-destructive/40">
          <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-semibold">
              {res.notFound ? "User Profile Not Found" : "Failed to Load Profile"}
            </h1>
            <p className="text-sm text-muted-foreground">{res.message}</p>
          </div>
          <div className="flex justify-center">
            <Button asChild size="sm" variant="outline" className="gap-1.5">
              <Link href="/leaderboard">
                <ArrowLeft className="w-4 h-4" />
                Back to Leaderboard
              </Link>
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  const { profile } = res;

  const lastActiveFormatted = profile.lastActiveAt
    ? new Date(profile.lastActiveAt).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : "No messages yet";

  return (
    <ScrollableWithHint className="mt-8 w-full">
      <div className="w-full space-y-6 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button asChild variant="outline" size="sm" className="gap-1.5">
            <Link href="/leaderboard">
              <ArrowLeft className="w-4 h-4" />
              Back to Leaderboard
            </Link>
          </Button>

          {profile.isOwner && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary px-3 py-1 text-xs font-medium">
              <ShieldCheck className="w-3.5 h-3.5" />
              Your Profile
            </span>
          )}
        </div>

        {/* Hero Profile Card */}
        <Card className="p-5 sm:p-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 sm:gap-6">
            <UserAvatar
              name={profile.name}
              imageUrl={profile.image_url}
              rank={profile.rank}
              className="w-20 h-20 sm:w-24 sm:h-24"
            />

            <div className="flex-1 min-w-0 text-center sm:text-left space-y-3">
              <div>
                <h1 className="text-xl sm:text-3xl font-bold tracking-tight truncate">
                  {profile.name}
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground flex items-center justify-center sm:justify-start gap-1.5 mt-1">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  Last active: {lastActiveFormatted}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary px-3 py-1 text-xs font-semibold">
                  <Trophy className="w-3.5 h-3.5 text-primary-color" />
                  Rank #{profile.rank}
                </span>
                <span className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 text-primary px-3 py-1 text-xs font-semibold">
                  {profile.score} Activity Points
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Overall Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          <Card className="p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <DoorOpen className="w-4 h-4 text-primary/70 shrink-0" />
              <span className="truncate">Total Rooms</span>
            </div>
            <p className="text-2xl font-bold">{profile.roomsCount}</p>
          </Card>

          <Card className="p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Users className="w-4 h-4 text-primary/70 shrink-0" />
              <span className="truncate">Public Rooms</span>
            </div>
            <p className="text-2xl font-bold">{profile.publicRoomsCount}</p>
          </Card>

          <Card className="p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MessageSquare className="w-4 h-4 text-primary/70 shrink-0" />
              <span className="truncate">Total Messages</span>
            </div>
            <p className="text-2xl font-bold">{profile.messagesCount}</p>
          </Card>

          <Card className="p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ImageIcon className="w-4 h-4 text-primary/70 shrink-0" />
              <span className="truncate">Media & Voice</span>
            </div>
            <p className="text-2xl font-bold">{profile.mediaCount}</p>
          </Card>
        </div>

        {/* Message Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Message Breakdown</CardTitle>
            <CardDescription>
              Distribution of messages sent across all chat rooms
            </CardDescription>
          </CardHeader>
          <CardContent className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="rounded-xl border border-border p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                <Type className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Text Messages</p>
                <p className="text-xl font-bold">{profile.textMessagesCount}</p>
              </div>
            </div>

            <div className="rounded-xl border border-border p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                <ImageIcon className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Image Messages</p>
                <p className="text-xl font-bold">{profile.imageMessagesCount}</p>
              </div>
            </div>

            <div className="rounded-xl border border-border p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                <Mic className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">Voice Messages</p>
                <p className="text-xl font-bold">{profile.audioMessagesCount}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Joined Public Rooms */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Joined Public Rooms</h2>
            <span className="text-xs text-muted-foreground">
              {profile.joinedPublicRooms.length}{" "}
              {profile.joinedPublicRooms.length === 1 ? "room" : "rooms"}
            </span>
          </div>

          {profile.joinedPublicRooms.length === 0 ? (
            <Card className="p-8 text-center border-dashed">
              <p className="text-sm text-muted-foreground">
                This user hasn&apos;t joined any public rooms yet.
              </p>
            </Card>
          ) : (
            <div className="grid gap-4 grid-cols-[repeat(auto-fill,minmax(240px,1fr))]">
              {profile.joinedPublicRooms.map((room) => (
                <Card key={room.id}>
                  <CardHeader>
                    <CardTitle className="truncate">{room.name}</CardTitle>
                    <CardDescription>
                      {room.memberCount}{" "}
                      {room.memberCount === 1 ? "Member" : "Members"}
                    </CardDescription>
                  </CardHeader>
                  <CardFooter>
                    <RoomJoinLinkButton
                      roomId={room.id}
                      isViewerMember={room.isViewerMember}
                    />
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </ScrollableWithHint>
  );
}
