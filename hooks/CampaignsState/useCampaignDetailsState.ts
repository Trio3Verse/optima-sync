import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CampaignDetailsService } from "@/services/MarkitingServices/CampaignDetailsService";
import type {
  CampaignContent,
  CampaignContentRequest,
  ContentStatus,
} from "@/types";

export const CampaignDetailsKeys = {
  all: ["CampaignDetails"] as const,
  byOrg: (orgId: string) => [...CampaignDetailsKeys.all, orgId] as const,
  byCampaign: (orgId: string, campaignId: number) =>
    [...CampaignDetailsKeys.byOrg(orgId), campaignId] as const,
  contents: (orgId: string, campaignId: number) =>
    [...CampaignDetailsKeys.byCampaign(orgId, campaignId), "contents"] as const,
  analytics: (orgId: string, campaignId: number) =>
    [...CampaignDetailsKeys.byCampaign(orgId, campaignId), "analytics"] as const,
};

export function useCampaignContents(orgId: string, campaignId: number) {
  return useQuery({
    queryKey: CampaignDetailsKeys.contents(orgId, campaignId),
    queryFn: () => CampaignDetailsService.listContents(campaignId, orgId),
    enabled: Boolean(orgId) && Boolean(campaignId),
  });
}

export function useCampaignDetailsAnalytics(orgId: string, campaignId: number) {
  return useQuery({
    queryKey: CampaignDetailsKeys.analytics(orgId, campaignId),
    queryFn: () => CampaignDetailsService.getAnalytics(campaignId, orgId),
    enabled: Boolean(orgId) && Boolean(campaignId),
  });
}

export function useCreateCampaignContent(orgId: string, campaignId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CampaignContentRequest) =>
      CampaignDetailsService.createContent(campaignId, orgId, input),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: CampaignDetailsKeys.byCampaign(orgId, campaignId),
      });
    },
  });
}

export function useUpdateCampaignContent(orgId: string, campaignId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      contentId,
      input,
    }: {
      contentId: number;
      input: CampaignContent;
    }) =>
      CampaignDetailsService.updateContent(contentId, orgId, input, campaignId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: CampaignDetailsKeys.byCampaign(orgId, campaignId),
      });
    },
  });
}

export function useUpdateCampaignContentStatus(
  orgId: string,
  campaignId: number,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      contentId,
      status,
    }: {
      contentId: number;
      status: ContentStatus;
    }) =>
      CampaignDetailsService.updateContentStatus(
        contentId,
        campaignId,
        orgId,
        status,
      ),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: CampaignDetailsKeys.byCampaign(orgId, campaignId),
      });
    },
  });
}

export function useConfirmCampaignContentCost(
  orgId: string,
  campaignId: number,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (contentId: number) =>
      CampaignDetailsService.confirmCost(contentId, campaignId, orgId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: CampaignDetailsKeys.byCampaign(orgId, campaignId),
      });
    },
  });
}