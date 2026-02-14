/**
 * API route for fetching paginated inventory data.
 *
 * In production, this would proxy to a real backend API.
 * Here it uses our simulated data layer to demonstrate
 * server-side filtering, sorting, and pagination.
 */

import { NextRequest, NextResponse } from "next/server";
import { getInventory } from "@/lib/data";
import { InventoryFilters, SortConfig, SortColumn } from "@/types/inventory";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;

  const filters: InventoryFilters = {
    search: searchParams.get("search") || "",
    status: (searchParams.get("status") as InventoryFilters["status"]) || "All",
    type: (searchParams.get("type") as InventoryFilters["type"]) || "All",
  };

  const sort: SortConfig = {
    column: (searchParams.get("sortBy") as SortColumn) || "id",
    direction: (searchParams.get("order") as "asc" | "desc") || "asc",
  };

  const page = Number(searchParams.get("page")) || 1;
  const pageSize = Math.min(Number(searchParams.get("pageSize")) || 20, 100);

  const result = getInventory(filters, sort, page, pageSize);

  return NextResponse.json(result);
}
