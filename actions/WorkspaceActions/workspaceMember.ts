"use server";
import type { ApiResponse } from "@/lib/api/api-response";
import { http } from "@/lib/api/clientV2";

import { OrgMember } from "@/types";
function validateIds(
  orgId: string,
  workspaceId?: string | number,
  memberId?: string | number,
  requireMemberId = false,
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
  if (requireMemberId && !memberId) {
    return {
      success: false as const,
      status: 400,
      error: "Member ID is missing.",
    };
  }
  return undefined;
}

export async function createWorkspaceMember(
  orgId: string,
  workspaceId: string | number,
  formData: OrgMember,
): Promise<ApiResponse<OrgMember>> {
  const invalid = validateIds(orgId, workspaceId);
  if (invalid) return invalid;

  const payload = { member_id: String(formData.user.id) };
  console.log("create member payload:", JSON.stringify(payload), {
    orgId,
    workspaceId,
  });
  return http<OrgMember>(`/workspaces/${workspaceId}/members`, {
    method: "POST",
    headers: { "X-Organization-ID": orgId },
    body: payload,
  });
}

export async function deleteWorkspaceMember(
  orgId: string,
  workspaceId: string | number,
  memberId: string | number,
) {
  const invalid = validateIds(orgId, workspaceId, memberId, true);
  if (invalid) return invalid;
  return http<void>(`/workspaces/${workspaceId}/members/${memberId}`, {
    method: "DELETE",
    headers: { "X-Organization-ID": orgId },
  });
}

export async function getWorkspaceMembers(
  orgId: string,
  workspaceId: string | number,
): Promise<ApiResponse<OrgMember[]>> {
  const invalid = validateIds(orgId, workspaceId);
  if (invalid) return invalid;
  return http(`/workspaces/${workspaceId}/members`, {
    method: "GET",
    headers: { "X-Organization-ID": orgId },
  });
}
