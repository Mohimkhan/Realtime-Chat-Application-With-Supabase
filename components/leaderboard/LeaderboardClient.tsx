"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Crown,
  DoorOpen,
  Image as ImageIcon,
  Medal,
  MessageSquare,
  RefreshCw,
  Trophy,
  Users,
} from "lucide-react";
import {
  getLeaderboardAction,
  type LeaderboardUser,
} from "@/app/actions/leaderboard";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { LeaderboardSkeleton } from "./LeaderboardSkeleton";

const PAGE_SIZE = 10;

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-amber-500/15 text-amber-500 border border-amber-500/30 shrink-0">
        <Crown className="w-5 h-5" />
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-slate-400/15 text-slate-400 border border-slate-400/30 shrink-0">
        <Medal className="w-5 h-5" />
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-orange-500/15 text-orange-500 border border-orange-500/30 shrink-0">
        <Medal className="w-5 h-5" />
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-muted text-muted-foreground font-mono text-sm font-semibold shrink-0">
      #{rank}
    </div>
  );
}

function UserAvatar({
  name,
  imageUrl,
}: {
  name: string;
  imageUrl: string | null;
}) {
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={name}
        className="w-11 h-11 rounded-full object-cover border border-border shrink-0"
      />
    );
  }

  return (
    <div className="w-11 h-11 rounded-full bg-primary/10 text-primary border border-border flex items-center justify-center font-semibold text-sm shrink-0">
      {initials || "U"}
    </div>
  );
}

