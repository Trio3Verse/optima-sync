"use client";

import React from "react";
import { OrgMember } from "@/types/organization";
import {
  TaskPriority,
  TaskStatus,
  TaskType,
  priorityOptions,
  statusOptions,
} from "@/types/workspaceTypes";
import { Flag, User, Trash2, Pencil } from "lucide-react";
import { Model } from "../ui/Model";
import TaskForm from "./TaskForm";
import TruncatedText from "../ui/TruncatedText";
import Select from "../ui/Select";
import {
  useChangeAssignee,
  useChangeStatus,
  useChangeTaskPriority,
} from "@/hooks/WorkspaceState/useTaskStore";

interface TaskItemProps {
  task: TaskType;
  orgId: string;
  workspaceId: string;
  members: OrgMember[];
  onDelete: (task: TaskType) => void;
}

const priorityVarient: Record<TaskPriority, string> = {
  [TaskPriority.high]: "bg-red-50/50 text-red-700",
  [TaskPriority.medium]: "bg-yellow-50/50 border-yellow-200 text-yellow-700",
  [TaskPriority.low]: "bg-blue-50/50 text-blue-700",
};

const priorityIconVarient: Record<TaskPriority, string> = {
  [TaskPriority.high]: "text-red-700",
  [TaskPriority.medium]: "text-yellow-700",
  [TaskPriority.low]: "text-blue-700",
};

const TaskItem = ({
  task,
  members,
  orgId,
  workspaceId,
  onDelete,
}: TaskItemProps) => {
  const numberWorkspaceId = Number(workspaceId);

  const changeAssigneeMutation = useChangeAssignee(orgId, numberWorkspaceId);
  const changeStatusMutation = useChangeStatus(orgId, numberWorkspaceId);
  const changePriorityMutation = useChangeTaskPriority(
    orgId,
    numberWorkspaceId,
  );

  const currentPriority = task.priority ?? TaskPriority.low;
  const selectedPriorityTheme = priorityVarient[currentPriority];
  const selectedPriorityIconTheme = priorityIconVarient[currentPriority];

  const handlePriorityChange = (value: string) => {
    changePriorityMutation.mutate(
      {
        taskId: task.id,
        priority: value as TaskPriority,
      },
      {
        onSuccess: () => {
          console.log("Task priority updated");
        },
        onError: (error: any) => {
          console.error(error?.message || "Failed to update priority");
        },
      },
    );
  };
  const handleChangeStatus = (value: string) => {
    changeStatusMutation.mutate(
      { taskId: task.id, status: value as TaskStatus },
      {
        onSuccess: () => {
          console.log("Task Status Changed");
        },
        onError: () => {
          console.log("Failed to Change status");
        },
      },
    );
  };

  const handleChangeAssignee = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const memberId = e.target.value;
    if (!memberId) return;
    changeAssigneeMutation.mutate(
      { taskId: task.id, memberId },
      {
        onSuccess: () => {
          console.log("Task Assignee Changed");
        },
        onError: () => {
          console.log("Failed to Change  Assignee");
        },
      },
    );
  };
  return (
    <div className="flex flex-col bg-white w-full p-2 rounded">
      <div className="flex flex-row justify-between mb-2 items-center">
        <h3 className="font-bold">{task.title}</h3>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => onDelete(task)}
            className="text-slate-400 hover:text-red-600 p-1 rounded cursor-pointer transition"
            title="Delete Task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <Model
            isbackDropClose={true}
            buttonText={"Edit Task"}
            title={"Edit Task"}
            triggerButton={
              <button
                type="button"
                className="p-2 text-gray-500 hover:bg-gray-100 rounded-full"
              >
                <Pencil className="w-5 h-5" />
              </button>
            }
          >
            {(closeModal) => (
              <TaskForm
                orgId={orgId}
                workSpaceId={workspaceId}
                onSuccessClose={closeModal}
                members={members}
                initialData={task}
              />
            )}
          </Model>
        </div>
      </div>

      <div className="flex flex-col gap-3 pt-2">
        <div className="text-xs text-slate-500 leading-relaxed">
          <TruncatedText text={task.description} limit={65} />
        </div>

        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-slate-100">
          {/* قسم الأولوية */}
          <div className="flex items-center gap-1.5">
            <span
              className={`p-1.5 rounded-lg border flex items-center justify-center shrink-0 ${selectedPriorityTheme}`}
            >
              <Flag className={`w-3.5 h-3.5 ${selectedPriorityIconTheme}`} />
            </span>

            <div className="min-w-23.75">
              <Select
                options={priorityOptions}
                selectedValue={currentPriority}
                onChange={handlePriorityChange}
              />
            </div>
          </div>

          {/* قسم الحالة */}
          <div className="min-w-27.5">
            <Select
              options={statusOptions}
              selectedValue={task.status ?? TaskStatus.pending}
              onChange={handleChangeStatus}
            />
          </div>
        </div>
      </div>

      {/* قسم تعيين العضو */}
      <div className="flex flex-row items-center gap-2 bg-blue-50 text-blue-700 rounded p-1.5 mt-2">
        <User className="w-4 h-4 shrink-0" />
        <select
          value={task.organization_member_id ?? ""}
          disabled={changeAssigneeMutation.isPending}
          onChange={handleChangeAssignee}
          className="bg-transparent text-xs font-medium text-blue-700 outline-none w-full cursor-pointer disabled:opacity-50"
        >
          <option value="" disabled>
            Select assignee...
          </option>
          {members.map((member) => (
            <option
              key={member.id}
              value={member.user?.id ?? member.id}
              className="text-slate-800"
            >
              {member.user?.name ?? "Unknown"} ({member.role ?? "N/A"})
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default TaskItem;
