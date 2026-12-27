import { TaskType, TaskStatus, TaskPriority } from "@/types/workspaceTypes";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { WorkspaceTaskService } from "@/services/workspaceServices/WorkspaceTaskService";

export const WorkSpaceKeys = {
  all: ["WorkSpaceTask"] as const,
  byOrg: (orgId: string) => [...WorkSpaceKeys.all, orgId] as const,
  byWorkSpace: (orgId: string, workSpaceId: string | number) =>
    [...WorkSpaceKeys.byOrg(orgId), workSpaceId] as const,
  list: (orgId: string, workSpaceId: string | number) =>
    [...WorkSpaceKeys.byWorkSpace(orgId, workSpaceId), "list"] as const,
};

export  function useWorkSpaceTask(
  workspaceId: string | number,
  orgId: string,
) {
  return useQuery({
    queryKey: WorkSpaceKeys.list(orgId, workspaceId),
    queryFn: () => WorkspaceTaskService.list(orgId, workspaceId),
    enabled: Boolean(orgId) && Boolean(workspaceId),
  });
}

export function useCreateTask(orgId: string, workspaceId: string | number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (data: Omit<TaskType, "id"> & { assigneeId?: number }) =>
      WorkspaceTaskService.create(orgId, workspaceId, data),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: WorkSpaceKeys.byWorkSpace(orgId, workspaceId),
      });
    },
  });
}
export function useUpdateTask(orgId: string, workspaceId: string | number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      data,
      taskId,
    }: {
      data: Partial<TaskType> & { assigneeId?: string | number };
      taskId: string | number;
    }) => WorkspaceTaskService.update(orgId, workspaceId, data, taskId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: WorkSpaceKeys.byWorkSpace(orgId, workspaceId),
      });
    },
  });
}

export function useChangeAssignee(orgId: string, workspaceId: string | number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      taskId,
      memberId,
    }: {
      taskId: number;
      memberId: string | number;
    }) =>
      WorkspaceTaskService.changeAssignee(orgId, workspaceId, taskId, memberId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: WorkSpaceKeys.byWorkSpace(orgId, workspaceId),
      });
    },
  });
}

export function useChangeStatus(orgId: string, workspaceId: string | number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      taskId,
      status,
    }: {
      taskId: number;
      status: TaskStatus;
    }) => WorkspaceTaskService.changeStatus(orgId, workspaceId, taskId, status),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: WorkSpaceKeys.byWorkSpace(orgId, workspaceId),
      });
    },
  });
}

export function useDeleteTask(orgId: string, workspaceId: string | number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (taskId: string | number) =>
      WorkspaceTaskService.remove(orgId, workspaceId, taskId),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: WorkSpaceKeys.byWorkSpace(orgId, workspaceId),
      });
    },
  });
}

export function useChangeTaskPriority(
  orgId: string,
  workspaceId: string | number,
) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      taskId,
      priority,
    }: {
      taskId: number;
      priority: TaskPriority;
    }) =>
      WorkspaceTaskService.changePriority(orgId, workspaceId, taskId, priority),
    onSuccess: () => {
      qc.invalidateQueries({
        queryKey: WorkSpaceKeys.byWorkSpace(orgId, workspaceId),
      });
    },
  });
}