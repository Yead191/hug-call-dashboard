import type { PushCampaign } from "@/api/pushApi";

export function getPushCreatorDetails(creator: PushCampaign["createdBy"]) {
  if (typeof creator === "string") {
    return { name: creator || "—", email: undefined };
  }

  return {
    name: creator.name || creator.email || creator._id || "—",
    email: creator.email,
  };
}
