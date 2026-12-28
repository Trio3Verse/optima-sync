"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  CampaignDetailsKeys,
  useCampaignContents,
  useConfirmCampaignContentCost,
  useUpdateCampaignContentStatus,
} from "@/hooks/CampaignsState/useCampaignDetailsState";
import type { CampaignContent, ContentStatus } from "@/types";

const COLUMNS: { id: ContentStatus; label: string }[] = [
  { id: "draft", label: "Draft" },
  { id: "in_review", label: "In Review" },
  { id: "approved", label: "Approved" },
  { id: "rejected", label: "Rejected" },
  { id: "published", label: "Published" },
];

function extractContents(raw: unknown): CampaignContent[] {
  const normalize = (list: CampaignContent[]) =>
    list.map((c) => ({ ...c, id: Number(c.id) }));

  if (Array.isArray(raw)) return normalize(raw as CampaignContent[]);

  if (raw && typeof raw === "object") {
    const obj = raw as { data?: unknown; items?: unknown };
    if (Array.isArray(obj.data)) return normalize(obj.data as CampaignContent[]);
    if (Array.isArray(obj.items)) return normalize(obj.items as CampaignContent[]);
    if (obj.data && typeof obj.data === "object" && "data" in obj.data) {
      const nested = (obj.data as { data?: unknown }).data;
      if (Array.isArray(nested)) return normalize(nested as CampaignContent[]);
    }
  }
  return [];
}

interface ContentKanbanProps {
  orgId: string;
  campaignId: number;
  initialContents?: CampaignContent[] | { data?: CampaignContent[] } | null;
}

