"use client";

import axios from "axios";
import { useCallback, useEffect, useState } from "react";

import type { ApiResponse, PaginatedStamps, StampSort, StampType } from "@/types/index";

type UseStampsOptions = {
  initialStamps?: StampType[];
  initialPage?: number;
  initialLimit?: number;
  initialTotal?: number;
  initialSort?: StampSort;
  mine?: boolean;
};

export function useStamps(options: UseStampsOptions = {}) {
  const {
    initialStamps = [],
    initialPage = 1,
    initialLimit = 20,
    initialTotal = 0,
    initialSort = "newest",
    mine = false,
  } = options;

  const [stamps, setStamps] = useState<StampType[]>(initialStamps);
  const [page, setPage] = useState(initialPage);
  const [limit] = useState(initialLimit);
  const [total, setTotal] = useState(initialTotal);
  const [sort, setSort] = useState<StampSort>(initialSort);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStamps = useCallback(
    async (requestedPage = 1, requestedSort: StampSort = sort, append = false) => {
      setLoading(true);
      setError(null);

      try {
        const response = await axios.get<ApiResponse<PaginatedStamps>>("/api/stamps", {
          params: {
            page: requestedPage,
            limit,
            sort: requestedSort,
            mine,
          },
        });

        if (!response.data.success || !response.data.data) {
          throw new Error(response.data.error ?? "Unable to fetch stamps");
        }

        const payload = response.data.data;

        setStamps((current) =>
          append ? [...current, ...payload.stamps] : payload.stamps,
        );
        setPage(payload.page);
        setTotal(payload.total);
      } catch (caughtError) {
        const message =
          caughtError instanceof Error ? caughtError.message : "Unable to fetch stamps";
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [limit, mine, sort],
  );

  const refresh = useCallback(async () => {
    await fetchStamps(1, sort, false);
  }, [fetchStamps, sort]);

  const loadMore = useCallback(async () => {
    const nextPage = page + 1;
    const canLoadMore = stamps.length < total;

    if (!canLoadMore || loading) {
      return;
    }

    await fetchStamps(nextPage, sort, true);
  }, [fetchStamps, loading, page, sort, stamps.length, total]);

  const updateSort = useCallback(
    async (nextSort: StampSort) => {
      setSort(nextSort);
      await fetchStamps(1, nextSort, false);
    },
    [fetchStamps],
  );

  useEffect(() => {
    if (initialStamps.length === 0) {
      void fetchStamps(1, sort, false);
    }
  }, [fetchStamps, initialStamps.length, sort]);

  return {
    stamps,
    page,
    limit,
    total,
    sort,
    loading,
    error,
    refresh,
    loadMore,
    updateSort,
    setStamps,
  };
}
