import { WorkspaceService } from "@/services/workspaceServices/WorkspaceService";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GetWorkspacesParams } from "../../actions/WorkspaceActions/workspaceActions";
import { WorkSpace, WorkSpaceStatus } from "@/types/workspaceTypes";

export const WorkSpaceKeys = {
  all: ["WorkSpace"] as const,
  byOrg: (orgId: string) => [...WorkSpaceKeys.all, orgId] as const,
  byWorkSpace: (orgId: string, workspaceId: number) =>
    [...WorkSpaceKeys.byOrg(orgId), workspaceId] as const,
  list: (orgId: string, params?: GetWorkspacesParams) =>
    [...WorkSpaceKeys.byOrg(orgId), "list", params ?? {}] as const,
  stats: (orgId: string) => [...WorkSpaceKeys.byOrg(orgId), "stats"] as const,
};

export function useWorkSpace(orgId: string, params?: GetWorkspacesParams) {
  return useQuery({
    queryKey: WorkSpaceKeys.list(orgId, params),
    queryFn: () => WorkspaceService.list(orgId, params),
    enabled: Boolean(orgId),
  });
}
export function useCreateWorkSpace(orgId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: WorkSpace) =>
      WorkspaceService.create(input, orgId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: WorkSpaceKeys.byOrg(orgId),
      });
    },
  });
}

export function useUpdateWorkSpace(orgId: string, workspaceId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: WorkSpace) =>
      WorkspaceService.update(workspaceId, input, orgId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: WorkSpaceKeys.byOrg(orgId),
      });
    },
  });
}
export function useDeleteWorkSpace(orgId: string, workspaceId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => WorkspaceService.remove(workspaceId, orgId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: WorkSpaceKeys.byOrg(orgId),
      });
    },
  });
}
export function useChangeStatusWorkSpace(orgId: string, workspaceId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (status: WorkSpaceStatus) =>
      WorkspaceService.ChangeStatus(String(workspaceId), status, orgId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: WorkSpaceKeys.byOrg(orgId),
      });
    },
  });
}
export function useGetWorkspacesStats(orgId: string) {
  return useQuery({
    queryKey: WorkSpaceKeys.stats(orgId),
    queryFn: () => WorkspaceService.getStats(orgId),
    enabled: Boolean(orgId),
  });
}
