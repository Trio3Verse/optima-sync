"use server";

import { ApiResponse } from "@/lib/api/api-response";
import { http } from "@/lib/api/clientV2";
import {
  WorkSpace,
  WorkSpaceStatus,
  WorkspaseState,
} from "@/types/workspaceTypes";


export interface GetWorkspacesParams {
  status?: string;
  search?: string;
  deadline_from?: string;
  deadline_to?: string;
  sort?: string;
  direction?: string;
  per_page?: number;
}

/**
 * Fetch list of workspaces
 */
function validateIds(
  orgId: string,
  workspaceId?: string | number,
  requeridWorkSpaceId = false,
) {
  if (!orgId) {
    return {
      success: false as const,
      status: 400,
      error: "Organization ID is missing.",
    };
  }
  if (!workspaceId && requeridWorkSpaceId) {
    return {
      success: false as const,
      status: 400,
      error: "Workspace ID is missing.",
    };
  }

  return undefined;
}

export async function getWorkspaces(
  orgId?: string,
  params?: GetWorkspacesParams,
): Promise<ApiResponse<WorkSpace[]>> {
  const invalid = validateIds(orgId);
  if (invalid) return invalid;
  return http<WorkSpace[]>("/workspaces", {
    method: "GET",
    headers: { "X-Organization-ID": orgId },
  });
}
/**
 * Create a new workspace
 */
export async function createWorkspace(
  formData: WorkSpace,
  orgId?: string,
): Promise<ApiResponse<WorkSpace>> {
  const invalid = validateIds(orgId);
  if (invalid) return invalid;
  return http<WorkSpace>(`/workspaces`, {
    method: "POST",
    headers: { "X-Organization-ID": orgId },
    body: formData,
  });
}
/**
 * Update workspace
 */
export async function updateWorkspace(
  workspace_id: number,
  formData: WorkSpace,
  orgId?: string,
): Promise<ApiResponse<WorkSpace>> {
  const invalid = validateIds(orgId, workspace_id, true);
  if (invalid) return invalid;
  return http<WorkSpace>(`/workspaces/${workspace_id}`, {
    method: "PATCH",
    headers: { "X-Organization-ID": orgId },
    body: formData,
  });
}
/**
 * Delete workspace
 */
export async function deleteWorkspace(
  workspace_id: number,
  orgId?: string,
): Promise<ApiResponse<void>> {
  const invalid = validateIds(orgId, workspace_id, true);
  if (invalid) return invalid;
  return http<void>(`/workspaces/${workspace_id}`, {
    method: "DELETE",
    headers: { "X-Organization-ID": orgId },
  });
}

/**
 * Change workspace status workspace
 */
export async function changeWorkspaceStatus(
  workspace_id: string,
  status: WorkSpaceStatus,
  orgId?: string,
): Promise<ApiResponse<WorkSpaceStatus>> {
  const invalid = validateIds(orgId, workspace_id, true);
  if (invalid) return invalid;
  return http<WorkSpaceStatus>(`/workspaces/${workspace_id}`, {
    method: "PATCH",
    headers: { "X-Organization-ID": orgId },
    body: { status },
  });
}

export async function getWorkspacesStats(
  orgId?: string,
): Promise<ApiResponse<WorkspaseState>> {
  const invalid = validateIds(orgId);
  if (invalid) return invalid;
  return http<WorkspaseState>("/workspaces/stats", {
    method: "GET",
    headers: { "X-Organization-ID": orgId },
  });
}
