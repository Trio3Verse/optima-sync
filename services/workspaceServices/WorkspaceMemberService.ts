import { unwrap } from "@/lib/api/api-response";
import {
  createWorkspaceMember,
  deleteWorkspaceMember,
  getWorkspaceMembers,
} from "@/actions/WorkspaceActions/workspaceMember"; 
import type { OrgMember } from "@/types";

export const WorkspaceMemberService = {
  list: (orgId: string, workspaceId: string | number) =>
    unwrap(getWorkspaceMembers(orgId, workspaceId)),

  create: (
    orgId: string,
    workspaceId: string | number,
    input: OrgMember,
  ) => unwrap(createWorkspaceMember(orgId, workspaceId, input)),

  remove: (
    orgId: string,
    workspaceId: string | number,
    memberId: string | number,
  ) => unwrap(deleteWorkspaceMember(orgId, workspaceId, memberId)),
};