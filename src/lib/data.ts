/**
 * Simulated data layer for 50,000+ inventory records.
 *
 * PERFORMANCE DECISION: Data is generated once and cached in memory.
 * In production, this would be replaced by API calls with server-side
 * pagination, filtering, and sorting handled by the database.
 *
 * We use a seeded approach so every record is deterministic and
 * the detail view can look up any item by ID without re-generating.
 */

import {
  InventoryItem,
  InventoryFilters,
  SortConfig,
  PaginatedResult,
  ItemStatus,
  ItemType,
} from "@/types/inventory";

const TOTAL_RECORDS = 50_000;

const STATUSES: ItemStatus[] = ["Active", "Inactive", "Maintenance", "Retired"];
const TYPES: ItemType[] = ["Server", "Database", "Firewall", "Router", "Switch", "Storage"];

const NAME_PREFIXES = ["web", "db", "fw", "rt", "sw", "nas", "app", "api", "cdn", "lb"];
const NAME_SUFFIXES = ["prod", "staging", "dev", "test", "dr", "backup"];

/**
 * Simple seeded pseudo-random number generator for deterministic data.
 */
function seededRandom(seed: number): number {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

/**
 * Generate a single inventory item based on its ID (deterministic).
 */
function generateItem(id: number): InventoryItem {
  const rand1 = seededRandom(id);
  const rand2 = seededRandom(id + TOTAL_RECORDS);
  const rand3 = seededRandom(id + TOTAL_RECORDS * 2);
  const rand4 = seededRandom(id + TOTAL_RECORDS * 3);

  const prefix = NAME_PREFIXES[Math.floor(rand1 * NAME_PREFIXES.length)];
  const suffix = NAME_SUFFIXES[Math.floor(rand2 * NAME_SUFFIXES.length)];
  const num = String(Math.floor(rand3 * 999) + 1).padStart(3, "0");

  // Generate a date within the last 365 days
  const daysAgo = Math.floor(rand4 * 365);
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);

  return {
    id,
    name: `${prefix}-${suffix}-${num}`,
    type: TYPES[Math.floor(rand1 * 10) % TYPES.length],
    status: STATUSES[Math.floor(rand2 * 10) % STATUSES.length],
    lastUpdated: date.toISOString().split("T")[0],
  };
}

// Generate all records once (cached in module scope)
let _cache: InventoryItem[] | null = null;

function getAllItems(): InventoryItem[] {
  if (!_cache) {
    _cache = Array.from({ length: TOTAL_RECORDS }, (_, i) => generateItem(i + 1));
  }
  return _cache;
}

/**
 * Get a single item by ID. Used by the detail page.
 */
export function getItemById(id: number): InventoryItem | undefined {
  if (id < 1 || id > TOTAL_RECORDS) return undefined;
  return generateItem(id);
}

/**
 * Fetch paginated, filtered, and sorted inventory data.
 *
 * PERFORMANCE DECISION: Filtering and sorting are done server-side
 * (in this simulation, in Node.js). The client only receives the
 * current page of results (default 20 rows), keeping payloads small.
 */
export function getInventory(
  filters: InventoryFilters,
  sort: SortConfig,
  page: number,
  pageSize: number = 20
): PaginatedResult {
  let items = getAllItems();

  // Apply filters
  if (filters.search) {
    const searchLower = filters.search.toLowerCase();
    items = items.filter(
      (item) =>
        item.name.toLowerCase().includes(searchLower) ||
        item.id.toString().includes(searchLower)
    );
  }

  if (filters.status !== "All") {
    items = items.filter((item) => item.status === filters.status);
  }

  if (filters.type !== "All") {
    items = items.filter((item) => item.type === filters.type);
  }

  // Apply sorting
  items = [...items].sort((a, b) => {
    const aVal = a[sort.column];
    const bVal = b[sort.column];

    if (typeof aVal === "number" && typeof bVal === "number") {
      return sort.direction === "asc" ? aVal - bVal : bVal - aVal;
    }

    const aStr = String(aVal);
    const bStr = String(bVal);
    const comparison = aStr.localeCompare(bStr);
    return sort.direction === "asc" ? comparison : -comparison;
  });

  // Apply pagination
  const total = items.length;
  const totalPages = Math.ceil(total / pageSize);
  const safePage = Math.min(Math.max(1, page), totalPages || 1);
  const start = (safePage - 1) * pageSize;
  const data = items.slice(start, start + pageSize);

  return {
    data,
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}
