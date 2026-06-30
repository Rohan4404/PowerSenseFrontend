import React, { useEffect } from "react";

function AlertToast({ alert, onClose, config }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  if (!alert) return null;

  return (
    <div
      className="
        fixed
        top-[10vh]
        right-[4vw]
        z-[9999]
        animate-slideIn
      "
    >
      <div
        className="
          flex
          items-start
          gap-[0.8vw]
          bg-[#EAF7F6]
          rounded-[1vw]
          shadow-2xl
          px-[1vw]
          py-[1.2vh]
          w-fit
          min-w-[22vw]
          max-w-[28vw]
        "
      >
        {/* Icon */}
        <div
          className="
            flex-shrink-0
            w-[2.6vw]
            h-[2.6vw]
            rounded-full
            flex
            items-center
            justify-center
            text-[1.2vw]
          "
          style={{
            background: config.bg,
            color: config.color,
            border: `0.08vw solid ${config.border}`,
          }}
        >
          {config.icon}
        </div>

        {/* Text */}
        <div className="flex-1 min-w-0">
          <h3
            className="
              text-[1.1vw]
              font-bold
              text-[#111]
              leading-[1.4vw]
            "
          >
            {config.label}
          </h3>

          <p
            className="
              mt-[0.5vh]
              text-[0.82vw]
              leading-[1.15vw]
              text-[#333]
              break-words
            "
          >
            {alert.message}
          </p>

          <p
            className="
              mt-[0.8vh]
              text-[0.72vw]
              text-[#666]
            "
          >
            {alert.machine_name}
          </p>
        </div>
      </div>
    </div>
  );
}

export default AlertToast;
