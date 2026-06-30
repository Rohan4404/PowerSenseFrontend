import React, { useEffect, useMemo, useState } from "react";
import { IoMdClose } from "react-icons/io";
// import {
//   staticNotifications,
//   ALERT_CONFIG,
//   getAlertMessage,
//   formatNotificationTime,
// } from "../../data/staticNotifications";
import {
  ALERT_CONFIG,
  formatNotificationTime,
} from "../../data/staticNotifications";
import { useSensorSocket } from "../../socket/useSensorSocket";

const FILTERS = [
  "All",
  "High Current",
  "Low Current",
  "Machine Active",
  "Machine Inactive",
];

function NotificationSidebar({ isOpen, onClose }) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isVisible, setIsVisible] = useState(false);
  const [filter, setFilter] = useState("All");
  const clientId = sessionStorage.getItem("clientId");
  const { alerts, page, totalPages, nextPage, previousPage } = useSensorSocket(
    null,
    null,
    clientId,
  );

  console.log("alets is in not", alerts);

  useEffect(() => {
    if (isOpen) {
      setShouldRender(true);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => setIsVisible(true));
      });
    } else {
      setIsVisible(false);
      const timer = setTimeout(() => setShouldRender(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const filteredNotifications = useMemo(() => {
    switch (filter) {
      case "High Current":
        return alerts.filter((a) => a.alert_type === "HIGH_CURRENT");

      case "Low Current":
        return alerts.filter((a) => a.alert_type === "LOW_CURRENT");

      case "Machine Active":
        return alerts.filter(
          (a) => a.alert_type === "MACHINE_ACTIVE" || a.alert_type === "ONLINE",
        );

      case "Machine Inactive":
        return alerts.filter(
          (a) =>
            a.alert_type === "MACHINE_INACTIVE" ||
            a.alert_type === "OFFLINE" ||
            a.alert_type === "OFFLINE_MACHINE",
        );

      default:
        return alerts;
    }
  }, [alerts, filter]);

  const activeCount = alerts.length;

  if (!shouldRender) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`
          fixed inset-0 bg-black/60 z-[60]
          transition-opacity duration-300 ease-out
          ${isVisible ? "opacity-100" : "opacity-0"}
        `}
        onClick={onClose}
      />

      {/* Right sidebar panel */}
      <div
        className={`
          fixed top-0 right-0 h-full z-[70]
          w-[92vw] max-w-[440px]
          bg-[#060D1A]
          border-l border-[#2D4E61]
          shadow-[-8px_0_32px_rgba(0,0,0,0.45)]
          flex flex-col
          transition-transform duration-300 ease-out
          ${isVisible ? "translate-x-0" : "translate-x-full"}
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-[1.2vw] py-[2vh] border-b border-[#2D4E61] shrink-0">
          <div>
            <h2 className="text-[1.1rem] lg:text-[1.3vw] font-semibold text-white">
              Notifications
            </h2>
            <p className="text-[0.85rem] lg:text-[1vw] text-white/60 mt-[0.3vh]">
              {activeCount} {filter === "All" ? "" : filter.toLowerCase()} alert
              {activeCount !== 1 ? "s" : ""}
            </p>
          </div>

          <button
            onClick={onClose}
            aria-label="Close notifications"
            className="
              w-[36px] h-[36px]
              lg:w-[2.2vw] lg:h-[2.2vw]
              min-w-[36px] min-h-[36px]
              rounded-full
              border border-[#2D4E61]
              bg-[#132D3A80]
              flex items-center justify-center
              text-white/80
              hover:bg-[#276C85]
              hover:border-[#19D3F3]
              hover:text-white
              transition
            "
          >
            <IoMdClose className="text-[1.25rem] lg:text-[1.2vw]" />
          </button>
        </div>

        {/* Filter tabs */}
        <div
          className="
    flex
    gap-3
    px-4
    py-3
    border-b border-[#2D4E61]
    shrink-0
    overflow-x-auto
    whitespace-nowrap
    scrollbar-hide
  "
        >
          {FILTERS.map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`
                px-[0.6vw] py-[0.2vh]
              
                text-[0.8rem] lg:text-[0.8vw]
                rounded-full border transition
                ${
                  filter === tab
                    ? "bg-gradient-to-b from-[#276C85] to-[#10C2BD] border-[#19D3F3] text-white"
                    : "bg-[#132D3A80] border-[#2D4E61] text-white/70 hover:border-[#19D3F3] hover:text-white"
                }
              `}
            >
              {tab}
              {tab !== "All" && (
                <span className="ml-[0.3rem] inline-flex items-center justify-center min-w-[18px] h-[18px] px-[5px] rounded-full bg-[#FF4D4D] text-[10px] text-white">
                  {
                    {
                      "High Current": alerts.filter(
                        (a) => a.alert_type === "HIGH_CURRENT",
                      ).length,

                      "Low Current": alerts.filter(
                        (a) => a.alert_type === "LOW_CURRENT",
                      ).length,

                      "Machine Active": alerts.filter(
                        (a) =>
                          a.alert_type === "MACHINE_ACTIVE" ||
                          a.alert_type === "ONLINE",
                      ).length,

                      "Machine Inactive": alerts.filter(
                        (a) =>
                          a.alert_type === "MACHINE_INACTIVE" ||
                          a.alert_type === "OFFLINE" ||
                          a.alert_type === "OFFLINE_MACHINE",
                      ).length,
                    }[tab]
                  }
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Notification list */}
        <div className="flex-1 overflow-y-auto px-[1.2vw] py-[1.5vh] flex flex-col gap-[1.2vh]">
          {filteredNotifications.length === 0 ? (
            <div className="flex justify-center items-center h-[25vh] bg-[#132D3A80] border border-[#2D4E61] rounded-[0.6rem]">
              <p className="text-[0.9rem] text-white/70">
                No notifications found
              </p>
            </div>
          ) : (
            filteredNotifications.map((notification, index) => {
              const config =
                ALERT_CONFIG[notification.alert_type] || ALERT_CONFIG.DEFAULT;
              const isActive = true;

              return (
                <div
                  key={`${notification.machine_id}-${notification.timestamp}-${index}`}
                  className={`
                    flex items-start gap-[0.8rem]
                    p-[0.9rem]
                    bg-[#132D3A80]
                    border border-[#2D4E61]
                    rounded-[0.4vh]
                    hover:border-[#19D3F3]
                    transition
                    ${isActive ? "border-l-[3px] border-l-[#19D3F3]" : "opacity-80"}
                  `}
                >
                  <div
                    className="flex-shrink-0 w-[40px] h-[40px] rounded-full flex items-center justify-center text-[1rem]"
                    style={{
                      backgroundColor: config.bg,
                      border: `1px solid ${config.border}`,
                      color: config.color,
                    }}
                  >
                    {config.icon}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-[0.4rem] mb-[0.3rem]">
                      <span
                        className="text-[0.72rem] font-medium px-[0.5rem] py-[0.1rem] rounded-full"
                        style={{
                          backgroundColor: config.bg,
                          color: config.color,
                          border: `1px solid ${config.border}`,
                        }}
                      >
                        {config.label}
                      </span>

                      <span
                        className={`text-[0.68rem] px-[0.4rem] py-[0.1rem] rounded-full ${
                          isActive
                            ? "bg-[#FF4D4D20] text-[#FF4D4D] border border-[#FF4D4D50]"
                            : "bg-[#10C2BD20] text-[#10C2BD] border border-[#10C2BD50]"
                        }`}
                      >
                        ACTIVE
                      </span>
                    </div>

                    <p className="text-[0.88rem] text-white font-medium mb-[0.2rem]">
                      {notification.machine_name}
                    </p>

                    <p className="text-[0.8rem] text-white/70 leading-relaxed">
                      {notification.message}
                    </p>

                    <div className="flex flex-wrap items-center gap-[0.6rem] mt-[0.5rem] text-[0.72rem] text-white/50">
                      <span>
                        {formatNotificationTime(notification.timestamp)}
                      </span>
                    </div>
                  </div>

                  {(notification.current != null ||
                    notification.power != null) && (
                    <div className="flex-shrink-0 text-right">
                      {(() => {
                        const current = Number(
                          notification.current ?? notification.value ?? 0,
                        );

                        // Don't show Current/Power if current is 0 or invalid
                        if (!current) return null;

                        const powerFactor = 0.8;
                        const powerKW =
                          (1.732 * current * 440 * powerFactor) / 1000;

                        return (
                          <>
                            <p className="text-[0.9rem] font-semibold text-[#19D3F3]">
                              {current.toFixed(2)} A
                            </p>

                            <p className="text-[0.75rem] text-white/60">
                              {powerKW.toFixed(2)} kW
                            </p>
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
        <div className="border-t border-[#2D4E61] px-4 py-3 flex items-center justify-between">
          <button
            disabled={page === 1}
            onClick={previousPage}
            className="px-4 py-2 rounded bg-[#132D3A] text-white disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-white text-sm">
            Page {page} of {totalPages}
          </span>

          <button
            disabled={page === totalPages}
            onClick={nextPage}
            className="px-4 py-2 rounded bg-[#132D3A] text-white disabled:opacity-40"
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
}

export default NotificationSidebar;
