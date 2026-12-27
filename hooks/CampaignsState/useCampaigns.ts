import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { CampaignService } from "@/services/MarkitingServices/CampignService";
import type { GetEffectiveCampaignsParams } from "@/actions/CampaignsActions/campaigns";
import type { CampaignRequest } from "@/types";

export const CampaignKeys = {
  all: ["Campaign"] as const,
  byOrg: (orgId: string) => [...CampaignKeys.all, orgId] as const,
  byCampaign: (orgId: string, campaignId: number | string) =>
    [...CampaignKeys.byOrg(orgId), campaignId] as const,
  list: (orgId: string) => [...CampaignKeys.byOrg(orgId), "list"] as const,
  detail: (orgId: string, campaignId: number) =>
    [...CampaignKeys.byCampaign(orgId, campaignId), "detail"] as const,
  analytics: (orgId: string) =>
    [...CampaignKeys.byOrg(orgId), "analytics"] as const,
  effective: (orgId: string, params?: GetEffectiveCampaignsParams) =>
    [...CampaignKeys.byOrg(orgId), "effective", params ?? {}] as const,
  // ➕ جديد: مفتاح خاص بالنسخة المقسّمة إلى صفحات (شكل بياناتها مختلف عن effective)
  effectiveInfinite: (
    orgId: string,
    params?: Omit<GetEffectiveCampaignsParams, "page">,
  ) => [...CampaignKeys.byOrg(orgId), "effective-infinite", params ?? {}] as const,
};

export function useCampaigns(orgId: string) {
  return useQuery({
    queryKey: CampaignKeys.list(orgId),
    queryFn: () => CampaignService.list(orgId),
    enabled: Boolean(orgId),
  });
}

export function useCampaign(orgId: string, campaignId: number) {
  return useQuery({
    queryKey: CampaignKeys.detail(orgId, campaignId),
    queryFn: () => CampaignService.getById(campaignId, orgId),
    enabled: Boolean(orgId) && Boolean(campaignId),
  });
}

export function useMarketingAnalytics(orgId: string) {
  return useQuery({
    queryKey: CampaignKeys.analytics(orgId),
    queryFn: () => CampaignService.getAnalytics(orgId),
    enabled: Boolean(orgId),
  });
}

export function useEffectiveCampaigns(
  orgId: string,
  params?: GetEffectiveCampaignsParams,
) {
  return useQuery({
    queryKey: CampaignKeys.effective(orgId, params),
    queryFn: () => CampaignService.getEffective(orgId, params),
    enabled: Boolean(orgId),
  });
}


export function useInfiniteEffectiveCampaigns(
  orgId: string,
  params?: Omit<GetEffectiveCampaignsParams, "page">,
) {
  return useInfiniteQuery({
    queryKey: CampaignKeys.effectiveInfinite(orgId, params),
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      CampaignService.getEffective(orgId, { ...params, page: pageParam }),
    getNextPageParam: (lastPage: any) => {
      if (Array.isArray(lastPage)) return undefined;
      const meta = lastPage?.meta || {};
      const currentPage = meta.current_page || 1;
      const lastPageNum = meta.last_page || 1;
      return currentPage < lastPageNum ? currentPage + 1 : undefined;
    },
    enabled: Boolean(orgId),
  });
}

export function useCreateCampaign(orgId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CampaignRequest) =>
      CampaignService.create(input, orgId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: CampaignKeys.byOrg(orgId),
      });
    },
  });
}

export function useUpdateCampaign(orgId: string, campaignId: number | string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CampaignRequest) =>
      CampaignService.update(campaignId, input, orgId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: CampaignKeys.byOrg(orgId),
      });
    },
  });
}

export function useDeleteCampaign(orgId: string, campaignId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => CampaignService.remove(campaignId, orgId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: CampaignKeys.byOrg(orgId),
      });
    },
  });
}