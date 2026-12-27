"use client";

import { Loader2 } from "lucide-react";

import {
  useCampaigns,
  useEffectiveCampaigns,
  useMarketingAnalytics,
} from "@/hooks/CampaignsState/useCampaigns";
import MarketingAnalyticsDashboard from "@/components/MarketingComponent/MarketingAnalyticsDashboard";
import type {
  Campaign,
  EffectiveCampaigns,
  MarketingAnalytics,
} from "@/types";

interface MarketingOverviewProps {
  orgId: string;
}

const unwrapData = <T,>(response: unknown, fallback: T): T =>
  ((response as any)?.data ?? response ?? fallback) as T;

export default function MarketingOverview({ orgId }: MarketingOverviewProps) {
 
  const { data: analyticsRes, isLoading: analyticsLoading } =
    useMarketingAnalytics(orgId);
  const { data: effectiveRes, isLoading: effectiveLoading } =
    useEffectiveCampaigns(orgId);
  const { data: campaignsRes, isLoading: campaignsLoading } =
    useCampaigns(orgId);

  if (analyticsLoading || effectiveLoading || campaignsLoading) {
    return (
      <div className="flex items-center justify-center py-10">
        <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
        <span className="ml-2 text-sm text-slate-500">
          Loading marketing overview...
        </span>
      </div>
    );
  }

  return (
    <MarketingAnalyticsDashboard
      orgId={orgId}
      analytics={unwrapData<MarketingAnalytics | null>(analyticsRes, null)}
      initialCampaigns={unwrapData<Campaign[]>(campaignsRes, [])}
      effectiveCampaigns={unwrapData<EffectiveCampaigns[]>(effectiveRes, [])}
    />
  );
}