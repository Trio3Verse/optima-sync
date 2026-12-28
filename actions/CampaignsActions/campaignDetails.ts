"use server";

import type { ApiResponse } from "@/lib/api/api-response";
import { http } from "@/lib/api/clientV2";
import type {
  CampaignContent,
  CampaignContentRequest,
  CampaignStats,
  ComfirmCost,
  ContentStatus,
} from "@/types";

function validateIds(
  orgId?: string,
  campaignId?: number | string,
  contentId?: number | string,
  requireCampaignId = false,
  requireContentId = false,
) {
  if (!orgId) {
    return {
      success: false as const,
      status: 400,
      error: "Organization ID is missing.",
    };
  }
  if (requireCampaignId && !campaignId) {
    return {
      success: false as const,
      status: 400,
      error: "Campaign ID is missing.",
    };
  }
  if (requireContentId && !contentId) {
    return {
      success: false as const,
      status: 400,
      error: "Content ID is missing.",
    };
  }
  return undefined;
}

function buildContentPayload(formData: CampaignContentRequest | CampaignContent) {
  return {
    title: formData.title,
    type: formData.type,
    channel_id: formData.channel_id,
    cost: formData.cost,
    status: formData.status,
    published_at: formData.published_at,
    description: formData.description,
    script: formData.script,
  };
}

export async function getCampaignContents(
  campaignId: number,
  orgId?: string,
): Promise<ApiResponse<CampaignContent[]>> {
  const invalid = validateIds(orgId, campaignId, undefined, true, false);
  if (invalid) return invalid;

  return http<CampaignContent[]>(`/campaigns/${campaignId}/contents`, {
    method: "GET",
    headers: { "X-Organization-ID": orgId! },
  });
}

export async function createContent(
  campaignId: number,
  orgId: string,
  formData: CampaignContentRequest,
): Promise<ApiResponse<CampaignContent>> {
  const invalid = validateIds(orgId, campaignId, undefined, true, false);
  if (invalid) return invalid;

  return http<CampaignContent>(`/campaigns/${campaignId}/contents`, {
    method: "POST",
    headers: { "X-Organization-ID": orgId },
    body: buildContentPayload(formData),
  });
}

export async function updateContent(
  contentId: number,
  orgId: string,
  formData: CampaignContent,
  campaignId: number,
): Promise<ApiResponse<CampaignContent>> {
  const invalid = validateIds(orgId, campaignId, contentId, true, true);
  if (invalid) return invalid;

  return http<CampaignContent>(
    `/campaigns/${campaignId}/contents/${contentId}`,
    {
      method: "PATCH",
      headers: { "X-Organization-ID": orgId },
      body: buildContentPayload(formData),
    },
  );
}

export async function updateContentStatus(
  contentId: number,
  campaignId: number,
  orgId: string,
  status: ContentStatus,
): Promise<ApiResponse<ContentStatus>> {
  const invalid = validateIds(orgId, campaignId, contentId, true, true);
  if (invalid) return invalid;

  return http<ContentStatus>(
    `/campaigns/${campaignId}/contents/${contentId}/status`,
    {
      method: "PATCH",
      headers: { "X-Organization-ID": orgId },
      body: { status },
    },
  );
}

export async function confirmContentCost(
  contentId: number,
  campaignId: number,
  orgId: string,
): Promise<ApiResponse<ComfirmCost>> {
  const invalid = validateIds(orgId, campaignId, contentId, true, true);
  if (invalid) return invalid;

  return http<ComfirmCost>(
    `/campaigns/${campaignId}/contents/${contentId}/cost/confirm`,
    {
      method: "POST",
      headers: { "X-Organization-ID": orgId },
      body: {},
    },
  );
}

export async function getCampaignAnalytics(
  campaignId: number,
  orgId?: string,
): Promise<ApiResponse<CampaignStats>> {
  const invalid = validateIds(orgId, campaignId, undefined, true, false);
  if (invalid) return invalid;

  return http<CampaignStats>(`/campaigns/${campaignId}/analytics`, {
    method: "GET",
    headers: { "X-Organization-ID": orgId! },
  });
}