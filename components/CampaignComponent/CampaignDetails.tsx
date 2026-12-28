"use client";

import { Loader2 } from "lucide-react";

import {
  useCampaignContents,
  useCampaignDetailsAnalytics,
} from "@/hooks/CampaignsState/useCampaignDetailsState";
import type { CampaignContent, CampaignStats } from "@/types";
import CampaignStatsComp from "./CampaignStatsComp";

interface CampaignDetailsProps {
  orgId: string;
  campaignId: number | string;
}

const unwrapData = <T,>(response: unknown, fallback: T): T => {
  const obj = response as any;
  const candidate = obj?.data?.data ?? obj?.data ?? obj ?? fallback;
  return (candidate ?? fallback) as T;
};

export default function CampaignDetails({
  orgId,
  campaignId,
}: CampaignDetailsProps) {
  const numericCampaignId = Number(campaignId);

  const { data: analyticsData, isLoading: isLoadingAnalytics } =
    useCampaignDetailsAnalytics(orgId, numericCampaignId);

  const { data: contentsData, isLoading: isLoadingContents } =
    useCampaignContents(orgId, numericCampaignId);

  if (isLoadingAnalytics || isLoadingContents) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
        <span className="ml-2 text-sm text-slate-500">
          Loading campaign details...
        </span>
      </div>
    );
  }

  const rawData = unwrapData<CampaignStats | null>(analyticsData, null);
  const unwrappedContents = unwrapData<CampaignContent[]>(contentsData, []);

  return (
    <CampaignStatsComp
      rawData={rawData}
      campaignId={numericCampaignId}
      contentsRes={unwrappedContents}
      orgId={orgId}
    />
  );
}