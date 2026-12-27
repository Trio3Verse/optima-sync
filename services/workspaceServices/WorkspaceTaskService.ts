import { unwrap } from "@/lib/api/api-response";
import {
  CreateTask,
  UpdateTask,
  DeleteTask,
  getTasks,
  ChangeAssignee,
  ChangeStatus,
  ChangePriority,
} from "@/actions/WorkspaceActions/taskActions";
import type {
  TaskType,
  TaskStatus,
  TaskPriority,
} from "@/types/workspaceTypes";

export const WorkspaceTaskService = {
  list: (orgId: string, workspaceId: string | number) =>
    unwrap(getTasks(orgId, workspaceId)),

create: (
  orgId: string,
  workspaceId: string | number,
  input: Omit<TaskType, "id"> & { assigneeId?: number },
) => unwrap(CreateTask(orgId, workspaceId, input)),

  update: (
    orgId: string,
    workspaceId: string | number,
    input: Partial<TaskType> & { assigneeId?: string | number },
    taskId: string | number,
  ) => unwrap(UpdateTask(orgId, workspaceId, input, taskId)),

  remove: (
    orgId: string,
    workspaceId: string | number,
    taskId: string | number,
  ) => unwrap(DeleteTask(orgId, workspaceId, taskId)),

  changeStatus: (
    orgId: string,
    workspaceId: string | number,
    taskId: number,
    status: TaskStatus,
  ) => unwrap(ChangeStatus(orgId, workspaceId, taskId, status)),

  changeAssignee: (
    orgId: string,
    workspaceId: string | number,
    taskId: number,
    memberId: string | number,
  ) => unwrap(ChangeAssignee(orgId, workspaceId, taskId, memberId)),

  changePriority: (
    orgId: string,
    workspaceId: string | number,
    taskId: number,
    priority: TaskPriority,
  ) => unwrap(ChangePriority(orgId, workspaceId, taskId, priority)),
};