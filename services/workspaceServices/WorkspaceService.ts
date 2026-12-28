import {
  changeWorkspaceStatus,
  createWorkspace,
  deleteWorkspace,
  getWorkspaces,
  GetWorkspacesParams,
  getWorkspacesStats,
  updateWorkspace,
} from "@/actions/WorkspaceActions/workspaceActions";
import { ApiResponse, unwrap } from "@/lib/api/api-response";
import { WorkSpace, WorkSpaceStatus } from "@/types/workspaceTypes";

// async function unwrapNwsted<T>(request:Promise <ApiResponse<unknown>>):Promise<T>{
//   const response = await request;
//   const firstLevel = unwrap(response as ApiResponse<T>);

//   if (
//     firstLevel &&
//     typeof firstLevel === "object" &&
//     "data" in firstLevel &&
//     firstLevel.data !== undefined
//   ) {
//     return firstLevel.data as T;
//   }

//   return firstLevel as T;
// }
export const WorkspaceService = {
  list: (orgId: string, params: GetWorkspacesParams) =>
    unwrap(getWorkspaces(orgId, params)),
  create: (input: WorkSpace, orgId: string) => createWorkspace(input, orgId),
  update: (workspaceId: number, input: WorkSpace, orgId: string) =>
    updateWorkspace(workspaceId, input, orgId),
  remove: (workspaceId: number, orgId: string) =>
    unwrap(deleteWorkspace(workspaceId, orgId)),
  ChangeStatus: (workspaceId: string, status: WorkSpaceStatus, orgId: string) =>
    unwrap(changeWorkspaceStatus(workspaceId, status, orgId)),
  getStats: (orgId: string) => unwrap(getWorkspacesStats(orgId)),
};
