import { UserModerationList } from "@/features/users/components/UserModerationList";

export function BanListPage() {
  return <UserModerationList status="banned" />;
}

export default BanListPage;
