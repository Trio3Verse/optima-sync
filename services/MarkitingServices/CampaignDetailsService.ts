import {
  confirmContentCost,
  createContent,
  getCampaignAnalytics,
  getCampaignContents,
  updateContent,
  updateContentStatus,
} from "@/actions/CampaignsActions/campaignDetails";
import { unwrap } from "@/lib/api/api-response";
import type {
  CampaignContent,
  CampaignContentRequest,
  ContentStatus,
} from "@/types";

export const CampaignDetailsService = {
  listContents: (campaignId: number, orgId: string) =>
    unwrap(getCampaignContents(campaignId, orgId)),

  createContent: (
    campaignId: number,
    orgId: string,
    input: CampaignContentRequest,
  ) => unwrap(createContent(campaignId, orgId, input)),

  updateContent: (
    contentId: number,
    orgId: string,
    input: CampaignContent,
    campaignId: number,
  ) => unwrap(updateContent(contentId, orgId, input, campaignId)),

  updateContentStatus: (
    contentId: number,
    campaignId: number,
    orgId: string,
    status: ContentStatus,
  ) => unwrap(updateContentStatus(contentId, campaignId, orgId, status)),

  confirmCost: (contentId: number, campaignId: number, orgId: string) =>
    unwrap(confirmContentCost(contentId, campaignId, orgId)),

  getAnalytics: (campaignId: number, orgId: string) =>
    unwrap(getCampaignAnalytics(campaignId, orgId)),
};
