/**
 * Core types for the Inventory Dashboard application.
 */

export type ItemStatus = "Active" | "Inactive" | "Maintenance" | "Retired";
export type ItemType = "Server" | "Database" | "Firewall" | "Router" | "Switch" | "Storage";

export interface InventoryItem {
  id: number;
  name: string;
  type: ItemType;
  status: ItemStatus;
  lastUpdated: string; // ISO date string
}

export interface InventoryFilters {
  search: string;
  status: ItemStatus | "All";
  type: ItemType | "All";
}

export type SortColumn = keyof InventoryItem;
export type SortDirection = "asc" | "desc";

export interface SortConfig {
  column: SortColumn;
  direction: SortDirection;
}

export interface PaginatedResult {
  data: InventoryItem[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
