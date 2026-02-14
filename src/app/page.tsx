/**
 * Home page — Inventory Dashboard.
 *
 * This is a Server Component that fetches initial data and passes it
 * to the client-side Dashboard component. This gives us:
 * - Fast initial page load (SSR with data)
 * - SEO-friendly (content in initial HTML)
 * - Client-side interactivity for filtering/sorting/pagination
 */

import { Suspense } from "react";
import { getInventory } from "@/lib/data";
import Dashboard from "@/components/Dashboard";
import SkeletonTable from "@/components/SkeletonTable";

export const metadata = {
  title: "Inventory Dashboard — Security Management Platform",
  description: "Browse and manage security assets across your organization",
};

export default function HomePage() {
  // Fetch initial data server-side for fast first paint
  const initialData = getInventory(
    { search: "", status: "All", type: "All" },
    { column: "id", direction: "asc" },
    1,
    20
  );

  return (
    <main>
      {/* Skip navigation link for keyboard users */}
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div id="main-content">
        <Suspense fallback={<SkeletonTable rows={10} columns={5} />}>
          <Dashboard initialData={initialData} />
        </Suspense>
      </div>
    </main>
  );
}
