/**
 * Main dashboard client component.
 *
 * PERFORMANCE DECISIONS:
 * - useCallback wraps event handlers to maintain referential equality,
 *   preventing child components (wrapped in React.memo) from re-rendering
 *   when the parent re-renders.
 * - useMemo is used for derived state (like the summary text) to avoid
 *   recalculating on every render.
 * - Data fetching is done via server action (getInventory), keeping the
 *   heavy filtering/sorting logic server-side.
 *
 * STATE MANAGEMENT:
 * - Filters, sort, and page are stored in URL search params so users can
 *   bookmark and share filtered views, and the browser back button works.
 */

"use client";

import React, { useState, useCallback, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  InventoryFilters,
  SortConfig,
  PaginatedResult,
  ItemStatus,
  ItemType,
} from "@/types/inventory";
import Filters from "./Filters";
import InventoryTable from "./InventoryTable";
import Pagination from "./Pagination";
import SkeletonTable from "./SkeletonTable";
import styles from "./Dashboard.module.css";

interface DashboardProps {
  initialData: PaginatedResult;
}

const Dashboard: React.FC<DashboardProps> = ({ initialData }) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Parse state from URL
  const filters: InventoryFilters = useMemo(
    () => ({
      search: searchParams.get("search") || "",
      status: (searchParams.get("status") as ItemStatus | "All") || "All",
      type: (searchParams.get("type") as ItemType | "All") || "All",
    }),
    [searchParams]
  );

  const sort: SortConfig = useMemo(
    () => ({
      column: (searchParams.get("sortBy") as SortConfig["column"]) || "id",
      direction: (searchParams.get("order") as SortConfig["direction"]) || "asc",
    }),
    [searchParams]
  );

  const page = Number(searchParams.get("page")) || 1;

  const [data, setData] = useState<PaginatedResult>(initialData);
  const [isLoading, setIsLoading] = useState(false);

  // Fetch data when URL params change
  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        if (filters.search) params.set("search", filters.search);
        if (filters.status !== "All") params.set("status", filters.status);
        if (filters.type !== "All") params.set("type", filters.type);
        params.set("sortBy", sort.column);
        params.set("order", sort.direction);
        params.set("page", String(page));

        const res = await fetch(`/api/inventory?${params.toString()}`);
        const result = await res.json();

        if (!cancelled) {
          setData(result);
        }
      } catch (error) {
        console.error("Failed to fetch inventory:", error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [filters, sort, page]);

  // Update URL without full page reload
  const updateURL = useCallback(
    (newFilters: InventoryFilters, newSort: SortConfig, newPage: number) => {
      const params = new URLSearchParams();
      if (newFilters.search) params.set("search", newFilters.search);
      if (newFilters.status !== "All") params.set("status", newFilters.status);
      if (newFilters.type !== "All") params.set("type", newFilters.type);
      if (newSort.column !== "id") params.set("sortBy", newSort.column);
      if (newSort.direction !== "asc") params.set("order", newSort.direction);
      if (newPage > 1) params.set("page", String(newPage));

      const query = params.toString();
      router.push(query ? `/?${query}` : "/", { scroll: false });
    },
    [router]
  );

  const handleFiltersChange = useCallback(
    (newFilters: InventoryFilters) => {
      updateURL(newFilters, sort, 1); // Reset to page 1 on filter change
    },
    [sort, updateURL]
  );

  const handleSortChange = useCallback(
    (newSort: SortConfig) => {
      updateURL(filters, newSort, 1); // Reset to page 1 on sort change
    },
    [filters, updateURL]
  );

  const handlePageChange = useCallback(
    (newPage: number) => {
      updateURL(filters, sort, newPage);
    },
    [filters, sort, updateURL]
  );

  // Summary text for screen readers
  const summaryText = useMemo(() => {
    return `${data.total.toLocaleString()} items found`;
  }, [data.total]);

  return (
    <div className={styles.dashboard}>
      <div className={styles.header}>
        <h1 className={styles.title}>Inventory Dashboard</h1>
        <p className={styles.subtitle}>
          Security asset inventory — {data.total.toLocaleString()} total items
        </p>
      </div>

      <Filters filters={filters} onFiltersChange={handleFiltersChange} />

      {/* Live region for announcing filter/sort results to screen readers */}
      <div aria-live="polite" aria-atomic="true" className={styles.srOnly}>
        {summaryText}
      </div>

      {isLoading ? (
        <SkeletonTable rows={10} columns={5} />
      ) : (
        <>
          <InventoryTable data={data.data} sort={sort} onSortChange={handleSortChange} />
          {data.totalPages > 1 && (
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              total={data.total}
              pageSize={data.pageSize}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}
    </div>
  );
};

export default Dashboard;
