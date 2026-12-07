import { UserModerationList } from "@/features/users/components/UserModerationList";

export function SuspensionListPage() {
  return <UserModerationList status="suspended" />;
}

export default SuspensionListPage;
