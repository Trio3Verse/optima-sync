"use server";
import { http } from "@/lib/api/clientV2";
import {

  Campaign,
  CampaignRequest,
  EffectiveCampaigns,
  MarketingAnalytics,
  PaginationMeta,
} from "@/types";
import type { ApiResponse } from "@/lib/api/api-response";

export interface GetEffectiveCampaignsParams {
  page?: number;
  perPage?: number;
  status?: string;
  sort?: string;
}
export interface EffectiveCampaignsResponse {
  items: EffectiveCampaigns[];
  meta?: PaginationMeta & { has_more?: boolean };
}
function insureOrgId(orgId: string) {
  if (!orgId) {
    return {
      success: false,
      status: 400,
      error: "Organaization id is mising",
    };
  }
  return undefined;
}
function buildCampaignPayload(formData: CampaignRequest) {
  return {
    name: formData.name,
    description: formData.description,
    estimated_content_count: Number(formData.estimated_content_count),
    expected_budget: Number(formData.expected_budget),
    start_date: formData.start_date,
    end_date: formData.end_date,
    status: formData.status,
    target: formData.target,
  };
}
/**
 * Fetch list of campaigns
 */
export async function getCampaigns(
  orgId?: string,
): Promise<ApiResponse<Campaign[]>> {
  const invalidOrg = insureOrgId(orgId);
  if (invalidOrg) return insureOrgId(orgId);

  return http<Campaign[]>("/campaigns", {
    method: "GET",
    headers: { "X-Organization-ID": orgId },
  });
}

export async function getCampaignById(
  id: number,
  orgId?: string,
): Promise<ApiResponse<Campaign>> {
  const invalidOrg = insureOrgId(orgId);
  if (invalidOrg) return insureOrgId(orgId);
  return http<Campaign>(`/campaigns/${id}`, {
    method: "GET",
    headers: { "X-Organization-ID": orgId },
  });
}

/**
 * Create a new campaign
 */
export async function createCampaign(
  formData: CampaignRequest,
  orgId?: string,
): Promise<ApiResponse<Campaign>> {
  const invalid = insureOrgId(orgId);
  if (invalid) return invalid;

  return http<Campaign>("/campaigns", {
    method: "POST",
    headers: { "X-Organization-ID": orgId },
    body: buildCampaignPayload(formData),
  });
}

export async function updateCampaign(
  id: number | string,
  formData: CampaignRequest,
  orgId?: string,
): Promise<ApiResponse<Campaign>> {
  const invalid = insureOrgId(orgId);
  if (invalid) return invalid;

  return http<Campaign>(`/campaigns/${id}`, {
    method: "PATCH",
    headers: { "X-Organization-ID": orgId! },
    body: buildCampaignPayload(formData),
  });
}
/**
 * Delete a campaign
 */
export async function deleteCampaign(
  id: number,
  orgId?: string,
): Promise<ApiResponse<void>> {
  const invalid = insureOrgId(orgId);
  if (invalid) return invalid;

  return http<void>(`/campaigns/${id}`, {
    method: "DELETE",
    headers: { "X-Organization-ID": orgId! },
  });
}
/**
 * Fetch marketing analytics overview (org-level)
 */
/**
 * Fetch marketing analytics overview (org-level)
 * GET /marketing/analytics
 */
export async function getMarketingAnalytics(
  orgId?: string,
): Promise<ApiResponse<MarketingAnalytics>> {
  const invalid = insureOrgId(orgId);
  if (invalid) return invalid;

  return http<MarketingAnalytics>("/marketing/analytics", {
    method: "GET",
    headers: { "X-Organization-ID": orgId! },
  });
}

// actions/campaigns.js

export async function getEffectiveCampaigns(
  orgId?: string,
  {
    page = 1,
    perPage = 15,
    status = "all",
    sort = "cpl",
  }: GetEffectiveCampaignsParams = {},
): Promise<ApiResponse<EffectiveCampaignsResponse | EffectiveCampaigns[]>> {
  const invalid = insureOrgId(orgId);
  if (invalid) return invalid;

  const params = new URLSearchParams({
    page: String(page),
    per_page: String(perPage),
  });

  if (status && status !== "all") {
    params.set("status", status);
  }
  if (sort) {
    params.set("sort", sort);
  }

  return http<EffectiveCampaignsResponse | EffectiveCampaigns[]>(
    `/marketing/analytics/effective-campaigns?${params.toString()}`,
    {
      method: "GET",
      headers: { "X-Organization-ID": orgId! },
    },
  );
}
// export async function getAllCampaigns(
//   orgId: string,
// ): Promise<ApiResponse<Campaign[]>> {
//   try {
//     const cookieStore = await cookies();
//     const token = cookieStore.get("token")?.value;

//     if (!token) {
//       return {
//         success: false,
//         message: "Unauthorized",
//         data: [],
//       };
//     }

//     const response = await api.get("/campaigns", {
//       token,
//       headers: { "X-Organization-ID": orgId },
//       cache: "no-store",
//     });
//     console.log(response);
//     return {
//       success: true,
//       data: response?.data?.data || [],
//       message: response?.data?.message || "Success",
//     };
//   } catch (error) {
//     console.error(" getAllCampaigns Error:", error);
//     return {
//       success: false,
//       message:
//         error?.data?.message ||
//         error?.message ||
//         "Failed to fetch all campaigns",
//       data: [],
//     };
//   }
// }
