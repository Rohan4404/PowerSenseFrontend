export const staticNotifications = [
  {
    alert_id: 1,
    machine_id: 32,
    machine_name: "Sperry Sound 130",
    alert_type: "HIGH_CURRENT",
    value: 52.4,
    max_threshold: 50,
    min_threshold: null,
    type: "CURRENT",
    status: "ACTIVE",
    created_at: "2025-06-24T10:30:00",
  },
  {
    alert_id: 2,
    machine_id: 28,
    machine_name: "Hydraulic Press A1",
    alert_type: "HIGH_POWER",
    value: 21500,
    max_threshold: 20000,
    min_threshold: null,
    type: "POWER",
    status: "ACTIVE",
    created_at: "2025-06-24T09:15:00",
  },
  {
    alert_id: 3,
    machine_id: 45,
    machine_name: "CNC Lathe 04",
    alert_type: "IDLE",
    value: 2.1,
    max_threshold: null,
    min_threshold: 5,
    type: "CURRENT",
    status: "ACTIVE",
    created_at: "2025-06-24T08:45:00",
  },
  {
    alert_id: 4,
    machine_id: 19,
    machine_name: "Injection Moulder B2",
    alert_type: "OFFLINE",
    value: 0,
    max_threshold: null,
    min_threshold: null,
    type: "CURRENT",
    status: "ACTIVE",
    created_at: "2025-06-23T22:10:00",
  },
  {
    alert_id: 5,
    machine_id: 32,
    machine_name: "Sperry Sound 130",
    alert_type: "HIGH_CURRENT",
    value: 51.8,
    max_threshold: 50,
    min_threshold: null,
    type: "CURRENT",
    status: "RESOLVED",
    created_at: "2025-06-23T16:20:00",
    resolved_at: "2025-06-23T17:05:00",
  },
  {
    alert_id: 6,
    machine_id: 41,
    machine_name: "Welding Unit W3",
    alert_type: "LOW_CURRENT",
    value: 1.2,
    max_threshold: null,
    min_threshold: 3,
    type: "CURRENT",
    status: "RESOLVED",
    created_at: "2025-06-23T14:00:00",
    resolved_at: "2025-06-23T14:30:00",
  },
  {
    alert_id: 7,
    machine_id: 28,
    machine_name: "Hydraulic Press A1",
    alert_type: "LOW_POWER",
    value: 800,
    max_threshold: null,
    min_threshold: 1500,
    type: "POWER",
    status: "RESOLVED",
    created_at: "2025-06-22T11:30:00",
    resolved_at: "2025-06-22T12:00:00",
  },
  {
    alert_id: 8,
    machine_id: 45,
    machine_name: "CNC Lathe 04",
    alert_type: "IDLE",
    value: 1.8,
    max_threshold: null,
    min_threshold: 5,
    type: "CURRENT",
    status: "RESOLVED",
    created_at: "2025-06-22T09:00:00",
    resolved_at: "2025-06-22T10:15:00",
  },
];

export const ALERT_CONFIG = {
  HIGH_CURRENT: {
    label: "High Current",
    color: "#FF4D4D",
    bg: "#FF4D4D20",
    border: "#FF4D4D50",
    icon: "⚡",
  },

  LOW_CURRENT: {
    label: "Low Current",
    color: "#19D3F3",
    bg: "#19D3F320",
    border: "#19D3F350",
    icon: "⬇️",
  },

  HIGH_POWER: {
    label: "High Power",
    color: "#FF8C42",
    bg: "#FF8C4220",
    border: "#FF8C4250",
    icon: "🔥",
  },

  LOW_POWER: {
    label: "Low Power",
    color: "#6B9FD4",
    bg: "#6B9FD420",
    border: "#6B9FD450",
    icon: "📉",
  },

  IDLE: {
    label: "Idle Machine",
    color: "#FFD166",
    bg: "#FFD16620",
    border: "#FFD16650",
    icon: "⏸",
  },

  OFFLINE: {
    label: "Offline",
    color: "#8899AA",
    bg: "#8899AA20",
    border: "#8899AA50",
    icon: "📴",
  },

  MACHINE_ACTIVE: {
    label: "Machine Active",
    color: "#22C55E",
    bg: "#22C55E20",
    border: "#22C55E50",
    icon: "🟢",
  },

  MACHINE_INACTIVE: {
    label: "Machine Inactive",
    color: "#EF4444",
    bg: "#EF444420",
    border: "#EF444450",
    icon: "🔴",
  },

  ONLINE: {
    label: "Machine Online",
    color: "#10B981",
    bg: "#10B98120",
    border: "#10B98150",
    icon: "🟢",
  },

  OFFLINE_MACHINE: {
    label: "Machine Offline",
    color: "#6B7280",
    bg: "#6B728020",
    border: "#6B728050",
    icon: "📴",
  },

  DEFAULT: {
    label: "Alert",
    color: "#19D3F3",
    bg: "#19D3F320",
    border: "#19D3F350",
    icon: "🔔",
  },
};

export const getAlertMessage = (notification) => {
  const { alert_type, value, max_threshold, min_threshold, machine_name } =
    notification;

  switch (alert_type) {
    case "HIGH_CURRENT":
      return `${machine_name} current (${value}A) exceeded max threshold of ${max_threshold}A`;
    case "LOW_CURRENT":
      return `${machine_name} current (${value}A) dropped below min threshold of ${min_threshold}A`;
    case "HIGH_POWER":
      return `${machine_name} power (${value}W) exceeded max threshold of ${max_threshold}W`;
    case "LOW_POWER":
      return `${machine_name} power (${value}W) dropped below min threshold of ${min_threshold}W`;
    case "IDLE":
      return `${machine_name} is idle — current (${value}A) below threshold of ${min_threshold}A`;
    case "OFFLINE":
      return `${machine_name} has gone offline — no sensor data received`;
    default:
      return `Alert triggered on ${machine_name}`;
  }
};

export const formatNotificationTime = (dateStr) => {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};
