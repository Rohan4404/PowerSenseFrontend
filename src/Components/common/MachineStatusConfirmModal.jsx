import React from "react";
import { IoClose } from "react-icons/io5";

const MachineStatusConfirmModal = ({ machine, onClose, onConfirm }) => {
  if (!machine) return null;

  const isActive = machine.active;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-[2px]">
      <div
        className="
          relative
          w-[32vw]
          min-w-[550px]
          rounded-[0.6vw]
          border
          border-[#A7B7C0]
          p-[1.2vw]
        "
        style={{
          background: "linear-gradient(180deg, #2C4C5C 21.63%, #172932 77.88%)",
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="
            absolute
            top-[0.8vw]
            right-[0.8vw]
            text-[1.5vw]
            text-white
            hover:text-red-400
          "
        >
          <IoClose />
        </button>

        {/* Title */}
        <h2 className="text-[1.4vw] font-semibold text-white mb-[2vh]">
          {isActive ? "Deactivate Machine" : "Activate Machine"}
        </h2>

        <p className="text-[1vw] text-white mb-[1.5vh]">
          Are you sure you want to{" "}
          <span className="font-semibold">
            {isActive ? "deactivate" : "activate"}
          </span>{" "}
          this machine?
        </p>

        {/* Machine Details */}
        <div
          className="
            rounded-[0.4vw]
            border
            border-[#546972]
            p-[1vw]
            mb-[2vh]
          "
          style={{
            background:
              "linear-gradient(90deg, rgba(44,76,92,0.2) 0%, rgba(93,160,194,0.2) 100%)",
          }}
        >
          <div className="mb-[1vh]">
            <p className="text-[0.8vw] text-[#BFC8CC]">Machine Name</p>

            <p className="text-[1.1vw] font-semibold text-white">
              {machine.machine_name}
            </p>
          </div>

          <div>
            <p className="text-[0.8vw] text-[#BFC8CC]">Current Status</p>

            <p
              className={`text-[1vw] font-semibold ${
                isActive ? "text-green-400" : "text-red-400"
              }`}
            >
              {isActive ? "Active" : "Inactive"}
            </p>
          </div>
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-[0.8vw]">
          <button
            onClick={onClose}
            className="
              h-[4.8vh]
              rounded-[0.3vw]
              border
              border-[#00D1D1]
              bg-[#276C85]
              text-white
              font-semibold
              text-[0.9vw]
            "
          >
            Cancel
          </button>

          <button
            onClick={() => onConfirm(machine.machine_id)}
            className={`
              h-[4.8vh]
              rounded-[0.3vw]
              text-white
              font-semibold
              text-[0.9vw]
              border
              ${
                isActive
                  ? "bg-[#A12828] border-[#FF4D4D]"
                  : "bg-[#1E7A46] border-[#36D977]"
              }
            `}
          >
            {isActive ? "Deactivate Machine" : "Activate Machine"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MachineStatusConfirmModal;
