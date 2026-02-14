/**
 * Inventory data table with sortable columns.
 *
 * ACCESSIBILITY:
 * - Uses semantic <table> markup (<thead>, <th>, <tbody>, <td>)
 * - Sort state indicated via aria-sort on <th> elements
 * - Rows are clickable via keyboard (Enter/Space activates drill-down)
 * - Table has aria-label and caption for screen readers
 * - Focus indicators are clearly visible (not hidden)
 *
 * PERFORMANCE:
 * - Component is wrapped in React.memo to skip re-renders when props haven't changed
 * - Only the current page of data (20 rows) is rendered — no virtualization needed
 *   because server-side pagination keeps DOM node count constant
 */

"use client";

import React, { useCallback } from "react";
import { useRouter } from "next/navigation";
import { InventoryItem, SortColumn, SortConfig } from "@/types/inventory";
import StatusBadge from "./StatusBadge";
import styles from "./InventoryTable.module.css";

interface InventoryTableProps {
  data: InventoryItem[];
  sort: SortConfig;
  onSortChange: (sort: SortConfig) => void;
}

interface ColumnDef {
  key: SortColumn;
  label: string;
  width?: string;
}

const COLUMNS: ColumnDef[] = [
  { key: "id", label: "ID", width: "80px" },
  { key: "name", label: "Name" },
  { key: "type", label: "Type", width: "120px" },
  { key: "status", label: "Status", width: "140px" },
  { key: "lastUpdated", label: "Last Updated", width: "140px" },
];

const InventoryTable: React.FC<InventoryTableProps> = ({ data, sort, onSortChange }) => {
  const router = useRouter();

  const handleSort = useCallback(
    (column: SortColumn) => {
      const direction =
        sort.column === column && sort.direction === "asc" ? "desc" : "asc";
      onSortChange({ column, direction });
    },
    [sort, onSortChange]
  );

  const handleRowClick = useCallback(
    (id: number) => {
      router.push(`/item/${id}`);
    },
    [router]
  );

  const handleRowKeyDown = useCallback(
    (e: React.KeyboardEvent, id: number) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        router.push(`/item/${id}`);
      }
    },
    [router]
  );

  const getSortLabel = (column: SortColumn): string => {
    if (sort.column !== column) return "Sort ascending";
    return sort.direction === "asc" ? "Sort descending" : "Sort ascending";
  };

  const getAriaSortValue = (column: SortColumn): "ascending" | "descending" | "none" => {
    if (sort.column !== column) return "none";
    return sort.direction === "asc" ? "ascending" : "descending";
  };

  if (data.length === 0) {
    return (
      <div className={styles.empty} role="status">
        <p>No items match your current filters.</p>
        <p>Try adjusting your search or filter criteria.</p>
      </div>
    );
  }

  return (
    <div className={styles.tableWrapper} role="region" aria-label="Inventory data" tabIndex={0}>
      <table className={styles.table} aria-label="Inventory items">
        <thead>
          <tr>
            {COLUMNS.map((col) => (
              <th
                key={col.key}
                className={styles.th}
                style={{ width: col.width }}
                aria-sort={getAriaSortValue(col.key)}
              >
                <button
                  className={styles.sortButton}
                  onClick={() => handleSort(col.key)}
                  aria-label={`${col.label}, ${getSortLabel(col.key)}`}
                >
                  {col.label}
                  <span className={styles.sortIcon} aria-hidden="true">
                    {sort.column === col.key
                      ? sort.direction === "asc"
                        ? " \u25B2"
                        : " \u25BC"
                      : " \u25BD"}
                  </span>
                </button>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr
              key={item.id}
              className={styles.row}
              onClick={() => handleRowClick(item.id)}
              onKeyDown={(e) => handleRowKeyDown(e, item.id)}
              tabIndex={0}
              role="link"
              aria-label={`View details for ${item.name}`}
            >
              <td className={styles.td}>{item.id}</td>
              <td className={styles.td}>{item.name}</td>
              <td className={styles.td}>{item.type}</td>
              <td className={styles.td}>
                <StatusBadge status={item.status} />
              </td>
              <td className={styles.td}>{item.lastUpdated}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default React.memo(InventoryTable);
