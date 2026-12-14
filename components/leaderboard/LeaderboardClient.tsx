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
import { UserAvatar } from "./UserAvatar";

const PAGE_SIZE = 10;

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <div className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-emerald-500/15 text-emerald-500 border border-emerald-500/30 shrink-0">
        <Crown className="w-4 h-4 sm:w-5 sm:h-5" />
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-blue-500/15 text-blue-500 border border-blue-500/30 shrink-0">
        <Medal className="w-4 h-4 sm:w-5 sm:h-5" />
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-yellow-500/15 text-yellow-500 border border-yellow-500/30 shrink-0">
        <Medal className="w-4 h-4 sm:w-5 sm:h-5" />
      </div>
    );
  }
  return (
    <div className="flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-muted text-muted-foreground font-mono text-xs sm:text-sm font-semibold shrink-0">
      #{rank}
    </div>
  );
}

export default function LeaderboardClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawPage = Number(searchParams.get("page") ?? "1");
  const currentPage =
    Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;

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
    <div className="flex-1 flex flex-col gap-5 mt-6 sm:mt-8 min-h-0">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-primary-color shrink-0" />
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Leaderboard
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground">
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
            href={`/profile/${user.id}`}
            scroll={false}
            className="block group"
          >
            <Card className="p-3.5 sm:p-4 transition-all duration-200 hover:border-primary/40 hover:shadow-md flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
              {/* Top row on mobile / Left group on desktop */}
              <div className="flex items-center gap-3 sm:gap-4 min-w-0 w-full sm:w-auto sm:flex-1">
                <RankBadge rank={user.rank} />
                <UserAvatar
                  name={user.name}
                  imageUrl={user.image_url}
                  rank={user.rank}
                  className="w-10 h-10 sm:w-11 sm:h-11"
                />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-sm sm:text-base truncate group-hover:text-primary transition-colors">
                    {user.name}
                  </p>
                  <div className="flex sm:hidden items-center gap-3 text-xs text-muted-foreground mt-1">
                    <span className="inline-flex items-center gap-1">
                      <DoorOpen className="w-3.5 h-3.5 text-primary/70" />
                      {user.roomsCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5 text-primary/70" />
                      {user.messagesCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <ImageIcon className="w-3.5 h-3.5 text-primary/70" />
                      {user.mediaCount}
                    </span>
                  </div>
                </div>
              </div>

              {/* Desktop inline stats */}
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

              {/* Bottom full-width points pill on mobile / Right pill on desktop */}
              <div className="w-full sm:w-auto shrink-0">
                <span className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border border-border bg-secondary px-3 py-1.5 sm:py-1 text-xs font-semibold">
                  {user.score} pts
                </span>
              </div>
            </Card>
          </Link>
        ))}
      </div>

      {/* Pagination Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5 pt-2 pb-1 border-t border-border/60 shrink-0">
        <p className="text-xs text-muted-foreground text-center sm:text-left">
          Showing <span className="font-medium text-foreground">{startItem}</span>
          –<span className="font-medium text-foreground">{endItem}</span> of{" "}
          <span className="font-medium text-foreground">{totalCount}</span>{" "}
          users
        </p>

        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage <= 1}
            className="gap-1 px-2.5"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="hidden min-[360px]:inline">Prev</span>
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
            className="gap-1 px-2.5"
          >
            <span className="hidden min-[360px]:inline">Next</span>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
