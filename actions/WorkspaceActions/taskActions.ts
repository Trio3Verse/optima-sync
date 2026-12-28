"use server";

import type { ApiResponse } from "@/lib/api/api-response";
import type { TaskStatus, TaskType, TaskPriority } from "@/types/workspaceTypes";
import { http } from "@/lib/api/clientV2";

function validateIds(
  orgId: string,
  workspaceId?: string | number,
  taskId?: string | number,
  requireTaskId = false,
) {
  if (!orgId) {
    return {
      success: false as const,
      status: 400,
      error: "Organization ID is missing.",
    };
  }
  if (!workspaceId) {
    return {
      success: false as const,
      status: 400,
      error: "Workspace ID is missing.",
    };
  }
  if (requireTaskId && !taskId) {
    return {
      success: false as const,
      status: 400,
      error: "Task ID is missing.",
    };
  }
  return undefined;
}

export async function CreateTask(
  orgId: string,
  workspaceId: string | number,
  formData: Omit<TaskType, "id"> & { assigneeId?: number },
): Promise<ApiResponse<TaskType>> {
  const invalid = validateIds(orgId, workspaceId);
  if (invalid) return invalid;

  return http<TaskType>(`/workspaces/${workspaceId}/tasks`, {
    method: "POST",
    headers: { "X-Organization-ID": orgId },
    body: formData,
  });
}

export async function UpdateTask(
  orgId: string,
  workspaceId: string | number,
  formData: any,
  taskId: string | number,
): Promise<ApiResponse<TaskType>> {
  const invalid = validateIds(orgId, workspaceId, taskId, true);
  if (invalid) return invalid;

  const payload = {
    title: formData.title,
    description: formData.description,
    priority: formData.priority,
    status: formData.status,
    assignee_id: formData.assigneeId ? Number(formData.assigneeId) : undefined,
  };

  return http<TaskType>(`/workspaces/${workspaceId}/tasks/${taskId}`, {
    method: "PATCH",
    headers: { "X-Organization-ID": orgId },
    body: payload,
  });
}

export async function DeleteTask(
  orgId: string,
  workspaceId: string | number,
  taskId: string | number,
): Promise<ApiResponse<void>> {
  const invalid = validateIds(orgId, workspaceId, taskId, true);
  if (invalid) return invalid;

  return http<void>(`/workspaces/${workspaceId}/tasks/${taskId}`, {
    method: "DELETE",
    headers: { "X-Organization-ID": orgId },
  });
}

export async function getTasks(
  orgId: string,
  workspaceId: string | number,
): Promise<ApiResponse<TaskType[]>> {
  const invalid = validateIds(orgId, workspaceId);
  if (invalid) return invalid;

  return http<TaskType[]>(`/workspaces/${workspaceId}/tasks`, {
    method: "GET",
    headers: { "X-Organization-ID": orgId },
  });
}

export async function ChangeStatus(
  orgId: string,
  workspaceId: string | number,
  taskId: number,
  status: TaskStatus,
): Promise<ApiResponse<TaskType>> {
  const invalid = validateIds(orgId, workspaceId, taskId, true);
  if (invalid) return invalid;

  return http<TaskType>(
    `/workspaces/${workspaceId}/tasks/${taskId}/change-status`,
    {
      method: "POST",
      headers: { "X-Organization-ID": orgId },
      body: { status },
    },
  );
}

export async function ChangeAssignee(
  orgId: string,
  workspaceId: string | number,
  taskId: number,
  memberId: string | number,
): Promise<ApiResponse<TaskType>> {
  const invalid = validateIds(orgId, workspaceId, taskId, true);
  if (invalid) return invalid;

  return http<TaskType>(
    `/workspaces/${workspaceId}/tasks/${taskId}/assign-to-member`,
    {
      method: "POST",
      headers: { "X-Organization-ID": orgId },
      body: { member_id: Number(memberId) },
    },
  );
}

export async function ChangePriority(
  orgId: string,
  workspaceId: string | number,
  taskId: number,
  priority: TaskPriority,
): Promise<ApiResponse<TaskType>> {
  const invalid = validateIds(orgId, workspaceId, taskId, true);
  if (invalid) return invalid;

  return http<TaskType>(
    `/workspaces/${workspaceId}/tasks/${taskId}/change-priority`,
    {
      method: "POST",
      headers: { "X-Organization-ID": orgId },
      body: { priority },
    },
  );
}