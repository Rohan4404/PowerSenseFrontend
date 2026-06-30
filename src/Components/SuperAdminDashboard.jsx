import React, { useState, useEffect } from "react";

import { FaPlus, FaArrowRightLong } from "react-icons/fa6";
import NavbarPage from "./Navbar";
import { getOnboardClient } from "../api/Service";
import OnbardOrgnaisationForm from "./OnbardOrgnaisationForm";
import machineicon from "../assets/MachineIcon.png";
import { useNavigate } from "react-router-dom";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FaEye } from "react-icons/fa";
import { OrgCardSkeleton, StatsSkeletonGrid } from "./common/LoadingSkeleton";

const SuperAdminDashboard = () => {
  const [clients, setClients] = useState([]);
  const [openMenu, setOpenMenu] = useState(null);
  const navigate = useNavigate();
  const [showOnboardModal, setShowOnboardModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total_clients: 0,
    total_machines: 0,
    active_machines: 0,
  });
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchClients = async () => {
      setLoading(true);
      try {
        const response = await getOnboardClient();

        if (response?.data) {
          setClients(response.data);
          setStats(response.stats || {});
        }
      } catch (error) {
        console.error("Failed to fetch clients:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchClients();
  }, []);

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

  // const [clients] = useState([
  //   {
  //     client_id: 1001,
  //     organization_name: "Google",
  //     totalMachines: 24,
  //     activeMachines: 21,
  //     alerts: 3,
  //   },
  //   {
  //     client_id: 1002,
  //     organization_name: "Microsoft",
  //     totalMachines: 18,
  //     activeMachines: 16,
  //     alerts: 2,
  //   },
  //   {
  //     client_id: 1003,
  //     organization_name: "Amazon",
  //     totalMachines: 30,
  //     activeMachines: 28,
  //     alerts: 2,
  //   },
  //   {
  //     client_id: 1004,
  //     organization_name: "Netflix",
  //     totalMachines: 15,
  //     activeMachines: 14,
  //     alerts: 1,
  //   },
  //   {
  //     client_id: 1005,
  //     organization_name: "Tesla",
  //     totalMachines: 22,
  //     activeMachines: 20,
  //     alerts: 2,
  //   },
  //   {
  //     client_id: 1006,
  //     organization_name: "Adobe",
  //     totalMachines: 12,
  //     activeMachines: 11,
  //     alerts: 1,
  //   },
  //   {
  //     client_id: 1007,
  //     organization_name: "Meta",
  //     totalMachines: 27,
  //     activeMachines: 24,
  //     alerts: 3,
  //   },
  //   {
  //     client_id: 1008,
  //     organization_name: "Oracle",
  //     totalMachines: 19,
  //     activeMachines: 18,
  //     alerts: 1,
  //   },
  //   {
  //     client_id: 1009,
  //     organization_name: "Intel",
  //     totalMachines: 20,
  //     activeMachines: 18,
  //     alerts: 2,
  //   },
  //   {
  //     client_id: 1010,
  //     organization_name: "IBM",
  //     totalMachines: 14,
  //     activeMachines: 13,
  //     alerts: 1,
  //   },
  //   {
  //     client_id: 1011,
  //     organization_name: "Cisco",
  //     totalMachines: 17,
  //     activeMachines: 16,
  //     alerts: 1,
  //   },
  //   {
  //     client_id: 1012,
  //     organization_name: "Samsung",
  //     totalMachines: 26,
  //     activeMachines: 23,
  //     alerts: 3,
  //   },
  //   {
  //     client_id: 1013,
  //     organization_name: "Infosys",
  //     totalMachines: 11,
  //     activeMachines: 10,
  //     alerts: 1,
  //   },
  //   {
  //     client_id: 1014,
  //     organization_name: "TCS",
  //     totalMachines: 35,
  //     activeMachines: 32,
  //     alerts: 3,
  //   },
  //   {
  //     client_id: 1015,
  //     organization_name: "Wipro",
  //     totalMachines: 16,
  //     activeMachines: 15,
  //     alerts: 1,
  //   },
  //   {
  //     client_id: 1016,
  //     organization_name: "Accenture",
  //     totalMachines: 29,
  //     activeMachines: 27,
  //     alerts: 2,
  //   },
  // ]);

  const filteredClients = clients.filter((client) => {
    const searchText = search.toLowerCase().trim();

    return (
      client.organization_name?.toLowerCase().includes(searchText) ||
      client.admin_name?.toLowerCase().includes(searchText) ||
      client.email?.toLowerCase().includes(searchText) ||
      client.phone_no?.toLowerCase().includes(searchText)
    );
  });

  const handleViewOrganization = (org) => {
    navigate(`/orgnaisationPage/${org.client_id}`);
  };
  const handleOrganizationDetails = (org) => {
    navigate(`/organization-details/${org.client_id}`);
  };

  return (
    <div className="h-screen bg-[#060D1A] text-white flex flex-col overflow-hidden">
      <NavbarPage />

      {/* Main Content */}
      <div className="flex flex-col flex-1 min-h-0 px-4 md:px-8 xl:px-[4.5vw] py-4 gap-4 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between shrink-0">
          <h1 className="text-lg md:text-xl xl:text-2xl font-semibold">
            Super Admin Dashboard
          </h1>

          <button
            onClick={() => setShowOnboardModal(true)}
            className="
            flex items-center gap-2
            px-3 md:px-4
            py-2
            rounded-md
            border border-[#19D3F3]
            text-sm
            md:text-base
            lg:text-base
            font-medium
            bg-[#0F6D8F]
            hover:bg-[#1384AA]
            transition-all
          "
          >
            <FaPlus />
            Onboard Organization
          </button>
        </div>

        {/* Statistics */}
        {loading ? (
          <StatsSkeletonGrid count={3} />
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 shrink-0">
          <div
            className="rounded-lg px-4 py-3 flex items-center justify-between"
            style={{
              background:
                "linear-gradient(90deg, rgba(44, 76, 92, 0.2) 0%, rgba(93, 160, 194, 0.2) 100%)",
            }}
          >
            <span className="text-sm md:text-base xl:text-lg">
              Total Organizations
            </span>

            <span className="text-xl md:text-2xl xl:text-3xl font-bold">
              {stats.total_clients}
            </span>
          </div>

          <div
            className="rounded-lg px-4 py-3 flex items-center justify-between"
            style={{
              background:
                "linear-gradient(90deg, rgba(44, 76, 92, 0.2) 0%, rgba(93, 160, 194, 0.2) 100%)",
            }}
          >
            <span className="text-sm md:text-base xl:text-lg">
              Total Machines
            </span>

            <span className="text-xl md:text-2xl xl:text-3xl font-bold">
              {stats.total_machines}
            </span>
          </div>

          <div
            className="rounded-lg px-4 py-3 flex items-center justify-between"
            style={{
              background:
                "linear-gradient(90deg, rgba(44, 76, 92, 0.2) 0%, rgba(93, 160, 194, 0.2) 100%)",
            }}
          >
            <span className="text-sm md:text-base xl:text-lg">
              Active Machines
            </span>

            <span className="text-xl md:text-2xl xl:text-3xl font-bold">
              {stats.active_machines}
            </span>
          </div>
        </div>
        )}

        {/* Organization Section */}
        <div className="flex-1 min-h-0 rounded-xl bg-[#132D3A80] p-[2vh] flex flex-col overflow-hidden">
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-3 mb-4 shrink-0">
            <h2 className="text-lg md:text-xl font-semibold">
              Organization Details
            </h2>

            <input
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="
              w-full
              sm:w-48
              md:w-56
              lg:w-[9vw]
              px-3
              py-2
              rounded-md
              bg-transparent
              border
              border-[#19D3F3]
              text-sm
              outline-none
            "
            />
          </div>

          {/* Cards */}
          {loading ? (
            <OrgCardSkeleton count={8} />
          ) : filteredClients.length === 0 ? (
            <div className="flex flex-1 items-center justify-center text-white/70">
              No organizations found
            </div>
          ) : (
          <div
            className="
            flex-1
            min-h-0
            overflow-y-auto
max-h-full
            grid
            grid-cols-1
            sm:grid-cols-2
            lg:grid-cols-3
            xl:grid-cols-4

            gap-4
            content-start
            pr-2
          "
          >
            {filteredClients.map((org) => (
              <div
                key={org.client_id}
                className="
                rounded-xl
                border
                border-[#DADADA]
                p-4
                flex
                flex-col
                gap-3
              "
                style={{
                  background:
                    "linear-gradient(90deg, rgba(44, 76, 92, 0.2) 0%, rgba(93, 160, 194, 0.2) 100%)",
                }}
              >
                {/* Top */}
                <div className="flex justify-between relative">
                  <div className="flex gap-2">
                    <div
                      className="
                      w-12
                      h-12
                      rounded-full
                      border
                      border-white
                      flex
                      items-center
                      justify-center
                      text-sm
                      font-semibold
                      lg:text-[1.2vw]
                    "
                    >
                      {String(org.client_id).slice(-3)}
                    </div>

                    <div>
                      <h3 className="text-base md:text-lg font-semibold">
                        {org.organization_name}
                      </h3>

                      <p className="text-sm text-white/80">
                        {org?.organization_type}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 relative">
                    <span className="relative flex items-center justify-center">
                      <span
                        className={`absolute inline-flex h-3 w-3 rounded-full opacity-75 animate-ping ${
                          org.verified ? "bg-green-400" : "bg-red-400"
                        }`}
                      />

                      <span
                        className={`relative inline-flex h-2.5 w-2.5 rounded-full ${
                          org.verified ? "bg-green-400" : "bg-red-400"
                        }`}
                      />
                    </span>

                    <span className="text-sm md:text-base">
                      {org.verified ? "Verified" : "Not Verified"}
                    </span>

                    {/* 3 Dot Menu */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpenMenu(
                          openMenu === org.client_id ? null : org.client_id,
                        );
                      }}
                      className="
      p-0
      rounded-md
      hover:bg-white/10
      transition
    "
                    >
                      <BsThreeDotsVertical className="text-white" />
                    </button>

                    {openMenu === org.client_id && (
                      <div
                        className="
    absolute
    right-0
    top-[2rem]
    z-50
    w-40
    sm:w-44
    lg:w-[8vw]
    rounded-lg
    overflow-hidden
    border
    border-[#19D3F3]
    bg-[#173544]
    shadow-xl
  "
                      >
                        <button
                          onClick={() => {
                            handleOrganizationDetails(org);
                            setOpenMenu(null);
                          }}
                          className="
      w-full
      flex
      items-center
      gap-[0.5vw]
      px-[0.7vw]
      py-[0.8vh]
      text-left
      text-sm
      lg:text-[0.9vw]
      text-white
      hover:bg-[#276C85]
      transition
    "
                        >
                          <FaEye className="text-sm lg:text-[0.8vw]" />
                          <span>View Details</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <p className="text-sm md:text-base text-white/80">Machine</p>

                    <p className="text-lg font-semibold">
                      {org.total_machines || 0}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm md:text-base text-white/80">Online</p>

                    <p className="text-lg font-semibold">
                      {org.active_machines || 0}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm md:text-base text-white/80">Alert</p>

                    <p className="text-lg font-semibold">
                      {org.active_alerts || 0}
                    </p>
                  </div>
                </div>

                <div className="border-t border-white/30" />

                {/* Footer */}
                <div className="flex justify-between items-center">
                  <span className="text-xs md:text-sm">
                    Last updated: {getTimeAgo(org.last_updated_at)}
                  </span>

                  <button
                    onClick={() => handleViewOrganization(org)}
                    className="
                    flex
                    items-center
                    gap-1
                    px-3
                    py-1.5
                    rounded-md
                    bg-[#0F6D8F]
                    border
                    border-[#19D3F3]
                    text-sm
                    md:text-base
                  "
                  >
                    View
                    <FaArrowRightLong />
                  </button>
                </div>
              </div>
            ))}
          </div>
          )}
        </div>
      </div>

      {showOnboardModal && (
        <OnbardOrgnaisationForm onClose={() => setShowOnboardModal(false)} />
      )}
    </div>
  );
};

export default SuperAdminDashboard;

// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import NavbarPage from "./Navbar";
// import AddMachineModal from "./AddMachinePopup";
// import RegisterModal from "./RegisterModelPopup";
// import DeleteMachineModal from "./DeleteMachinePopup";
// import machineicon from "../assets/MachineIcon.png";
// import { Trash2 } from "lucide-react";
// import {
//   getAllClients,
//   getMachinesByClientId,
//   getMachineById,
// } from "../api/Service";
// import { toast } from "react-toastify";
// import { apiURL2 } from "../api/Client";

// const SuperAdminDashboard = () => {
//   const [isAddMachineModalOpen, setIsAddMachineModalOpen] = useState(false);
//   const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
//   const [machines, setMachines] = useState([]);
//   const [clients, setClients] = useState([]);
//   const [selectedClient, setSelectedClient] = useState("17"); // Default to client ID 17
//   const [isLoadingMachines, setIsLoadingMachines] = useState(true);
//   const [isLoadingClients, setIsLoadingClients] = useState(true);
//   const [apiCall, setApiCall] = useState(false);
//   const navigate = useNavigate();
//   const [showDeleteModal, setShowDeleteModal] = useState(false);
//   const [machineToDelete, setMachineToDelete] = useState(null);

//   const handleShowClintClick = () => {
//     navigate("/ShowClients");
//   };

//   // Fetch clients data on component mount or apiCall change
//   useEffect(() => {
//     const fetchData = async () => {
//       try {
//         const clientsResponse = await getAllClients();
//         console.log("Clients response:", clientsResponse);
//         if (clientsResponse.success && Array.isArray(clientsResponse.data)) {
//           setClients(clientsResponse.data);
//           const clientExists = clientsResponse.data.some(
//             (client) => client.client_id === 17,
//           );
//           if (!clientExists) {
//             setSelectedClient("");
//             // toast.warn("Default client ID 17 not found");
//           }
//         } else {
//           console.error(
//             "Failed to fetch clients:",
//             clientsResponse?.message || "Invalid response",
//           );
//           // toast.error("Failed to fetch clients");
//           setSelectedClient("");
//         }
//       } catch (error) {
//         console.error("Error fetching clients:", error);
//         // toast.error("Error fetching clients");
//         setSelectedClient("");
//       } finally {
//         setIsLoadingClients(false);
//       }
//     };

//     fetchData();
//   }, [apiCall]);

//   // Fetch machines when selectedClient changes or default to client ID 17
//   useEffect(() => {
//     const fetchMachinesByClient = async () => {
//       const clientId = selectedClient || "17"; // Use client ID 17 if no client is selected
//       try {
//         setIsLoadingMachines(true);
//         const machinesResponse = await getMachineById(clientId);
//         console.log("Machines by client fetched:", machinesResponse);
//         if (machinesResponse.success && Array.isArray(machinesResponse.data)) {
//           setMachines(machinesResponse.data);
//         } else {
//           console.error(
//             "Failed to fetch machines for client:",
//             machinesResponse?.message || "Invalid response",
//           );
//           // toast.error("Failed to fetch machines for selected client");
//           setMachines([]);
//         }
//       } catch (error) {
//         console.error("Error fetching machines for client:", error);
//         // toast.error("Error fetching machines for selected client");
//         setMachines([]);
//       } finally {
//         setIsLoadingMachines(false);
//       }
//     };

//     fetchMachinesByClient();
//   }, [selectedClient, apiCall]);

//   const fetchMachines = async (clientId) => {
//     if (!clientId) return;
//     try {
//       setIsLoadingMachines(true);
//       const response = await getMachinesByClientId(clientId);
//       if (response.success) {
//         setMachines(response.data);
//       } else {
//         // toast.error("Failed to fetch machines");
//       }
//     } catch (error) {
//       console.error("Error fetching machines:", error);
//       // toast.error("Error fetching machines");
//     } finally {
//       setIsLoadingMachines(false);
//     }
//   };

//   useEffect(() => {
//     fetchMachines();
//   }, [apiCall]);

//   const handleCardClick = (machine) => {
//     console.log(`Clicked on ${machine.machine_name}`);
//     const fullApiUrl = `${apiURL2}/sensor/data/${machine.table_name}`;
//     navigate("/dataVisualisationPage", {
//       state: {
//         lat: machine.lat || null,
//         lon: machine.lon || null,
//         api: fullApiUrl,
//       },
//     });
//   };

//   const handleAddMachineClick = () => setIsAddMachineModalOpen(true);
//   const handleAddMachineModalClose = () => setIsAddMachineModalOpen(false);
//   const handleRegisterClick = () => setIsRegisterModalOpen(true);
//   const handleRegisterModalClose = () => setIsRegisterModalOpen(false);
//   const handleClientChange = (e) => {
//     setSelectedClient(e.target.value);
//     console.log("Selected client ID:", e.target.value);
//   };

//   // Find the selected client's organization name
//   const selectedClientName =
//     clients.find((client) => client.client_id === (selectedClient || "17"))
//       ?.organization_name || "Unnamed Client";

//   return (
//     <div className="min-h-screen bg-[#060D1A] text-white">
//       <NavbarPage />
//       <div className="flex flex-col gap-4 mx-auto mt-4 md:flex-row md:items-center md:justify-between max-w-7xl ">
//         <div className="flex justify-center md:justify-start">
//           <button
//             onClick={handleShowClintClick}
//             className="text-sm px-3 py-1 md:text-base md:px-6 md:py-2 bg-[#00D1D1] hover:bg-teal-500 text-black font-semibold rounded-lg"
//           >
//             Show Clients
//           </button>
//         </div>
//         <div className="flex justify-center">
//           <h2 className="text-xl font-bold text-center text-white">
//             Super Admin Dashboard
//           </h2>
//         </div>
//         <div className="flex justify-center space-x-3 md:justify-end">
//           <button
//             onClick={handleAddMachineClick}
//             className="text-sm px-3 py-1 md:text-base md:px-6 md:py-2 bg-[#00D1D1] hover:bg-teal-500 text-black font-semibold rounded-lg"
//           >
//             Add Machine
//           </button>
//           <button
//             onClick={handleRegisterClick}
//             className="text-sm px-3 py-1 md:text-base md:px-6 md:py-2 text-[#00D1D1] font-semibold border hover:bg-gray-600 border-[#00D1D1] rounded-lg"
//           >
//             Onboard Organization
//           </button>
//         </div>
//       </div>

//       {/* Machines List (Cards) */}
//       <div className="mt-4 max-w-7xl mx-auto bg-[#D9D9D91A] p-4 rounded-md shadow-md">
//         <div className="flex items-center justify-between mb-4">
//           <h2 className="text-xl font-semibold">List of Machines</h2>
//           <select
//             className="text-sm sm:text-base bg-white text-black rounded-md px-3 py-2 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#00D1D1]"
//             value={selectedClient}
//             onChange={handleClientChange}
//             disabled={isLoadingClients}
//           >
//             <option value="" disabled>
//               {isLoadingClients ? "Loading Clients..." : "Select Organization"}
//             </option>
//             {clients.length === 0 && !isLoadingClients ? (
//               <option value="" disabled>
//                 No clients available
//               </option>
//             ) : (
//               clients.map((client) => (
//                 <option key={client.client_id} value={client.client_id}>
//                   {client.organization_name || "Unnamed Client"}
//                 </option>
//               ))
//             )}
//           </select>
//         </div>
//         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[260px] min-h-[180px] overflow-y-auto custom-scrollbar">
//           {isLoadingClients || isLoadingMachines ? (
//             <div className="text-center text-white col-span-full">
//               Loading...
//             </div>
//           ) : machines?.length === 0 ? (
//             <div className="text-center text-white col-span-full">
//               No machines found for {selectedClientName}
//             </div>
//           ) : (
//             machines?.map((machine) => (
//               <div
//                 key={machine.machine_id}
//                 className="relative group flex items-center gap-4 h-[80px] w-full sm:w-[399px] p-3 border border-white bg-gradient-to-r from-[#5a7e7e] to-[#074a4a] rounded-md text-white shadow transition duration-200 ease-in-out transform hover:scale-[0.99] hover:shadow-xl hover:from-[#3e5f5f] hover:to-[#053232]"
//               >
//                 <div
//                   onClick={() => handleCardClick(machine)}
//                   className="flex items-center w-full gap-4 cursor-pointer"
//                 >
//                   <div className="bg-[#00D1D1] rounded-full flex items-center justify justified-center w-10 h-10 sm:w-12 sm:h-12">
//                     <img
//                       src={machineicon}
//                       alt="Machine Icon"
//                       className="object-contain w-full h-full"
//                     />
//                   </div>
//                   <div className="text-sm font-medium truncate sm:text-base">
//                     {machine.machine_name}
//                   </div>
//                 </div>
//                 <button
//                   onClick={() => {
//                     setMachineToDelete(machine);
//                     setShowDeleteModal(true);
//                   }}
//                   className="absolute text-white top-2 right-2 opacity-70 hover:opacity-100"
//                 >
//                   <Trash2 size={18} />
//                 </button>
//               </div>
//             ))
//           )}
//         </div>
//       </div>

//       {/* Machines and APIs Table */}
//       <div className="mt-4 max-w-7xl mx-auto bg-[#D9D9D91A] rounded-xl p-4">
//         <h2 className="mb-4 text-xl font-semibold">
//           List of Machines and APIs for Hardware
//         </h2>
//         <div className="overflow-x-auto max-h-[210px] overflow-y-auto custom-scrollbar">
//           <table className="min-w-full text-sm text-left">
//             <thead className="sticky top-0 text-gray-300 bg-gray-600">
//               <tr>
//                 <th className="px-4 py-3 font-semibold text-center">
//                   Machine Title
//                 </th>
//                 <th className="px-4 py-3 font-semibold text-center">
//                   API for Hardware
//                 </th>
//               </tr>
//             </thead>
//             <tbody>
//               {isLoadingClients || isLoadingMachines ? (
//                 <tr>
//                   <td colSpan="2" className="px-4 py-3 text-center">
//                     Loading...
//                   </td>
//                 </tr>
//               ) : machines?.length === 0 ? (
//                 <tr>
//                   <td colSpan="2" className="px-4 py-3 text-center">
//                     No machines found for {selectedClientName}
//                   </td>
//                 </tr>
//               ) : (
//                 machines?.map((machine) => (
//                   <tr
//                     key={machine.machine_id}
//                     className="border-t border-gray-600"
//                   >
//                     <td className="px-4 py-3 text-center">
//                       {machine.machine_name}
//                     </td>
//                     <td className="px-4 py-3 text-center break-all">
//                       {apiURL2}/sensor/data/
//                       {machine.table_name}
//                     </td>
//                   </tr>
//                 ))
//               )}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       {/* Delete Confirmation Modal */}
//       {showDeleteModal && machineToDelete && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
//           <div className="bg-white rounded-lg shadow-lg p-6 w-[90%] max-w-md">
//             <h2 className="mb-4 text-xl font-semibold text-center text-gray-800">
//               Confirm Deletion
//             </h2>
//             <p className="mb-6 text-center text-gray-600">
//               Are you sure you want to delete{" "}
//               <strong>{machineToDelete.machine_name}</strong>?
//             </p>
//             <div className="flex justify-center gap-4">
//               <button
//                 className="px-4 py-2 text-gray-800 bg-gray-300 rounded-md hover:bg-gray-400"
//                 onClick={() => setShowDeleteModal(false)}
//               >
//                 Cancel
//               </button>
//               <button
//                 className="px-4 py-2 text-white bg-red-500 rounded-md hover:bg-red-600"
//                 onClick={async () => {
//                   try {
//                     const response = await fetch(
//                       `${apiURL2}/machine/${machineToDelete.machine_id}`,
//                       {
//                         method: "DELETE",
//                         headers: {
//                           "Content-Type": "application/json",
//                         },
//                         body: JSON.stringify({
//                           client_id: selectedClient || "17",
//                         }),
//                       },
//                     );
//                     if (response.ok) {
//                       // toast.success("Machine deleted successfully");
//                       fetchMachines(selectedClient || "17");
//                     } else {
//                       // toast.error("Failed to delete machine");
//                     }
//                   } catch (error) {
//                     console.error("Delete error:", error);
//                     // toast.error("An error occurred while deleting.");
//                   } finally {
//                     setShowDeleteModal(false);
//                     setMachineToDelete(null);
//                   }
//                 }}
//               >
//                 Yes, Delete
//               </button>
//             </div>
//           </div>
//         </div>
//       )}

//       {/* Render Modals */}
//       {isAddMachineModalOpen && (
//         <AddMachineModal
//           onClose={handleAddMachineModalClose}
//           setApiCall={setApiCall}
//         />
//       )}
//       {isRegisterModalOpen && (
//         <RegisterModal
//           onClose={handleRegisterModalClose}
//           setApiCall={setApiCall}
//         />
//       )}

//       {/* Inline styles for scrollbar */}
//       <style jsx>{`
//         .custom-scrollbar::-webkit-scrollbar {
//           width: 8px;
//         }
//         .custom-scrollbar::-webkit-scrollbar-track {
//           background: #4a5568;
//           border-radius: 4px;
//         }
//         .custom-scrollbar::-webkit-scrollbar-thumb {
//           background: #00d1d1;
//           border-radius: 4px;
//         }
//         .custom-scrollbar::-webkit-scrollbar-thumb:hover {
//           background: #4fd1c5;
//         }
//       `}</style>
//     </div>
//   );
// };

// export default SuperAdminDashboard;