export default function ContentKanban({
  orgId,
  campaignId,
  initialContents,
}: ContentKanbanProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const numericCampaignId = Number(campaignId);
  const contentsKey = CampaignDetailsKeys.contents(orgId, numericCampaignId);

  const { data: contentsQueryData } = useCampaignContents(
    orgId,
    numericCampaignId,
  );

  const contents =
    contentsQueryData !== undefined
      ? extractContents(contentsQueryData)
      : extractContents(initialContents);

  const updateContentsCache = (
    updater: (prev: CampaignContent[]) => CampaignContent[],
  ) => {
    queryClient.setQueryData(contentsKey, (old: unknown) => {
      const current =
        old !== undefined
          ? extractContents(old)
          : extractContents(contentsQueryData ?? initialContents);
      const next = updater(current);

      if (old && typeof old === "object" && !Array.isArray(old)) {
        const obj = old as { data?: unknown };
        if (Array.isArray(obj.data)) return { ...obj, data: next };
        if (obj.data && typeof obj.data === "object" && "data" in obj.data) {
          return {
            ...obj,
            data: { ...(obj.data as Record<string, unknown>), data: next },
          };
        }
      }
      return next;
    });
  };

  const updateStatusMutation = useUpdateCampaignContentStatus(
    orgId,
    numericCampaignId,
  );
  const confirmCostMutation = useConfirmCampaignContentCost(
    orgId,
    numericCampaignId,
  );

  const handleStatusChange = (contentId: number, newStatus: ContentStatus) => {
    updateStatusMutation.mutate(
      { contentId, status: newStatus },
      {
        onSuccess: () => {
          updateContentsCache((prev) =>
            prev.map((c) =>
              Number(c.id) === contentId
                ? { ...c, status: newStatus, published_at: c.published_at }
                : c,
            ),
          );
        },
        onError: (error: unknown) => {
          const message =
            error instanceof Error ? error.message : "Failed to update status";
          alert(message);
        },
      },
    );
  };

  const handleConfirmCost = (contentId: number) => {
    confirmCostMutation.mutate(contentId, {
      onSuccess: (res: unknown) => {
        const confirmedAt = new Date().toISOString();
        const data =
          res && typeof res === "object" && "data" in res
            ? (res as { data?: { cost?: number; cost_confirmed_at?: string } })
                .data
            : (res as { cost?: number; cost_confirmed_at?: string } | undefined);

        updateContentsCache((prev) =>
          prev.map((c) =>
            Number(c.id) === contentId
              ? {
                  ...c,
                  cost: data?.cost ?? c.cost,
                  cost_confirmed_at: data?.cost_confirmed_at ?? confirmedAt,
                }
              : c,
          ),
        );
      },
      onError: (error: unknown) => {
        const message =
          error instanceof Error ? error.message : "Failed to confirm cost";
        alert(message);
      },
    });
  };

  const handleCardClick = (contentId: number) => {
    router.push(
      `/${orgId}/dashboard/marketing/campaigns/${numericCampaignId}/content?contentId=${contentId}`,
    );
  };

  const isItemBusy = (contentId: number) =>
    (updateStatusMutation.isPending &&
      updateStatusMutation.variables?.contentId === contentId) ||
    (confirmCostMutation.isPending &&
      confirmCostMutation.variables === contentId);

  return (
    <div className="space-y-6" dir="ltr">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">
          Campaign Content Pipeline
        </h2>
        <Link
          href={`/${orgId}/dashboard/marketing/campaigns/${numericCampaignId}/content`}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-all shadow-sm"
        >
          + Add Content
        </Link>
      </div>

      <div className="w-full overflow-x-auto pb-4 scrollbar-thin scrollbar-thumb-gray-300">
        <div className="flex gap-6 min-w-[1800px]">
          {COLUMNS.map((col) => {
            const colContents = contents.filter((c) => c.status === col.id);
            return (
              <div
                key={col.id}
                className="flex-1 min-w-[260px] rounded-xl bg-gray-50 p-4 border border-gray-200 min-h-[500px]"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-700">{col.label}</h3>
                  <span className="rounded-full bg-gray-200 px-2.5 py-0.5 text-xs font-bold text-gray-700">
                    {colContents.length}
                  </span>
                </div>

                <div className="space-y-4">
                  {colContents.map((item) => {
                    const itemId = Number(item.id);
                    const busy = isItemBusy(itemId);
                    const confirmingThis =
                      confirmCostMutation.isPending &&
                      confirmCostMutation.variables === itemId;
                    return (
                      <div
                        key={itemId}
                        onClick={() => handleCardClick(itemId)}
                        className="rounded-lg bg-white p-4 shadow-sm border border-gray-200 space-y-3 cursor-pointer hover:border-blue-400 hover:shadow-md transition-all"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-semibold text-gray-900 text-sm">
                            {item.title}
                          </h4>
                          <span className="rounded bg-blue-50 px-2 py-0.5 text-[10px] font-medium text-blue-600">
                            {item.channel?.name || "no channel"}
                          </span>
                        </div>

                        <p className="text-xs text-gray-500 line-clamp-2">
                          {item.description}
                        </p>

                        <div
                          className="flex items-center justify-between pt-2 border-t text-xs"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <span className="font-medium text-gray-700">
                            ${item.cost || 0}
                          </span>

                          {item.cost_confirmed_at ? (
                            <span className="flex items-center gap-1 text-green-600 font-medium">
                              ✓ Confirmed
                            </span>
                          ) : (
                            <button
                              onClick={() => handleConfirmCost(itemId)}
                              disabled={busy}
                              className="rounded bg-amber-50 px-2 py-1 text-[11px] font-medium text-amber-700 hover:bg-amber-100 disabled:opacity-50"
                            >
                              {confirmingThis
                                ? "Confirming..."
                                : "Confirm Cost"}
                            </button>
                          )}
                        </div>

                        <div
                          className="pt-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <select
                            value={item.status}
                            onChange={(e) =>
                              handleStatusChange(
                                itemId,
                                e.target.value as ContentStatus,
                              )
                            }
                            disabled={busy}
                            className="w-full rounded border border-gray-200 p-1 text-xs outline-none bg-gray-50 font-medium"
                          >
                            <option value="draft">Move to Draft</option>
                            <option value="in_review">Move to In Review</option>
                            <option value="approved">Move to Approved</option>
                            <option value="rejected">Move to Rejected</option>
                            <option value="published">Move to Published</option>
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}