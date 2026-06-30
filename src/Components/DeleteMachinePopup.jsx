// import React, { useState, useEffect } from "react";
// import { IoClose, IoChevronDown } from "react-icons/io5";
// import { usersmachines, deleteMachine } from "../api/Service";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// const DeleteMachineModal = ({ onClose, setApiCall }) => {
//   const [users, setUsers] = useState([]);
//   const [selectedEmail, setSelectedEmail] = useState("");
//   const [selectedMachine, setSelectedMachine] = useState("");
//   const [errors, setErrors] = useState({});
//   const [isSubmitting, setIsSubmitting] = useState(false);

//   // Fetch users on mount
//   useEffect(() => {
//     (async () => {
//       try {
//         const response = await usersmachines();
//         if (response.success) {
//           setUsers(response.users);
//         }
//       } catch (err) {
//         console.error("Failed to fetch users:", err);
//       }
//     })();
//   }, []);

//   const handleSubmit = async () => {
//     const newErrors = {};
//     if (!selectedEmail) newErrors.email = "Required";
//     if (!selectedMachine) newErrors.machine = "Required";
//     if (Object.keys(newErrors).length > 0) {
//       setErrors(newErrors);
//       return;
//     }

//     setIsSubmitting(true);
//     try {
//       const response = await deleteMachine(selectedEmail, selectedMachine);
//       if (response.success) {
//         // toast.success(response.message || "Machine deleted successfully", {
//         //   position: "top-right",
//         //   autoClose: 3000,
//         // });
//         onClose();
//       } else {
//         // toast.error(response.message || "Failed to delete machine", {
//         //   position: "top-right",
//         //   autoClose: 3000,
//         // });
//       }
//     } catch (err) {
//       console.error("Delete failed:", err);
//       // toast.error("An error occurred while deleting", {
//       //   position: "top-right",
//       //   autoClose: 3000,
//       // });
//     } finally {
//       setIsSubmitting(false);
//       setApiCall((prev) => !prev);
//     }
//   };

