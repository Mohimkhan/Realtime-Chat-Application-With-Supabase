import ProfileModalClient from "@/components/leaderboard/ProfileModalClient";

export default function ProfileModalPage({
  params: { id },
}: {
  params: { id: string };
}) {
  return <ProfileModalClient userId={id} />;
}
