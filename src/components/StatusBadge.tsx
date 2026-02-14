/**
 * Status badge component with accessible color + icon pattern.
 *
 * ACCESSIBILITY: Status is conveyed through both color AND icon/text,
 * so colorblind users can still distinguish between statuses (WCAG 1.4.1).
 */

import React from "react";
import { ItemStatus } from "@/types/inventory";
import styles from "./StatusBadge.module.css";

interface StatusBadgeProps {
  status: ItemStatus;
}

const STATUS_CONFIG: Record<ItemStatus, { icon: string; className: string }> = {
  Active: { icon: "\u2713", className: styles.active },
  Inactive: { icon: "\u25CB", className: styles.inactive },
  Maintenance: { icon: "\u25B2", className: styles.maintenance },
  Retired: { icon: "\u2715", className: styles.retired },
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const config = STATUS_CONFIG[status];

  return (
    <span className={`${styles.badge} ${config.className}`} role="status">
      <span aria-hidden="true">{config.icon}</span>
      {" "}{status}
    </span>
  );
};

export default React.memo(StatusBadge);
