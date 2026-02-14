# Inventory Dashboard — Security Management Platform

A Next.js (App Router) application demonstrating a data-heavy inventory dashboard with 50,000+ simulated records, server-side pagination, accessible table markup, and optimized rendering.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Features

- **Inventory Dashboard** — Paginated table of 50k items with columns: ID, Name, Type, Status, Last Updated
- **Filtering & Sorting** — Search by name/ID, filter by Status and Type, sort by any column
- **Detail View** — Click any row to view item details (Server Component with SSR)
- **Keyboard Navigation** — Full keyboard support, skip links, focus management
- **Loading States** — Skeleton screens during data fetches
- **Accessible** — Semantic HTML, ARIA attributes, screen-reader announcements

## Project Structure

```
src/
  app/
    page.tsx              # Home page (Server Component, fetches initial data)
    layout.tsx            # Root layout with global styles
    globals.css           # Global styles, skip-link, focus indicators
    api/inventory/
      route.ts            # API route for paginated inventory data
    item/[id]/
      page.tsx            # Detail view (Server Component with SSR)
      page.module.css
  components/
    Dashboard.tsx         # Main client component (state, URL sync, data fetching)
    Filters.tsx           # Search + dropdown filters (debounced)
    InventoryTable.tsx    # Sortable data table with keyboard nav
    Pagination.tsx        # Page navigation with aria-current
    StatusBadge.tsx       # Accessible status indicator (color + icon)
    SkeletonTable.tsx     # Loading skeleton placeholder
  lib/
    data.ts               # Data generation + server-side filtering/sorting/pagination
  types/
    inventory.ts          # TypeScript interfaces
```

## Performance Decisions

### 1. Server-Side Pagination
The dataset contains 50,000 records but only 20 are sent to the browser per request. Filtering, sorting, and pagination are handled server-side (in the API route). This keeps network payloads small (~2KB per page) and DOM node count constant regardless of dataset size.

**Alternative considered:** Client-side pagination with all records loaded upfront. Rejected because downloading 50k records would take several seconds and consume significant browser memory.

### 2. React.memo on All Child Components
`InventoryTable`, `Filters`, `Pagination`, `StatusBadge`, and `SkeletonTable` are wrapped in `React.memo`. This prevents re-renders when the parent `Dashboard` component re-renders but the child's props haven't changed. For example, when typing in the search box, only the `Filters` component re-renders, not the entire table.

### 3. useCallback for Event Handlers
All event handlers passed to child components (`handleFiltersChange`, `handleSortChange`, `handlePageChange`) are wrapped in `useCallback`. Without this, new function references would be created on every render, causing memoized child components to re-render unnecessarily.

### 4. Debounced Search
The search input waits 300ms after the user stops typing before triggering an API call. Without debouncing, typing "firewall" would trigger 8 API calls (one per keystroke). With debouncing, it triggers 1 call after the user pauses.

### 5. URL-Based State
Filter state, sort order, and current page are stored in URL query parameters rather than React state. Benefits: bookmarkable filtered views, shareable URLs, browser back button works naturally, and SSR can read initial state from the URL.

### 6. Server Components for Detail View
The item detail page is a pure Server Component. It fetches data on the server and sends fully rendered HTML. Zero client-side JavaScript is needed for this page, resulting in the smallest possible bundle.

### 7. Deterministic Data Generation
Items are generated using a seeded pseudo-random function based on the item ID. This means any item can be generated on demand by its ID without storing the full dataset, and the detail page doesn't need to search through all 50k records.

## Accessibility Features

### Semantic HTML
- `<table>`, `<thead>`, `<th>`, `<tbody>`, `<tr>`, `<td>` for the data table (not divs)
- `<nav>` for pagination and breadcrumbs
- `<main>` for primary content
- `<article>`, `<dl>`, `<dt>`, `<dd>` for the detail view
- `<time>` element with `dateTime` attribute for dates
- `<label>` elements associated with all form inputs

### Keyboard Navigation
- **Tab** moves between interactive elements (filters, table headers, table rows, pagination)
- **Enter/Space** on a table row navigates to the detail view
- **Enter/Space** on column headers toggles sort direction
- **Skip link** appears on Tab to jump past navigation to main content
- All focus states have visible 2px blue outlines

### Screen Reader Support
- `aria-sort` on table headers announces current sort direction
- `aria-live="polite"` region announces filter result counts
- `aria-label` on all interactive elements (sort buttons, pagination, filter region)
- `aria-current="page"` on the active pagination button
- `aria-busy="true"` on skeleton loading states
- `role="status"` on empty state and status badges

### Color Independence
- Status badges use both color AND icons (WCAG 1.4.1): Active (checkmark), Inactive (circle), Maintenance (triangle), Retired (cross)

## Accessibility Testing Notes

To verify accessibility:

1. **Automated:** Run axe DevTools browser extension on the dashboard page. Expected: 0 critical/serious violations.
2. **Keyboard:** Navigate the entire app using only Tab, Enter, Space, and arrow keys. All features should be reachable and usable.
3. **Screen Reader:** Test with VoiceOver (Mac) or NVDA (Windows). Verify table structure, sort announcements, and filter result counts are read aloud.
4. **Lighthouse:** Run a Lighthouse accessibility audit. Target: 90+ score.

## Tech Stack

- **Next.js 16** (App Router)
- **TypeScript** (strict mode)
- **CSS Modules** (scoped styling, no UI framework dependency)
- **React 19** (functional components only)
