"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { workspaceScema, ZWorkspace } from "@/lib/validations/workspaceScema";
import { WorkSpace } from "@/types/workspaceTypes";

import { useCreateWorkSpace, useUpdateWorkSpace, useWorkSpace } from "@/hooks/WorkspaceState/WorkspaceState";
interface WorkSpaceFormProps {
  initialData?: WorkSpace;
  OrgId: string;
  onSuccessClose?: () => void;
}
const WorkspaceForm = ({
  initialData,
  OrgId,
  onSuccessClose,
}: WorkSpaceFormProps) => {

  console.log(initialData);
  const isEditMode = initialData ? true : false;
const addWorkspace = useCreateWorkSpace(OrgId);
  const updateWorkspace = useUpdateWorkSpace(OrgId, initialData?.id ?? 0);

  const {
    register,
    handleSubmit,
    formState: { errors},
  } = useForm<ZWorkspace>({
    resolver: zodResolver(workspaceScema),
    defaultValues: {
      name: initialData?.name ?? "",
      description: initialData?.description ?? "",
  deadline: initialData?.deadline
       ? new Date(initialData.deadline).toISOString().split("T")[0]
       : "",
    },
  });

  const onSuccess = async (data: ZWorkspace) => {
    if (isEditMode && initialData) {
     updateWorkspace.mutate(
        { ...initialData, ...data },
        {
          onSuccess: () => {
            console.log("Updated workspace");
           onSuccessClose?.();
          },
          onError: () => {
            console.log("Failed to update workspace");
          },
       },
      );
     }else {
addWorkspace.mutate(data as WorkSpace, {
        onSuccess: () => {
        console.log("created workspace response:", data);
          onSuccessClose?.();
       },
        onError: () => {
          console.log("Failed to create workspace");
        },
      });
    }

  };
const isSaving = addWorkspace.isPending || updateWorkspace.isPending;
  return (
    <div className="w-full p-2">
      <form
        onSubmit={handleSubmit(onSuccess)}
        className="flex flex-col w-full space-y-3"
      >
        <div>
          <label className="block text-base font-semibold text-gray-700 mb-1">
            Title:
          </label>
          <input
            type="text"
            {...register("name")}
            placeholder="e.g. employee task"
            className={`w-full border p-2.5 rounded-xl text-base focus:outline-none bg-white 
            `}
          />
          {errors.name && (
            <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>
          )}
        </div>
        <div>
          <label className="block text-base font-semibold text-gray-700 mb-1">
            Description
          </label>
          <textarea
            {...register("description")}
            rows={3}
            placeholder="Additional internal notes..."
            className={`w-full border p-2.5 rounded-xl text-base focus:outline-none bg-white resize-none`}
          />
          {errors.description && (
            <p className="text-red-500 text-xs mt-1">
              {errors.description.message}
            </p>
          )}
        </div>
        <div>
          <label className="block text-base font-semibold text-gray-700 mb-1">
            Due Date
          </label>
          <input
            {...register("deadline")}
            type="date"
            className="mt-1 w-full rounded-lg border border-gray-300 p-2.5 text-base outline-none focus:border-blue-500"
          />
          {errors.deadline && (
            <p className="text-red-500 text-xs mt-1">
              {errors.deadline.message}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={isSaving}
          className="w-full rounded-xl bg-blue-600 text-white p-2.5 font-semibold disabled:opacity-50"
        >
          {isSaving
            ? "Saving..."
            : isEditMode
              ? "Update Workspace"
              : "Create Workspace"}
        </button>
      </form>
    </div>
  );
};

export default WorkspaceForm;
