"use client";
import ProgressBar from "@/components/ui/ProgressBar";
import WorkspaceStateCard from "@/components/WorkspaceComponent/WorkspaceStateCard";
import FilterItem from "@/components/WorkspaceComponent/FilterItem";
import WorkspaceItemCard from "@/components/WorkspaceComponent/WorkspaceItemCard";
import {
  WorkSpace,
  WorkSpaceFilter,
  WorkSpaceStatus,
  WorkspaseState,
} from "@/types/workspaceTypes";
import { Model } from "@/components/ui/Model";
import WorkspaceForm from "@/components/WorkspaceComponent/WorkspaceForm";
import { use, useState } from "react";
import LoadingCard from "@/components/ui/LoadingCard";
import {
  useGetWorkspacesStats,
  useWorkSpace,
} from "@/hooks/WorkspaceState/WorkspaceState";

const workspaceFilters = Object.entries(WorkSpaceFilter).map(([key, value]) => {
  return { key: key, value: value };
});
interface WorkspacePageProps {
  params: Promise<{ OrgId: string; workSpaceId: string }>;
}

const Workspace = ({ params }: WorkspacePageProps) => {
  const { OrgId: orgId } = use(params);

  const [selectedStatus, setSelectedStatus] = useState<string>(
    WorkSpaceFilter.all,
  );

  const { data: workspaceStats } = useGetWorkspacesStats(orgId);
  const { data: workspaces, isError, error, isLoading } = useWorkSpace(orgId);

  const statsData: WorkspaseState | undefined =
    (workspaceStats as any)?.data ?? workspaceStats;

  const Stat: WorkspaseState = statsData || {
    all_tasks: 0,
    completed_tasks: 0,
    workspace_per_status: [],
  };

  const allTasks = Number(Stat.all_tasks) || 0;
  const completedTasks = Number(Stat.completed_tasks) || 0;
  const percent = allTasks > 0 ? (completedTasks / allTasks) * 100 : 0;
  console.log({ statsData, Stat, percent });

  if (isError) return <div className="">{error.message}</div>;
  const workspaceList: WorkSpace[] = Array.isArray(workspaces)
    ? workspaces
    : Array.isArray((workspaces as any)?.data)
      ? (workspaces as any).data
      : [];

  return (
    <div className="w-full p-2">
      <div className="flex flex-row justify-between">
        <h2 className="text-2xl font-bold ">Workspace</h2>
        <Model
          isbackDropClose={false}
          title="Add New Workspace"
          buttonText="Add New Workspace"
        >
          {(closeModal) => (
            <WorkspaceForm OrgId={orgId} onSuccessClose={closeModal} />
          )}
        </Model>
      </div>
      <hr className="my-5" />
      <div className="w-full flex flex-row justify-between gap-5">
        <WorkspaceStateCard
          color="blue"
          title="completed"
          value={Stat.workspace_per_status?.[WorkSpaceStatus.completed] ?? 0}
        />
        <WorkspaceStateCard
          color="green"
          title="active"
          value={Stat.workspace_per_status?.[WorkSpaceStatus.active] ?? 0}
        />
        <WorkspaceStateCard
          color="red"
          title="archived"
          value={Stat.workspace_per_status?.[WorkSpaceStatus.archived] ?? 0}
        />
      </div>
      <ProgressBar value={percent} />
          
      <div className="flex flex-row justify-between gap-6">
        {workspaceFilters.map((value, index) => {
          return (
            <FilterItem
              key={index}
              title={value.value}
              value={value.value}
              name="filter"
              selectedValue={selectedStatus}
              onSelect={(val) => setSelectedStatus(val)}
            />
          );
        })}
      </div>

      <div className="w-full space-y-4 mt-5">
        {isLoading && <LoadingCard title="workspaces" />}
        {workspaceList &&
          workspaceList.map((workspace, index) => {
            return (
              <WorkspaceItemCard
                key={index}
                link={`/${orgId}/dashboard/workspace/${workspace.id}/tasks`}
                workspace={workspace}
                limit={workspace.limit}
                OrgId={orgId}
                onSubmit={() => {}}
              />
            );
          })}
      </div>
    </div>
  );
};

export default Workspace;