export default function LeaderboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawPage = Number(searchParams.get("page") ?? "1");
  const currentPage = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchLeaderboard = useCallback(async (pageToFetch: number) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await getLeaderboardAction(pageToFetch, PAGE_SIZE);
      if (res.error) {
        setErrorMessage(res.message);
        toast.error(res.message);
      } else {
        setUsers(res.users);
        setTotalCount(res.totalCount);
        setTotalPages(res.totalPages);
      }
    } catch {
      const msg = "Unable to load leaderboard. Please try again.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLeaderboard(currentPage);
  }, [currentPage, fetchLeaderboard]);

  const goToPage = (page: number) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    if (clamped === currentPage) return;
    router.push(`/leaderboard?page=${clamped}`);
  };

  if (isLoading) {
    return <LeaderboardSkeleton />;
  }

  if (errorMessage) {
    return (
      <div className="flex-1 flex flex-col justify-center items-center mt-10">
        <Card className="max-w-md w-full p-6 text-center space-y-4 border-destructive/40">
          <div className="mx-auto w-12 h-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center">
            <AlertCircle className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-lg font-semibold">Failed to Load Leaderboard</h2>
            <p className="text-sm text-muted-foreground">{errorMessage}</p>
          </div>
          <div className="flex justify-center gap-3">
            <Button
              onClick={() => fetchLeaderboard(currentPage)}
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

  if (users.length === 0) {
    return (
      <div className="flex-1 flex flex-col gap-4 mt-16">
        <Empty className="border-[1px] border-border border-dashed">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Users className="size-10" />
            </EmptyMedia>
            <EmptyTitle>No Leaderboard Profiles Yet</EmptyTitle>
            <EmptyDescription>
              Join a chat room and send messages to appear on the leaderboard.
            </EmptyDescription>
            <EmptyContent>
              <Button asChild>
                <Link href="/rooms">Explore Rooms</Link>
              </Button>
            </EmptyContent>
          </EmptyHeader>
        </Empty>
      </div>
    );
  }

  const startItem = (currentPage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(totalCount, currentPage * PAGE_SIZE);

  return (
    <div className="flex-1 flex flex-col gap-5 mt-8 min-h-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-primary-color" />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Leaderboard
            </h1>
          </div>
          <p className="text-sm text-muted-foreground">
            Ranked by Combined Activity Score (10 pts/room · 1 pt/msg · 2 pts/media)
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs text-muted-foreground border border-border rounded-full px-3 py-1 bg-card">
            {totalCount} {totalCount === 1 ? "Member" : "Members"}
          </span>
          <Button asChild size="sm" variant="outline">
            <Link href="/rooms">Rooms</Link>
          </Button>
        </div>
      </div>

      <div
        style={{ scrollbarWidth: "thin" }}
        className="flex-1 overflow-y-auto pr-1 space-y-3 min-h-0"
      >
        {users.map((user) => (
          <Link
            key={user.id}
            href={`/leaderboard/${user.id}`}
            scroll={false}
            className="block group"
          >
            <Card className="p-4 transition-all duration-200 hover:border-primary/40 hover:shadow-md flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                <RankBadge rank={user.rank} />
                <UserAvatar name={user.name} imageUrl={user.image_url} />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold truncate group-hover:text-primary transition-colors">
                    {user.name}
                  </p>
                  <div className="flex sm:hidden items-center gap-3 text-xs text-muted-foreground mt-1">
                    <span className="inline-flex items-center gap-1">
                      <DoorOpen className="w-3.5 h-3.5" />
                      {user.roomsCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      {user.messagesCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ImageIcon className="w-3.5 h-3.5" />
                      {user.mediaCount}
                    </span>
                  </div>
                </div>
              </div>

              <div className="hidden sm:flex items-center gap-6 text-sm text-muted-foreground shrink-0">
                <div
                  className="flex items-center gap-1.5 min-w-[76px]"
                  title="Rooms Joined"
                >
                  <DoorOpen className="w-4 h-4 text-primary/70" />
                  <span className="font-medium text-foreground">
                    {user.roomsCount}
                  </span>
                  <span className="text-xs">
                    {user.roomsCount === 1 ? "room" : "rooms"}
                  </span>
                </div>

                <div
                  className="flex items-center gap-1.5 min-w-[82px]"
                  title="Messages Sent"
                >
                  <MessageSquare className="w-4 h-4 text-primary/70" />
                  <span className="font-medium text-foreground">
                    {user.messagesCount}
                  </span>
                  <span className="text-xs">msgs</span>
                </div>

                <div
                  className="flex items-center gap-1.5 min-w-[80px]"
                  title="Media & Voice Messages"
                >
                  <ImageIcon className="w-4 h-4 text-primary/70" />
                  <span className="font-medium text-foreground">
                    {user.mediaCount}
                  </span>
                  <span className="text-xs">media</span>
                </div>
              </div>

              <div className="shrink-0">
                <span className="inline-flex items-center rounded-full border border-border bg-secondary px-3 py-1 text-xs font-semibold">
                  {user.score} pts
                </span>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Pagination Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 pb-1 border-t border-border/60 shrink-0">
        <p className="text-xs text-muted-foreground">
          Showing <span className="font-medium text-foreground">{startItem}</span>
          –<span className="font-medium text-foreground">{endItem}</span> of{" "}
          <span className="font-medium text-foreground">{totalCount}</span>{" "}
          users
        </p>

        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage <= 1}
            className="gap-1"
          >
            <ChevronLeft className="w-4 h-4" />
            Prev
          </Button>

          {Array.from({ length: totalPages }, (_, i) => i + 1)
            .filter((p) => {
              if (totalPages <= 5) return true;
              return (
                p === 1 ||
                p === totalPages ||
                Math.abs(p - currentPage) <= 1
              );
            })
            .map((p, idx, arr) => {
              const prev = arr[idx - 1];
              const showEllipsis = prev !== undefined && p - prev > 1;
              return (
                <div key={p} className="flex items-center gap-1.5">
                  {showEllipsis && (
                    <span className="px-1 text-xs text-muted-foreground">
                      ...
                    </span>
                  )}
                  <Button
                    variant={p === currentPage ? "default" : "outline"}
                    size="sm"
                    onClick={() => goToPage(p)}
                    className="min-w-8 px-2.5"
                  >
                    {p}
                  </Button>
                </div>
              );
            })}

          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="gap-1"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
