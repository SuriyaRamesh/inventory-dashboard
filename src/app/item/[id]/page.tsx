/**
 * Detail View page — Server Component.
 *
 * This page uses SSR (Server Component) to fetch item data on the server.
 * Benefits:
 * - Data fetching happens on the server, not in the browser
 * - Page is SEO-friendly with proper metadata
 * - No client-side JavaScript needed for the initial render
 * - Fast first paint with all data present in HTML
 */

import { notFound } from "next/navigation";
import Link from "next/link";
import { getItemById } from "@/lib/data";
import StatusBadge from "@/components/StatusBadge";
import styles from "./page.module.css";

interface DetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: DetailPageProps) {
  const { id } = await params;
  const item = getItemById(Number(id));
  if (!item) return { title: "Item Not Found" };

  return {
    title: `${item.name} — Inventory Detail`,
    description: `Details for ${item.name} (${item.type}, ${item.status})`,
  };
}

export default async function DetailPage({ params }: DetailPageProps) {
  const { id } = await params;
  const item = getItemById(Number(id));

  if (!item) {
    notFound();
  }

  return (
    <main className={styles.container}>
      <nav aria-label="Breadcrumb" className={styles.breadcrumb}>
        <Link href="/" className={styles.backLink}>
          &#8592; Back to Inventory
        </Link>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{item.name}</span>
      </nav>

      <article className={styles.card}>
        <header className={styles.header}>
          <h1 className={styles.title}>{item.name}</h1>
          <StatusBadge status={item.status} />
        </header>

        <dl className={styles.details}>
          <div className={styles.detailRow}>
            <dt className={styles.label}>ID</dt>
            <dd className={styles.value}>{item.id}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.label}>Name</dt>
            <dd className={styles.value}>{item.name}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.label}>Type</dt>
            <dd className={styles.value}>{item.type}</dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.label}>Status</dt>
            <dd className={styles.value}>
              <StatusBadge status={item.status} />
            </dd>
          </div>
          <div className={styles.detailRow}>
            <dt className={styles.label}>Last Updated</dt>
            <dd className={styles.value}>
              <time dateTime={item.lastUpdated}>{item.lastUpdated}</time>
            </dd>
          </div>
        </dl>
      </article>
    </main>
  );
}