//   const getMachinesForSelectedEmail = () => {
//     const user = users.find((u) => u.email === selectedEmail);
//     return user?.UserCardData || [];
//   };

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-[#37373766] bg-opacity-40 sm:px-6">
//       <div
//         className="relative w-full max-w-[90vw] sm:max-w-[80vw] md:max-w-[40rem] lg:max-w-[33rem] lg:max-h-[24rem] min-h-[50vh] sm:min-h-[20rem] rounded-xl border-2 border-[#2BFFFF] p-4 sm:p-6 md:p-8 shadow-2xl"
//         style={{
//           background: `radial-gradient(50% 50% at 50% 50%, #009D9D 0%, #000000 100%),
//                        linear-gradient(0deg, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5))`,
//         }}
//       >
//         {/* Close Button */}
//         <button
//           onClick={onClose}
//           className="absolute text-xl text-white sm:text-2xl top-3 right-3 sm:top-4 sm:right-4 hover:text-gray-300"
//         >
//           <IoClose />
//         </button>

//         {/* Title */}
//         <h2 className="mb-4 text-xl font-bold text-center text-white sm:mb-6 sm:text-2xl md:text-3xl">
//           Delete Machine
//         </h2>

//         {/* Form Fields */}
//         <div className="space-y-3 sm:space-y-4">
//           {/* Email Dropdown */}
//           <div className="relative w-full max-w-[95%] sm:max-w-[80%] mx-auto">
//             <select
//               className={`appearance-none w-full md:max-h-[56px] block px-3 sm:px-4 py-3 sm:py-4 rounded-xl text-white ${
//                 selectedEmail ? "text-white" : "text-gray-300"
//               } bg-transparent border border-white focus:outline-none text-sm sm:text-base ${
//                 errors.email ? "border-red-500" : ""
//               }`}
//               value={selectedEmail}
//               onChange={(e) => {
//                 setSelectedEmail(e.target.value);
//                 setErrors((prev) => ({ ...prev, email: "" }));
//               }}
//             >
//               <option value="" disabled hidden>
//                 {errors.email ? "Required" : "Select email id"}
//               </option>
//               {users.map((user) => (
//                 <option
//                   key={user.email}
//                   value={user.email}
//                   className="text-black"
//                 >
//                   {user.email}
//                 </option>
//               ))}
//             </select>
//             <IoChevronDown className="absolute text-white transform -translate-y-1/2 pointer-events-none right-6 top-1/2" />
//           </div>

//           {/* Machine Title Dropdown */}
//           <div className="relative w-full max-w-[95%] sm:max-w-[80%] mx-auto">
//             <select
//               className={`appearance-none w-full md:max-h-[56px] block px-3 sm:px-4 py-3 sm:py-4 rounded-xl ${
//                 selectedMachine ? "text-white" : "text-gray-300"
//               } bg-transparent border border-white focus:outline-none text-sm sm:text-base ${
//                 errors.machine ? "border-red-500" : ""
//               }`}
//               value={selectedMachine}
//               onChange={(e) => {
//                 setSelectedMachine(e.target.value);
//                 setErrors((prev) => ({ ...prev, machine: "" }));
//               }}
//             >
//               <option value="" disabled hidden>
//                 {errors.machine ? "Required" : "Select machine title"}
//               </option>
//               {getMachinesForSelectedEmail().map((machine, idx) => (
//                 <option key={idx} value={machine.title} className="text-black">
//                   {machine.title}
//                 </option>
//               ))}
//             </select>
//             <IoChevronDown className="absolute text-white transform -translate-y-1/2 pointer-events-none right-6 top-1/2" />
//           </div>
//         </div>

//         {/* Submit Button */}
//         <div className="mt-4 sm:mt-6">
//           <button
//             onClick={handleSubmit}
//             disabled={isSubmitting}
//             className={`w-full max-w-[95%] sm:max-w-[80%] md:max-h-[56px] mx-auto block py-3 sm:py-3 font-bold text-black transition rounded-xl text-xl ${
//               isSubmitting ? "bg-gray-400" : "bg-[#00D1D1] hover:bg-cyan-300"
//             }`}
//           >
//             {isSubmitting ? "Submitting..." : "Submit"}
//           </button>
//         </div>

//         {/* Toast Container */}
//         <ToastContainer />
//       </div>
//     </div>
//   );
// };

// export default DeleteMachineModal;

import React, { useState, useEffect } from "react";
import { IoClose, IoChevronDown } from "react-icons/io5";
import { usersmachines, deleteMachine, getAllClients } from "../api/Service";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const DeleteMachineModal = ({ onClose, setApiCall }) => {
  const [users, setUsers] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState("");
  const [selectedMachine, setSelectedMachine] = useState("");
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const role = sessionStorage.getItem("role");
  const userEmail = sessionStorage.getItem("userId");

  // Fetch users on mount
  useEffect(() => {
    (async () => {
      try {
        const response = await usersmachines();
        if (response.success) {
          setUsers(response.users);
        }
      } catch (err) {
        console.error("Failed to fetch users:", err);
      }
    })();
  }, []);

  // Pre-select email for admin
  useEffect(() => {
    if (role === "admin") {
      setSelectedEmail(userEmail);
    }
  }, [role, userEmail]);

  const handleSubmit = async () => {
    const newErrors = {};
    if (!selectedEmail) newErrors.email = "Required";
    if (!selectedMachine) newErrors.machine = "Required";
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await deleteMachine(selectedEmail, selectedMachine);
      if (response.success) {
        onClose();
      }
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setIsSubmitting(false);
      setApiCall((prev) => !prev);
    }
  };

  const getMachinesForSelectedEmail = () => {
    const user = users.find((u) => u.email === selectedEmail);
    return user?.UserCardData || [];
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-[#37373766] bg-opacity-40 sm:px-6">
      <div
        className="relative w-full max-w-[90vw] sm:max-w-[80vw] md:max-w-[40rem] lg:max-w-[33rem] lg:max-h-[24rem] min-h-[50vh] sm:min-h-[20rem] rounded-xl border-2 border-[#2BFFFF] p-4 sm:p-6 md:p-8 shadow-2xl"
        style={{
          background: `radial-gradient(50% 50% at 50% 50%, #009D9D 0%, #000000 100%),
                       linear-gradient(0deg, rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5))`,
        }}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute text-xl text-white sm:text-2xl top-3 right-3 sm:top-4 sm:right-4 hover:text-gray-300"
        >
          <IoClose />
        </button>

        {/* Title */}
        <h2 className="mb-4 text-xl font-bold text-center text-white sm:mb-6 sm:text-2xl md:text-3xl">
          Delete Machine
        </h2>

        {/* Form Fields */}
        <div className="space-y-3 sm:space-y-4">
          {/* Email Dropdown (only visible for non-admins) */}
          {role !== "admin" && (
            <div className="relative w-full max-w-[95%] sm:max-w-[80%] mx-auto">
              <select
                className={`appearance-none w-full md:max-h-[56px] block px-3 sm:px-4 py-3 sm:py-4 rounded-xl text-white ${
                  selectedEmail ? "text-white" : "text-gray-300"
                } bg-transparent border border-white focus:outline-none text-sm sm:text-base ${
                  errors.email ? "border-red-500" : ""
                }`}
                value={selectedEmail}
                onChange={(e) => {
                  setSelectedEmail(e.target.value);
                  setErrors((prev) => ({ ...prev, email: "" }));
                }}
              >
                <option value="" disabled hidden>
                  {errors.email ? "Required" : " Select Organization"}
                </option>
                {users.map((user) => (
                  <option
                    key={user.email}
                    value={user.email}
                    className="text-black"
                  >
                    {user.email}
                  </option>
                ))}
              </select>
              <IoChevronDown className="absolute text-white transform -translate-y-1/2 pointer-events-none right-6 top-1/2" />
            </div>
          )}

          {/* Machine Title Dropdown */}
          <div className="relative w-full max-w-[95%] sm:max-w-[80%] mx-auto">
            <select
              className={`appearance-none w-full md:max-h-[56px] block px-3 sm:px-4 py-3 sm:py-4 rounded-xl ${
                selectedMachine ? "text-white" : "text-gray-300"
              } bg-transparent border border-white focus:outline-none text-sm sm:text-base ${
                errors.machine ? "border-red-500" : ""
              }`}
              value={selectedMachine}
              onChange={(e) => {
                setSelectedMachine(e.target.value);
                setErrors((prev) => ({ ...prev, machine: "" }));
              }}
            >
              <option value="" disabled hidden>
                {errors.machine ? "Required" : "Select machine title"}
              </option>
              {getMachinesForSelectedEmail().map((machine, idx) => (
                <option key={idx} value={machine.title} className="text-black">
                  {machine.title}
                </option>
              ))}
            </select>
            <IoChevronDown className="absolute text-white transform -translate-y-1/2 pointer-events-none right-6 top-1/2" />
          </div>
        </div>

        {/* Submit Button */}
        <div className="mt-4 sm:mt-6">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className={`w-full max-w-[95%] sm:max-w-[80%] md:max-h-[56px] mx-auto block py-3 sm:py-3 font-bold text-black transition rounded-xl text-xl ${
              isSubmitting ? "bg-gray-400" : "bg-[#00D1D1] hover:bg-cyan-300"
            }`}
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </div>

        {/* Toast Container */}
        <ToastContainer />
      </div>
    </div>
  );
};

export default DeleteMachineModal;
