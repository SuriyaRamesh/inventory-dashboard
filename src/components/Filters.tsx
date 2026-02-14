/**
 * Filter controls for the inventory table.
 *
 * PERFORMANCE DECISION: Search input is debounced to avoid firing
 * a filter operation on every keystroke. We wait 300ms after the
 * user stops typing before applying the search.
 *
 * ACCESSIBILITY:
 * - All inputs have associated <label> elements
 * - Filter changes announced via aria-live region in parent
 * - Inputs are keyboard navigable by default (native HTML elements)
 */

"use client";

import React, { useState, useEffect, useCallback } from "react";
import { InventoryFilters, ItemStatus, ItemType } from "@/types/inventory";
import styles from "./Filters.module.css";

const STATUSES: (ItemStatus | "All")[] = ["All", "Active", "Inactive", "Maintenance", "Retired"];
const TYPES: (ItemType | "All")[] = ["All", "Server", "Database", "Firewall", "Router", "Switch", "Storage"];

interface FiltersProps {
  filters: InventoryFilters;
  onFiltersChange: (filters: InventoryFilters) => void;
}

const Filters: React.FC<FiltersProps> = ({ filters, onFiltersChange }) => {
  const [searchInput, setSearchInput] = useState(filters.search);

  // Debounce search input - wait 300ms after user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        onFiltersChange({ ...filters, search: searchInput });
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, filters, onFiltersChange]);

  const handleStatusChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onFiltersChange({ ...filters, status: e.target.value as ItemStatus | "All" });
    },
    [filters, onFiltersChange]
  );

  const handleTypeChange = useCallback(
    (e: React.ChangeEvent<HTMLSelectElement>) => {
      onFiltersChange({ ...filters, type: e.target.value as ItemType | "All" });
    },
    [filters, onFiltersChange]
  );

  const handleClear = useCallback(() => {
    setSearchInput("");
    onFiltersChange({ search: "", status: "All", type: "All" });
  }, [onFiltersChange]);

  const hasActiveFilters =
    filters.search || filters.status !== "All" || filters.type !== "All";

  return (
    <div className={styles.filters} role="search" aria-label="Filter inventory">
      <div className={styles.field}>
        <label htmlFor="search-input" className={styles.label}>
          Search
        </label>
        <input
          id="search-input"
          type="search"
          className={styles.input}
          placeholder="Search by name or ID..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          aria-describedby="search-hint"
        />
        <span id="search-hint" className={styles.srOnly}>
          Results update automatically as you type
        </span>
      </div>

      <div className={styles.field}>
        <label htmlFor="status-filter" className={styles.label}>
          Status
        </label>
        <select
          id="status-filter"
          className={styles.select}
          value={filters.status}
          onChange={handleStatusChange}
        >
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s === "All" ? "All Statuses" : s}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.field}>
        <label htmlFor="type-filter" className={styles.label}>
          Type
        </label>
        <select
          id="type-filter"
          className={styles.select}
          value={filters.type}
          onChange={handleTypeChange}
        >
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {t === "All" ? "All Types" : t}
            </option>
          ))}
        </select>
      </div>

      {hasActiveFilters && (
        <button
          className={styles.clearButton}
          onClick={handleClear}
          aria-label="Clear all filters"
        >
          Clear Filters
        </button>
      )}
    </div>
  );
};

export default React.memo(Filters);
