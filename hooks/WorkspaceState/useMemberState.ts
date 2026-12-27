import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { WorkspaceMemberService } from "@/services/workspaceServices/WorkspaceMemberService";
import type { OrgMember } from "@/types";

export const WorkspaceMemberKeys = {
  all: ["WorkSpaceMember"] as const,
  byOrg: (orgId: string) => [...WorkspaceMemberKeys.all, orgId] as const,
  byWorkSpace: (orgId: string, workspaceId: string | number) =>
    [...WorkspaceMemberKeys.byOrg(orgId), workspaceId] as const,
  list: (orgId: string, workspaceId: string | number) =>
    [...WorkspaceMemberKeys.byWorkSpace(orgId, workspaceId), "list"] as const,
};

export function useWorkspaceMembers(
  orgId: string,
  workspaceId: string | number,
) {
  return useQuery({
    queryKey: WorkspaceMemberKeys.list(orgId, workspaceId),
    queryFn: () => WorkspaceMemberService.list(orgId, workspaceId),
    enabled: Boolean(orgId) && Boolean(workspaceId),
  });
}

export function useCreateWorkspaceMember(
  orgId: string,
  workspaceId: string | number,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: OrgMember) =>
      WorkspaceMemberService.create(orgId, workspaceId, data),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: WorkspaceMemberKeys.byWorkSpace(orgId, workspaceId),
      });
    },
  });
}

export function useDeleteWorkspaceMember(
  orgId: string,
  workspaceId: string | number,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (memberId: string | number) =>
      WorkspaceMemberService.remove(orgId, workspaceId, memberId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: WorkspaceMemberKeys.byWorkSpace(orgId, workspaceId),
      });
    },
  });
}