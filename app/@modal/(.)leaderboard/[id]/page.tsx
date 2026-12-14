import ProfileModalClient from "@/components/leaderboard/ProfileModalClient";

export default function LeaderboardProfileModalPage({
  params: { id },
}: {
  params: { id: string };
}) {
  return <ProfileModalClient userId={id} />;
}
