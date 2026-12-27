import {
  createCampaign,
  deleteCampaign,
  getCampaignById,
  getCampaigns,
  getEffectiveCampaigns,
  type GetEffectiveCampaignsParams,
  getMarketingAnalytics,
  updateCampaign,
} from "@/actions/CampaignsActions/campaigns";
import { unwrap } from "@/lib/api/api-response";
import type { CampaignRequest } from "@/types";

export const CampaignService = {
  list: (orgId: string) => unwrap(getCampaigns(orgId)),

  getById: (id: number, orgId: string) => unwrap(getCampaignById(id, orgId)),

  create: (input: CampaignRequest, orgId: string) =>
    unwrap(createCampaign(input, orgId)),

  update: (id: number | string, input: CampaignRequest, orgId: string) =>
    unwrap(updateCampaign(id, input, orgId)),

  remove: (id: number, orgId: string) => unwrap(deleteCampaign(id, orgId)),

  getAnalytics: (orgId: string) => unwrap(getMarketingAnalytics(orgId)),

  getEffective: (orgId: string, params: GetEffectiveCampaignsParams = {}) =>
    unwrap(getEffectiveCampaigns(orgId, params)),
};