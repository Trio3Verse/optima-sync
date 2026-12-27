"use client";

import React, { useState } from "react";
import Select from "@/components/ui/Select";
import {
  TaskPriority,
  TaskStatus,
  TaskType,
  priorityOptions,
  statusOptions,
} from "@/types/workspaceTypes";
import { OrgMember } from "@/types/organization";
import {
  useCreateTask,
  useUpdateTask,
} from "@/hooks/WorkspaceState/useTaskStore";

interface TaskFormProps {
  onSuccessClose?: () => void;
  members: OrgMember[];
  initialData?: TaskType | null;
  workSpaceId: string;
  orgId: string;
}

export default function TaskForm({
  onSuccessClose,
  members = [],
  initialData = null,
  workSpaceId,
  orgId,
}: TaskFormProps) {
  const numberWorkSpaceId = Number(workSpaceId);
  const createTaskMutation = useCreateTask(orgId, numberWorkSpaceId);
  const updateTaskMutation = useUpdateTask(orgId, numberWorkSpaceId);

  const [formData, setFormData] = useState({
    id: initialData?.id ?? null,
    title: initialData?.title ?? "",
    description: initialData?.description ?? "",
    priority: initialData?.priority ?? TaskPriority.medium,
    status: initialData?.status ?? TaskStatus.pending,
    organization_member_id: initialData?.organization_member_id ?? null,
  });

  const handleChange = (name: string, value: any) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const isSubmitting =
    createTaskMutation.isPending || updateTaskMutation.isPending;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const payload = {
      title: formData.title,
      description: formData.description,
      priority: formData.priority,
      status: formData.status,
      organization_member_id: formData.organization_member_id
        ? Number(formData.organization_member_id)
        : undefined,
      assigneeId: formData.organization_member_id
        ? Number(formData.organization_member_id)
        : undefined,
    };

    if (formData.id) {
      updateTaskMutation.mutate(
        { data: payload, taskId: formData.id },
        {
          onSuccess: () => {
            console.log("Updated Task");
            onSuccessClose?.();
          },
          onError: (error: any) => {
            console.error(error?.message || "Failed to update task");
          },
        },
      );
    } else {
      createTaskMutation.mutate(payload, {
        onSuccess: () => {
          console.log("Created Task", payload);
          onSuccessClose?.();
        },
        onError: (error: any) => {
          console.error(error?.message || "Failed to create task");
        },
      });
    }
  };
  const employeeOptions = members.map((m) => ({
    value: `${m.user?.name ?? "Unknown"}`,
    key: String(m.id),
  }));
  console.log("members:", members, "options:", employeeOptions);

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <label className="text-sm font-bold text-slate-700">Task Title</label>
        <input
          type="text"
          name="title"
          value={formData.title}
          onChange={(e) => handleChange("title", e.target.value)}
          placeholder="e.g. Review contract..."
          className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          required
        />
      </div>

      <div className="flex flex-col gap-2">
        <label className="text-sm font-bold text-slate-700">Description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={(e) => handleChange("description", e.target.value)}
          placeholder="Enter task description..."
          className="w-full border border-slate-200 rounded-lg px-4 py-2.5 text-sm outline-none focus:border-blue-500"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Select
          label="Priority"
          selectedValue={formData.priority}
          onChange={(value) => handleChange("priority", value)}
          placeholder="Select priority..."
          options={priorityOptions}
        />
        <Select
          label="Status"
          selectedValue={formData.status}
          onChange={(value) => handleChange("status", value)}
          placeholder="Select status..."
          options={statusOptions}
        />
      </div>

      <Select
        label="Assigned Employee"
        selectedValue={
          formData.organization_member_id
            ? String(formData.organization_member_id)
            : ""
        }
        onChange={(value) => handleChange("organization_member_id", value)}
        placeholder="Select employee..."
        options={employeeOptions}
      />

      <div className="flex items-center gap-3 pt-4 border-t border-slate-100 mt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-lg transition-colors cursor-pointer shadow-sm disabled:opacity-50"
        >
          {isSubmitting
            ? "Saving..."
            : initialData
              ? "Save Changes"
              : "Create Task"}
        </button>
        <button
          type="button"
          onClick={onSuccessClose}
          disabled={isSubmitting}
          className="px-6 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 text-sm font-bold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
