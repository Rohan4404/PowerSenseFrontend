import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import machineicon from "../assets/MachineIcon.png";
import "./Css/UserDashboard.css";
import { getMachineById, toggleMachineStatus } from "../api/Service";
import AdminAddMachineModal from "./Admin/AdminAddMachinePopup";
import DeleteMachineModal from "./DeleteMachinePopup";
import toast from "react-hot-toast";
import { Trash2 } from "lucide-react";
import { FaPlus } from "react-icons/fa6";
import { apiURL2 } from "../api/Client";
import DeleteMachineConfirmModal from "./common/DeleteMachineConfirmModal";
import { BsThreeDotsVertical } from "react-icons/bs";
import { FaEye, FaDownload, FaPowerOff } from "react-icons/fa";
import { FaPen } from "react-icons/fa6";
import { MdDelete } from "react-icons/md";
import MachineStatusConfirmModal from "./common/MachineStatusConfirmModal";
import PageContentSkeleton from "./common/LoadingSkeleton";

const AdminUserDashboard = () => {
  const navigate = useNavigate();
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [cards, setCards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddMachineModalOpen, setIsAddMachineModalOpen] = useState(false);
  const [isDeleteMachineModalOpen, setIsDeleteMachineModalOpen] =
    useState(false);
  const [deleteMachine, setDeleteMachine] = useState(null);
  const [apiCall, setApiCall] = useState(false);
  const [openMenu, setOpenMenu] = useState(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [selectedMachine, setSelectedMachine] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const clientId = sessionStorage.getItem("clientId");
      if (!clientId) {
        toast.error("No client selected");
        setLoading(false);
        return;
      }

      try {
        const machineData = await getMachineById(clientId);
        if (machineData.success && Array.isArray(machineData.data)) {
          setCards(machineData.data);
        } else {
          toast.error("Failed to fetch machines");
          setCards([]);
        }
      } catch (error) {
        console.error("Error fetching machines:", error);
        toast.error("Error fetching machine data");
        setCards([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [apiCall]);

  console.log("card Login is", cards);

  const handleViewMachine = (machineId) => {
    navigate(`/dataVisualisationPage/${machineId}`);
  };
  const handleDelete = async (machineId) => {
    const clientId = sessionStorage.getItem("clientId") || "17";

    try {
      const res = await fetch(`${apiURL2}/machine/${machineId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          client_id: clientId,
        }),
      });

      console.log("delte res is", res);

      if (res.ok) {
        toast.success("Machine deleted successfully");
        setApiCall((prev) => !prev); // trigger refetch
      } else {
        const errorRes = await res.json();
        toast.error(errorRes.message || "Failed to delete machine");
      }
    } catch (error) {
      console.error("Delete error:", error);
      toast.error("An error occurred while deleting the machine");
    }
  };

  const handleMachineStatus = async (machineId) => {
    try {
      const response = await toggleMachineStatus(machineId);

      if (response?.success) {
        toast.success(response.message);

        setCards((prev) =>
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
      <Navbar />

      <div
        className="
      flex-1
      min-h-0
      flex
      flex-col
      gap-4
      lg:gap-[2vh]
      px-4
      md:px-6
      lg:px-[4.5vw]
      py-4
      lg:py-[2vh]
      overflow-y-auto
      lg:overflow-hidden
    "
      >
        {/* Header */}
        <div className="flex items-center justify-between shrink-0">
          <h1 className="text-lg md:text-xl lg:text-[1.3vw] font-semibold">
            Admin Dashboard
          </h1>

          {/* <button
            className="
    border
    border-[#10C2BD]
    rounded-[0.3vw]
    px-[0.6vw]
    py-[0.7vh]
    text-[1vw]
    text-white
    font-medium
    hover:opacity-90
    transition-all
  "
            style={{
              background:
                "linear-gradient(360deg, #276C85 100%, #10C2BD 100%), linear-gradient(90deg, #205B78, #205B78)",
            }}
          >
            Export Report
          </button> */}
        </div>

        {loading ? (
          <PageContentSkeleton variant="dashboard" />
        ) : (
          <>
        {/* Stats */}
        <div className="flex flex-col sm:flex-row gap-2 lg:gap-[0.5vw] shrink-0">
          <div
            className="flex-1 rounded-lg lg:rounded-[0.5vw] px-4 py-3 lg:px-[1vw] lg:py-[1vh] flex items-center justify-between"
            style={{
              background:
                "linear-gradient(90deg, rgba(44, 76, 92, 0.2) 0%, rgba(93, 160, 194, 0.2) 100%)",
            }}
          >
            <span className="text-base md:text-lg lg:text-[1.4vw]">
              Total Machines
            </span>
            <span className="text-xl md:text-2xl lg:text-[2vw] font-bold">
              {cards.length}
            </span>
          </div>

          <div
            className="flex-1 rounded-lg lg:rounded-[0.5vw] px-4 py-3 lg:px-[1vw] lg:py-[1vh] flex items-center justify-between"
            style={{
              background:
                "linear-gradient(90deg, rgba(44, 76, 92, 0.2) 0%, rgba(93, 160, 194, 0.2) 100%)",
            }}
          >
            <span className="text-base md:text-lg lg:text-[1.4vw]">
              Active Machines
            </span>
            <span className="text-xl md:text-2xl lg:text-[2vw] font-bold">
              {cards.filter((c) => c.active).length}
            </span>
          </div>
        </div>

        {/* Machine Section */}
        <div
          className="
        flex-[0.4]
        min-h-[200px]
        lg:min-h-0
        bg-[#132D3A80]
        rounded-xl
        lg:rounded-[0.6vw]
        p-3
        lg:p-[1vh]
        flex
        flex-col
      "
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3 lg:mb-[1vh] shrink-0">
            <h2 className="text-base md:text-lg lg:text-[1.3vw] font-semibold">
              List of Machines
            </h2>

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
              style={{
                background:
                  "linear-gradient(360deg, #276C85 100%, #10C2BD 100%), linear-gradient(90deg, #205B78, #205B78)",
              }}
            >
              <FaPlus />
              <span className="ml-2 lg:ml-[0.5vw]">Add Machine</span>
            </button>
          </div>

          <div
            className="
          flex-1
          min-h-0
          overflow-y-auto
          grid
          grid-cols-1
          sm:grid-cols-2
          lg:grid-cols-3
          gap-3
          lg:gap-[0.8vw]
          pr-1
          lg:pr-[0.3vw]
        "
          >
            {cards.length === 0 ? (
              <div className="col-span-full flex items-center justify-center h-32 text-white/70 text-sm lg:text-[1vw]">
                No machines added yet.
              </div>
            ) : (
            cards.map((card) => (
              <div
                key={card.machine_id}
                onClick={() => handleViewMachine(card.machine_id)}
                className="
    relative
    min-h-[64px]
    lg:max-h-[9vh]
    cursor-pointer
    border
    lg:border-[0.15vw]
    border-[#546972]
    rounded-lg
    lg:rounded-[0.4vw]
    p-3
    lg:p-[0.8vw]
    flex
    items-center
  "
                style={{
                  background:
                    "linear-gradient(90deg, rgba(44, 76, 92, 0.2) 0%, rgba(93, 160, 194, 0.2) 100%)",
                }}
              >
                <div className="flex items-center gap-3 lg:gap-[0.8vw]">
                  <img
                    src={machineicon}
                    alt=""
                    className="w-10 h-10 lg:w-[3vw] lg:h-[3vw] shrink-0"
                  />

                  <span className="text-base font-medium lg:text-[1.1vw] truncate">
                    {card.machine_name}
                  </span>
                </div>

                {/* <Trash2
                  size={18}
                  className="
      absolute
      top-[0.5vw]
      right-[0.5vw]
      text-white/80
      hover:text-red-400
      cursor-pointer
    "
                  onClick={(e) => {
                    e.stopPropagation();

                    setDeleteMachine({
                      id: card.machine_id,
                      name: card.machine_name,
                      api: `${apiURL2}/sensor/data/${card.table_name}`,
                    });
                  }}
                /> */}

                <div className="absolute top-2 right-2 lg:top-[0.5vw] lg:right-[0.5vw] z-100">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();

                      setOpenMenu(
                        openMenu === card.machine_id ? null : card.machine_id,
                      );
                    }}
                    className="
    p-[0.2vw]
    rounded-full
    hover:bg-white/10
    transition
  "
                  >
                    <BsThreeDotsVertical className="text-white text-base lg:text-[1vw]" />
                  </button>

                  {openMenu === card.machine_id && (
                    <div
                      className="
        absolute
        top-8
        lg:top-[1.5vw]
        right-0
        w-36
        lg:w-[10vw]
        rounded-lg
        lg:rounded-[0.4vw]
        border
        border-[#387A92]
        overflow-hidden
        z-50
      "
                      style={{
                        background:
                          "linear-gradient(180deg, #2C4C5C 21.63%, #172932 77.88%)",
                      }}
                    >
                      {/* View */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleViewMachine(card.machine_id);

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
          transition
        "
                      >
                        <FaEye />
                        View
                      </button>

                      {/* Update */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();

                          setSelectedMachine(card);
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
    text-[0.9vw]
    hover:bg-[#276C85]
    transition
  "
                      >
                        <FaPowerOff />
                        {card.active ? "Deactivate" : "Activate"}
                      </button>

                      {/* Delete */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();

                          setDeleteMachine({
                            id: card.machine_id,
                            name: card.machine_name,
                            api: `${apiURL2}/sensor/data/${card.table_name}`,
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
          transition
        "
                      >
                        <MdDelete />
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
            )}
          </div>
        </div>

        {/* API Section */}
        <div
          className="
        flex-[0.6]
        min-h-[200px]
        lg:min-h-0
        bg-[#132D3A80]
        rounded-xl
        lg:rounded-[0.6vw]
        p-3
        lg:p-[1vh]
        flex
        flex-col
      "
        >
          <h2 className="text-base md:text-lg lg:text-[1.3vw] font-semibold mb-3 lg:mb-[1vh] shrink-0">
            APIs for Hardware
          </h2>

          <div className="flex-1 min-h-0 overflow-x-auto overflow-y-auto pr-1 lg:pr-[0.3vw]">
            <table className="w-full min-w-[400px] border-separate border-spacing-y-2 lg:border-spacing-y-[0.4vh]">
              <thead
                className="sticky top-0 z-20"
                style={{
                  background: "#09191F",
                }}
              >
                <tr
                  className="text-white"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(11, 41, 77, 0.8) 0%, rgba(18, 68, 128, 0.8) 50%, rgba(26, 95, 179, 0.8) 100%)",
                    border: "1px solid #387A92",
                  }}
                >
                  <th
                    className="py-2 lg:py-[1vh] text-base lg:text-[1.1vw] rounded-l-md lg:rounded-l-[0.2vw]"
                    style={{
                      borderTop: "1px solid #387A92",
                      borderBottom: "1px solid #387A92",
                    }}
                  >
                    Machine Title
                  </th>

                  <th
                    className="py-2 lg:py-[1vh] text-base lg:text-[1.1vw] rounded-r-md lg:rounded-r-[0.2vw]"
                    style={{
                      borderTop: "1px solid #387A92",
                      borderBottom: "1px solid #387A92",
                    }}
                  >
                    API
                  </th>
                </tr>
              </thead>

              <tbody>
                {cards.length === 0 ? (
                  <tr>
                    <td
                      colSpan="2"
                      className="py-4 text-center text-white/70 text-sm"
                    >
                      No machines found
                    </td>
                  </tr>
                ) : (
                cards.map((card) => (
                  <tr
                    key={card.machine_id}
                    className="border border-[#387A92]"
                    style={{
                      background:
                        "linear-gradient(90deg, rgba(9, 25, 31, 0.8) 30%, rgba(39, 108, 133, 0.8) 100%)",
                    }}
                  >
                    <td
                      className=" text-center
      py-[1vh]
      text-base
      lg:text-[1vw]
      font-semibold
      border-y
      border-l
      border-[#387A92]"
                    >
                      {card.machine_name}
                    </td>

                    <td
                      className="text-center
      py-[1vh]
      text-[1vw]
      border border-l-transparent
      border-[#387A92]"
                    >
                      {apiURL2}/sensor/data/{card.table_name}
                    </td>
                  </tr>
                ))
                )}
              </tbody>
            </table>
          </div>
        </div>
          </>
        )}
      </div>

      {isAddMachineModalOpen && (
        <AdminAddMachineModal
          onClose={() => setIsAddMachineModalOpen(false)}
          setApiCall={setApiCall}
        />
      )}

      {deleteMachine && (
        <DeleteMachineConfirmModal
          machine={deleteMachine}
          onClose={() => setDeleteMachine(null)}
          onConfirm={(machineId) => {
            handleDelete(machineId);
            setDeleteMachine(null);
          }}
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
};

export default AdminUserDashboard;

// import React, { useEffect, useState } from "react";
// import { useNavigate } from "react-router-dom";
// import Navbar from "./Navbar";
// import machineicon from "../assets/MachineIcon.png";
// import "./Css/UserDashboard.css";
// import { getMachineById } from "../api/Service";
// import AdminAddMachineModal from "./Admin/AdminAddMachinePopup";
// import DeleteMachineModal from "./DeleteMachinePopup";
// import { toast } from "react-toastify";
// import { Trash2 } from "lucide-react";
// import { apiURL2 } from "../api/Client";

// const AdminUserDashboard = () => {
//   const navigate = useNavigate();
//   const [cards, setCards] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [isAddMachineModalOpen, setIsAddMachineModalOpen] = useState(false);
//   const [isDeleteMachineModalOpen, setIsDeleteMachineModalOpen] =
//     useState(false);
//   const [apiCall, setApiCall] = useState(false);

//   useEffect(() => {
//     const fetchData = async () => {
//       const clientId = sessionStorage.getItem("clientId");
//       if (!clientId) {
//         toast.error("No client selected");
//         setLoading(false);
//         return;
//       }

//       try {
//         const machineData = await getMachineById(clientId);
//         if (machineData.success && Array.isArray(machineData.data)) {
//           setCards(machineData.data);
//         } else {
//           toast.error("Failed to fetch machines");
//           setCards([]);
//         }
//       } catch (error) {
//         console.error("Error fetching machines:", error);
//         toast.error("Error fetching machine data");
//         setCards([]);
//       } finally {
//         setLoading(false);
//       }
//     };

//     fetchData();
//   }, [apiCall]);

//   const handleCardClick = (card) => {
//     const fullApiUrl = `${apiURL2}/sensor/data/${card.table_name}`;
//     navigate("/dataVisualisationPage", {
//       state: {
//         lat: card.lat || null,
//         lon: card.lon || null,
//         api: fullApiUrl,
//       },
//     });
//   };

//   const handleDelete = async (machineId) => {
//     const clientId = sessionStorage.getItem("clientId") || "17";

//     try {
//       const res = await fetch(`${apiURL2}/machine/${machineId}`, {
//         method: "DELETE",
//         headers: {
//           "Content-Type": "application/json",
//         },
//         body: JSON.stringify({
//           client_id: clientId,
//         }),
//       });

//       if (res.ok) {
//         toast.success("Machine deleted successfully");
//         setApiCall((prev) => !prev); // trigger refetch
//       } else {
//         const errorRes = await res.json();
//         toast.error(errorRes.message || "Failed to delete machine");
//       }
//     } catch (error) {
//       console.error("Delete error:", error);
//       toast.error("An error occurred while deleting the machine");
//     }
//   };

//   return (
//     <div className="min-h-screen bg-[#2c2c2c] overflow-hidden">
//       <Navbar />
//       <div className="relative mt-4 mx-auto max-w-7xl mb-3">
//         <div className="flex justify-center">
//           <h2 className="text-white text-xl font-bold">Admin Dashboard</h2>
//         </div>
//         <div className="absolute right-0 top-0 flex space-x-3">
//           <button
//             onClick={() => setIsAddMachineModalOpen(true)}
//             className="text-sm px-3 py-1 md:text-base md:px-6 md:py-2 bg-[#00D1D1] hover:bg-teal-500 text-black font-semibold rounded-lg"
//           >
//             Add Machine
//           </button>
//           {/* <button
//             onClick={() => setIsDeleteMachineModalOpen(true)}
//             className="text-sm px-3 py-1 md:text-base md:px-6 md:py-2 font-semibold text-black bg-white rounded-lg hover:bg-gray-200"
//           >
//             Delete Machine
//           </button> */}
//         </div>
//       </div>

//       <div className="p-4 overflow-hidden">
//         {/* Cards Section */}
//         <div className="max-w-7xl mx-auto bg-[#D9D9D91A] p-4 rounded-md shadow-md">
//           <h2 className="text-white text-lg font-semibold mb-4">
//             List of Machines
//           </h2>
//           {loading ? (
//             <div className="flex items-center justify-center h-40 text-white text-base font-medium">
//               Machine loading...
//             </div>
//           ) : cards.length === 0 ? (
//             <div className="flex items-center justify-center h-40 text-white text-base font-medium">
//               No machine added yet.
//             </div>
//           ) : (
//             <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-[350px] min-h-[180px] overflow-y-auto">
//               {cards.map((card) => (
//                 <div
//                   key={card.machine_id}
//                   className="relative group cursor-pointer flex items-center gap-4 h-[80px] w-full sm:w-[399px] p-3 border border-white bg-gradient-to-r from-[#5a7e7e] to-[#074a4a] rounded-md text-white shadow transition duration-200 ease-in-out transform hover:scale-[0.99] hover:shadow-xl hover:from-[#3e5f5f] hover:to-[#053232]"
//                   onClick={() => handleCardClick(card)}
//                 >
//                   <div className="bg-[#00D1D1] rounded-full flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12">
//                     <img
//                       src={machineicon}
//                       alt="Machine Icon"
//                       className="w-full h-full object-contain"
//                     />
//                   </div>
//                   <div className="text-sm sm:text-base font-medium truncate">
//                     {card.machine_name}
//                   </div>

//                   {/* Trash Icon - positioned right */}
//                   <Trash2
//                     className="absolute top-2 right-2 text-white opacity-70 hover:opacity-100"
//                     onClick={(e) => {
//                       e.stopPropagation(); // Prevent card click
//                       handleDelete(card.machine_id);
//                     }}
//                   />
//                 </div>
//               ))}
//             </div>
//           )}
//         </div>

//         {/* Machine Table Section */}
//         <div className="mt-4 max-w-7xl mx-auto bg-[#D9D9D91A] rounded-xl p-4">
//           <h2 className="mb-4 text-xl font-semibold text-white">
//             List of Machines and APIs for Hardware
//           </h2>
//           <div className="overflow-x-auto max-h-[210px] overflow-y-auto">
//             <table className="min-w-full text-sm text-left">
//               <thead className="sticky top-0 text-gray-300 bg-gray-600">
//                 <tr>
//                   <th className="px-4 py-3 font-semibold text-center">
//                     Machine Name
//                   </th>
//                   <th className="px-4 py-3 font-semibold text-center">
//                     API for Hardware
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {loading ? (
//                   <tr>
//                     <td
//                       colSpan="2"
//                       className="px-4 py-3 text-center text-white"
//                     >
//                       Loading...
//                     </td>
//                   </tr>
//                 ) : cards.length === 0 ? (
//                   <tr>
//                     <td
//                       colSpan="2"
//                       className="px-4 py-3 text-center text-white"
//                     >
//                       No machines found
//                     </td>
//                   </tr>
//                 ) : (
//                   cards.map((card, index) => (
//                     <tr
//                       key={index}
//                       className="border-t border-gray-600 text-white"
//                     >
//                       <td className="px-4 py-3 text-center">
//                         {card.machine_name}
//                       </td>
//                       <td className="px-4 py-3 text-center break-all">
//                         {apiURL2}/sensor/data/
//                         {card.table_name}
//                       </td>
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>
//       </div>

//       {/* Modals */}
//       {isAddMachineModalOpen && (
//         <AdminAddMachineModal
//           onClose={() => setIsAddMachineModalOpen(false)}
//           setApiCall={setApiCall}
//         />
//       )}
//       {isDeleteMachineModalOpen && (
//         <DeleteMachineModal
//           onClose={() => setIsDeleteMachineModalOpen(false)}
//           setApiCall={setApiCall}
//         />
//       )}
//     </div>
//   );
// };

// export default AdminUserDashboard;
