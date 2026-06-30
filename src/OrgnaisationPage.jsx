import React, { useEffect, useState } from "react";
import NavbarPage from "./Components/Navbar";
import { FaArrowRightLong, FaPlus } from "react-icons/fa6";
import { FaLocationDot } from "react-icons/fa6";
import { getClientById, toggleMachineStatus } from "./api/Service";
import AddMachineModal from "./Components/Admin/AdminAddMachinePopup";
import { useParams } from "react-router-dom";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FaEye, FaPowerOff } from "react-icons/fa";
import { FaPen } from "react-icons/fa6";
import { MdDelete } from "react-icons/md";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import DeleteMachineModal from "./Components/DeleteMachinePopup";
import { apiURL2 } from "./api/Client";
import DeleteMachineConfirmModal from "./Components/common/DeleteMachineConfirmModal";
import MachineStatusConfirmModal from "./Components/common/MachineStatusConfirmModal";
import PageContentSkeleton from "./Components/common/LoadingSkeleton";

function OrgnaisationPage() {
  const { clientId } = useParams();
  const [openMenu, setOpenMenu] = useState(null);
  const navigate = useNavigate();
  const [organization, setOrganization] = useState(null);
  const [machines, setMachines] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isAddMachineModalOpen, setIsAddMachineModalOpen] = useState(false);
  const [deleteMachine, setDeleteMachine] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedMachine, setSelectedMachine] = useState(null);

  const [apiCall, setApiCall] = useState(false);

  useEffect(() => {
    fetchOrganization();
  }, [apiCall]);

  const fetchOrganization = async () => {
    setLoading(true);
    try {
      const response = await getClientById(clientId);

      if (response?.success) {
        setOrganization(response.client);
        setMachines(response.client.machines || []);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const getTimeAgo = (date) => {
    if (!date) return "Never";

    const now = new Date();
    const past = new Date(date);

    const diffInSeconds = Math.floor((now - past) / 1000);

    const years = Math.floor(diffInSeconds / (60 * 60 * 24 * 365));

    if (years > 0) {
      return `${years} year${years > 1 ? "s" : ""} ago`;
    }

    const months = Math.floor(diffInSeconds / (60 * 60 * 24 * 30));

    if (months > 0) {
      return `${months} month${months > 1 ? "s" : ""} ago`;
    }

    const days = Math.floor(diffInSeconds / (60 * 60 * 24));

    if (days > 0) {
      return `${days} day${days > 1 ? "s" : ""} ago`;
    }

    const hours = Math.floor(diffInSeconds / (60 * 60));

    if (hours > 0) {
      return `${hours} hour${hours > 1 ? "s" : ""} ago`;
    }

    const minutes = Math.floor(diffInSeconds / 60);

    if (minutes > 0) {
      return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
    }

    return "Just now";
  };

  const filteredMachines = machines.filter((machine) => {
    const searchText = search.toLowerCase().trim();

    return (
      machine.machine_name?.toLowerCase().includes(searchText) ||
      machine.table_name?.toLowerCase().includes(searchText) ||
      String(machine.machine_id)?.includes(searchText) ||
      (machine.active ? "active" : "inactive").includes(searchText)
    );
  });
  const buttonStyle = {
    background:
      "linear-gradient(360deg, #276C85 100%, #10C2BD 100%), linear-gradient(90deg, #205B78, #205B78)",
  };

  const handleViewMachine = (machineId) => {
    navigate(`/dataVisualisationPage/${machineId}`);
  };

  const handleDelete = async (machineId) => {
    try {
      const response = await fetch(`${apiURL2}/machine/${machineId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: clientId,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data?.message || "Machine deleted successfully");

        setDeleteMachine(null);

        setApiCall((prev) => !prev);
      } else {
        toast.error(data?.message || "Failed to delete machine");
      }
    } catch (error) {
      console.error(error);

      toast.error("Failed to delete machine");
    }
  };

  const handleMachineStatus = async (machineId) => {
    try {
      const response = await toggleMachineStatus(machineId);

      if (response?.success) {
        toast.success(response.message);

        setMachines((prev) =>
          prev.map((machine) =>
            machine.machine_id === machineId
              ? { ...machine, active: !machine.active }
              : machine,
          ),
        );

        setShowStatusModal(false);
        setSelectedMachine(null);

        setApiCall((prev) => !prev);
      } else {
        toast.error(response?.message || "Failed to update machine status");
      }
    } catch (error) {
      console.error(error);
      toast.error("Failed to update machine status");
    }
  };
  return (
    <div className="h-screen bg-[#060D1A] text-white flex flex-col overflow-hidden">
      <NavbarPage />

      {/* Main Content */}
      <div
        className="
        flex-1
        min-h-0
        flex
        flex-col
        px-4
        md:px-6
        lg:px-[4.5vw]
        py-4
        lg:py-[2vh]
        gap-4
        lg:gap-[2vh]
        overflow-y-auto
        lg:overflow-hidden
      "
      >
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
          <h1 className="text-lg md:text-xl lg:text-[1.3vw] font-semibold">
            Organization
          </h1>

          <button
            onClick={() => setIsAddMachineModalOpen(true)}
            className="
      flex
      items-center
      justify-center
      border
      border-[#10C2BD]
      rounded-md
      lg:rounded-[0.3vw]
      px-3
      py-2
      lg:px-[0.6vw]
      lg:py-[0.7vh]
      text-sm
      lg:text-[1vw]
      text-white
      font-medium
      hover:opacity-90
      transition-all
    "
            style={buttonStyle}
          >
            <FaPlus />
            <span className="ml-2 lg:ml-[0.5vw]">Add Machine</span>
          </button>
        </div>

        {loading ? (
          <PageContentSkeleton variant="org" />
        ) : (
          <>
        {/* Organization Info + Stats */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 shrink-0">
          {/* Organization Info */}
          <div className="flex items-center gap-3 lg:gap-[1vw]">
            <div
              className="
        w-12
        h-12
        lg:w-[3vw]
        lg:h-[3vw]
        rounded-full
        border
        border-white
        flex
        items-center
        justify-center
        text-base
        font-semibold
        lg:text-[1.2vw]
        bg-[#276C8580]
        shrink-0
      "
            >
              {organization?.client_id}
            </div>

            <div>
              <h3 className="text-lg md:text-xl lg:text-[1.5vw] font-semibold">
                {organization?.organization_name}
              </h3>

              <p className="text-sm lg:text-[1vw] text-white/90">
                {organization?.organization_type}
              </p>

              <p className="text-sm md:text-base lg:text-[0.9vw] text-white/80">
                <FaLocationDot className="inline mr-1 lg:mr-[0.3vw]" />
                {organization?.address}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4 lg:flex lg:gap-[2.5vw]">
            {[
              {
                title: "Machine",
                value: organization?.total_machines || 0,
              },
              {
                title: "Active",
                value: organization?.active_machines || 0,
              },
              {
                title: "Alert",
                value: organization?.inactive_machines || 0,
              },
            ].map((item) => (
              <div
                key={item.title}
                className="
          rounded-lg
          lg:w-[10vw]
          lg:rounded-[0.4vw]
          py-3
          lg:py-[1vh]
          flex
          flex-col
          items-center
        "
                style={{
                  background:
                    "linear-gradient(90deg, rgba(44,76,92,0.2) 0%, rgba(93,160,194,0.2) 100%)",
                }}
              >
                <span className="text-sm md:text-base lg:text-[0.9vw]">
                  {item.title}
                </span>

                <span className="text-lg md:text-xl lg:text-[1.5vw] font-bold">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Machine Section */}
        <div
          className="
          flex-1
          min-h-[300px]
          lg:min-h-0
          bg-[#132D3A80]
          rounded-xl
          lg:rounded-[0.6vw]
          p-4
          lg:p-[2vh]
          flex
          flex-col
        "
        >
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-3 lg:mb-[1vh] shrink-0">
            <h2 className="text-base md:text-lg lg:text-[1.3vw] font-semibold">
              Machine Details
            </h2>

            <input
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="
    w-full
    sm:w-48
    lg:w-[9vw]
    px-3
    py-2
    lg:px-[0.8vw]
    lg:py-[0.8vh]
    rounded-md
    lg:rounded-[0.4vw]
    bg-transparent
    border
    border-[#19D3F3]
    text-sm
    lg:text-[0.8vw]
    outline-none
  "
            />
          </div>

          {/* Cards */}
          <div
            className="
            flex-1
            min-h-0
             max-h-full
            overflow-y-auto
            grid
            grid-cols-1
            sm:grid-cols-2
            lg:grid-cols-3
            gap-3
            lg:gap-[0.8vw]
            pr-1
            lg:pr-[0.3vw]
            content-start
          "
          >
            {filteredMachines.length > 0 ? (
              filteredMachines.map((machine) => (
                <div
                  key={machine.machine_id}
                  className="
        border
        border-[#DADADA]
        rounded-lg
        lg:rounded-[0.4vw]
        p-3
        lg:p-[0.8vw]
        flex
        flex-col
        gap-2
        lg:gap-[1vh]
      "
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(44,76,92,0.2) 0%, rgba(93,160,194,0.2) 100%)",
                  }}
                >
                  {/* Top */}
                  <div className="flex justify-between">
                    <div className="flex gap-3 lg:gap-[0.8vw]">
                      <div
                        className="
              w-11
              h-11
              lg:w-[3vw]
              lg:h-[3vw]
              rounded-full
              border
              border-white
              flex
              items-center
              justify-center
              text-sm
              font-semibold
              lg:text-[1.2vw]
              shrink-0
            "
                      >
                        {String(machine.machine_id).slice(-3)}
                      </div>

                      <div>
                        <h3 className="text-base font-semibold lg:text-[1.3vw]">
                          {machine.machine_name}
                        </h3>

                        <p className="text-sm text-white/80 lg:text-[1vw]">
                          {machine.table_name}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 lg:gap-[0.5vw] relative">
                      <span className="relative flex items-center justify-center">
                        <span
                          className={`absolute inline-flex h-3 w-3 lg:h-[0.7vw] lg:w-[0.7vw] rounded-full opacity-75 animate-ping ${
                            machine.active ? "bg-green-400" : "bg-red-400"
                          }`}
                        />

                        <span
                          className={`relative inline-flex h-2.5 w-2.5 lg:h-[0.6vw] lg:w-[0.6vw] rounded-full ${
                            machine.active ? "bg-green-400" : "bg-red-400"
                          }`}
                        />
                      </span>

                      <span className="text-sm lg:text-[0.9vw]">
                        {machine.active ? "Active" : "Inactive"}
                      </span>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();

                          setOpenMenu(
                            openMenu === machine.machine_id
                              ? null
                              : machine.machine_id,
                          );
                        }}
                        className="
      p-1.5
      lg:p-[0.2vw]
      rounded-full
      hover:bg-white/10
      transition
    "
                      >
                        <BsThreeDotsVertical className="text-white text-lg lg:text-[1vw]" />
                      </button>

                      {openMenu === machine.machine_id && (
                        <div
                          className="
        absolute
        top-10
        lg:top-[2.5vw]
        right-0
        w-40
        lg:w-[10vw]
        rounded-lg
        lg:rounded-[0.4vw]
        border
        border-[#387A92]
        overflow-hidden
        z-[50]
      "
                          style={{
                            background:
                              "linear-gradient(180deg, #2C4C5C 21.63%, #172932 77.88%)",
                          }}
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation();

                              handleViewMachine(machine.machine_id);

                              setOpenMenu(null);
                            }}
                            className="
          w-full
          px-[0.8vw]
          py-[0.8vh]
          flex
          items-center
          gap-[0.5vw]
          text-base
          lg:text-[0.9vw]
          hover:bg-[#276C85]
        "
                          >
                            <FaEye />
                            View
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();

                              setSelectedMachine(machine);
                              setShowStatusModal(true);

                              setOpenMenu(null);
                            }}
                            className="
    w-full
    px-[0.8vw]
    py-[0.8vh]
    flex
    items-center
    gap-[0.5vw]
    text-base
    lg:text-[0.9vw]
    hover:bg-[#276C85]
  "
                          >
                            <FaPowerOff />
                            {machine.active ? "Deactivate" : "Activate"}
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();

                              setDeleteMachine({
                                id: machine.machine_id,
                                name: machine.machine_name,
                                api: `${apiURL2}/sensor/data/${machine.table_name}`,
                              });

                              setOpenMenu(null);
                            }}
                            className="
    w-full
    px-[0.8vw]
    py-[0.8vh]
    flex
    items-center
    gap-[0.5vw]
    text-base
    lg:text-[0.9vw]
    text-red-400
    hover:bg-red-500/20
    transition-all
  "
                          >
                            <MdDelete />
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="flex justify-between items-center">
                    <span className="text-sm lg:text-[0.8vw]">
                      Last updated: {getTimeAgo(machine.created_at)}
                    </span>

                    <button
                      onClick={() => handleViewMachine(machine.machine_id)}
                      className="
    flex
    items-center
    gap-1
    lg:gap-[0.3vw]
    px-3
    py-1.5
    lg:px-[0.6vw]
    lg:py-[0.5vh]
    rounded-md
    lg:rounded-[0.3vw]
    border
    border-[#19D3F3]
    text-sm
    lg:text-[0.9vw]
  "
                      style={buttonStyle}
                    >
                      View
                      <FaArrowRightLong className="text-sm lg:text-[0.8vw]" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full flex justify-center items-center h-[20vh]">
                <p className="text-sm lg:text-[1vw] text-white/70">
                  No machines found
                </p>
              </div>
            )}
          </div>
        </div>
          </>
        )}
      </div>
      {isAddMachineModalOpen && (
        <AddMachineModal
          onClose={() => setIsAddMachineModalOpen(false)}
          setApiCall={setApiCall}
        />
      )}
      {deleteMachine && (
        <DeleteMachineConfirmModal
          machine={deleteMachine}
          onClose={() => setDeleteMachine(null)}
          onConfirm={handleDelete}
        />
      )}
      {showStatusModal && (
        <MachineStatusConfirmModal
          machine={selectedMachine}
          onClose={() => {
            setShowStatusModal(false);
            setSelectedMachine(null);
          }}
          onConfirm={handleMachineStatus}
        />
      )}
    </div>
  );
}

export default OrgnaisationPage;
