/**
 * Skeleton loading state for the inventory table.
 *
 * ACCESSIBILITY: aria-busy="true" tells screen readers that content
 * is loading. The visually-hidden text provides context for what's loading.
 */

import React from "react";
import styles from "./SkeletonTable.module.css";

interface SkeletonTableProps {
  rows?: number;
  columns?: number;
}

const SkeletonTable: React.FC<SkeletonTableProps> = ({
  rows = 10,
  columns = 5,
}) => {
  return (
    <div aria-busy="true" aria-label="Loading inventory data">
      <span className={styles.srOnly}>Loading inventory data, please wait...</span>
      <table className={styles.table}>
        <thead>
          <tr>
            {Array.from({ length: columns }, (_, i) => (
              <th key={i} className={styles.headerCell}>
                <div className={styles.skeleton} style={{ width: "60%" }} />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, ri) => (
            <tr key={ri}>
              {Array.from({ length: columns }, (_, ci) => (
                <td key={ci} className={styles.cell}>
                  <div
                    className={styles.skeleton}
                    style={{ width: `${50 + Math.random() * 40}%` }}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default React.memo(SkeletonTable);
