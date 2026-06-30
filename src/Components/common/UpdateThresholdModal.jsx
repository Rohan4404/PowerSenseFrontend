import React, { useState } from "react";
import { IoClose } from "react-icons/io5";
import { updateThresholds } from "../../api/Service";
import toast from "react-hot-toast";

const UpdateThresholdModal = ({
  machineId,
  currentMinThreshold,
  currentMaxThreshold,
  onClose,
  setApiCall,
}) => {
  const [formData, setFormData] = useState({
    minThreshold: currentMinThreshold || "",
    maxThreshold: currentMaxThreshold || "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setErrors((prev) => ({
      ...prev,
      [e.target.name]: "",
    }));
  };

  const validate = () => {
    const newErrors = {};

    if (formData.minThreshold === "" || Number(formData.minThreshold) < 0) {
      newErrors.minThreshold = "Valid Min Threshold is required";
    }

    if (formData.maxThreshold === "" || Number(formData.maxThreshold) <= 0) {
      newErrors.maxThreshold = "Valid Max Threshold is required";
    }

    if (Number(formData.maxThreshold) <= Number(formData.minThreshold)) {
      newErrors.maxThreshold =
        "Max Threshold must be greater than Min Threshold";
    }

    return newErrors;
  };

  const handleSubmit = async () => {
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await updateThresholds(
        machineId,
        Number(formData.minThreshold),
        Number(formData.maxThreshold),
      );

      if (response?.success) {
        toast.success(response?.message || "Threshold updated successfully");

        setApiCall((prev) => !prev);

        onClose();
      } else {
        toast.error(response?.message || "Failed to update threshold");
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to update threshold",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const buttonStyle = {
    background:
      "linear-gradient(360deg, #276C85 100%, #10C2BD 100%), linear-gradient(90deg, #205B78, #205B78)",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
      <div
        className="
          relative
          w-full
          max-w-[600px]
          lg:w-[32vw]
          lg:min-w-[600px]
          max-h-[90vh]
          overflow-y-auto
          rounded-xl
          lg:rounded-[0.6vw]
          border
          border-[#A7B7C0]
          px-4
          py-5
          lg:px-[1vw]
          lg:py-[1vh]
        "
        style={{
          background: "linear-gradient(180deg, #2C4C5C 21.63%, #172932 77.88%)",
        }}
      >
        <button
          onClick={onClose}
          className="
            absolute
            right-3
            top-3
            lg:right-[0.8vw]
            lg:top-[0.8vw]
            text-white
            text-xl
            lg:text-[1.2vw]
            hover:text-red-400
          "
        >
          <IoClose />
        </button>

        <h2 className="text-lg md:text-xl lg:text-[1.4vw] font-bold text-white mb-4 lg:mb-[2vh] pr-8">
          Update Threshold
        </h2>

        {/* Min Threshold */}
        <div className="mb-4 lg:mb-[2vh]">
          <label className="block text-sm lg:text-[0.9vw] text-white/80 mb-1.5 lg:mb-[0.5vh]">
            Min Threshold
          </label>
          <input
            type="number"
            name="minThreshold"
            value={formData.minThreshold}
            onChange={handleChange}
            placeholder="Enter Min Threshold"
            className="
              w-full
              h-11
              lg:h-[5.5vh]
              px-3
              lg:px-[0.8vw]
              rounded-lg
              lg:rounded-[0.4vw]
              border
              border-[#D4DCE0]
              bg-transparent
              text-white
              text-sm
              lg:text-[0.9vw]
              placeholder:text-[#BFC8CC]
              focus:outline-none
            "
          />

          {errors.minThreshold && (
            <p className="text-red-400 text-xs lg:text-[0.7vw] mt-1 lg:mt-[0.5vh]">
              {errors.minThreshold}
            </p>
          )}
        </div>

        {/* Max Threshold */}
        <div className="mb-4 lg:mb-[2vh]">
          <label className="block text-sm lg:text-[0.9vw] text-white/80 mb-1.5 lg:mb-[0.5vh]">
            Max Threshold
          </label>
          <input
            type="number"
            name="maxThreshold"
            value={formData.maxThreshold}
            onChange={handleChange}
            placeholder="Enter Max Threshold"
            className="
              w-full
              h-11
              lg:h-[5.5vh]
              px-3
              lg:px-[0.8vw]
              rounded-lg
              lg:rounded-[0.4vw]
              border
              border-[#D4DCE0]
              bg-transparent
              text-white
              text-sm
              lg:text-[0.9vw]
              placeholder:text-[#BFC8CC]
              focus:outline-none
            "
          />

          {errors.maxThreshold && (
            <p className="text-red-400 text-xs lg:text-[0.7vw] mt-1 lg:mt-[0.5vh]">
              {errors.maxThreshold}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-[0.8vw] mt-4 lg:mt-[3vh]">
          <button
            type="button"
            onClick={onClose}
            className="
              h-11
              lg:h-[5vh]
              rounded-lg
              lg:rounded-[0.3vw]
              border
              border-[#10C2BD]
              text-white
              text-sm
              lg:text-base
              font-semibold
            "
            style={buttonStyle}
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="
              h-11
              lg:h-[5vh]
              rounded-lg
              lg:rounded-[0.3vw]
              border
              border-[#10C2BD]
              text-white
              text-sm
              lg:text-base
              font-semibold
              disabled:opacity-50
            "
            style={buttonStyle}
          >
            {isSubmitting ? "Updating..." : "Update Threshold"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UpdateThresholdModal;
// // 3rd code

// import React, { useState } from "react";
// import { IoMdClose } from "react-icons/io";
// import { FaArrowRight } from "react-icons/fa";
// import { MdError } from "react-icons/md";
// import toast from "react-hot-toast";
// import { apiURL2 } from "../../api/Client";

// const ChangeThresholdPopup = ({
//   onClose,
//   machineId,
//   onThresholdUpdate,
//   fetchData,
//   selectedDate,
// }) => {
//   const [newThreshold, setNewThreshold] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState(null);

//   const handleThresholdChange = async () => {
//     if (!newThreshold || isNaN(parseFloat(newThreshold))) {
//       setError("Please enter a valid number");
//       toast.error("Please enter a valid number", {
//         style: {
//           background: "#1f2937", // Tailwind gray-800
//           color: "#fff",
//           border: "1px solid #ff0000",
//         },
//       });
//       return;
//     }

//     try {
//       setLoading(true);
//       setError(null);
//       console.log(
//         "Updating threshold for machine:",
//         machineId,
//         "to:",
//         newThreshold,
//       );

//       const response = await fetch(
//         `${apiURL2}/machine/${machineId}/threshold`,
//         {
//           method: "PATCH",
//           headers: {
//             "Content-Type": "application/json",
//           },
//           body: JSON.stringify({
//             idle_threshold: parseFloat(newThreshold),
//           }),
//         },
//       );

//       const data = await response.json();
//       console.log("API response:", data);

//       if (response.ok) {
//         const newThresholdValue =
//           data?.idle_threshold || parseFloat(newThreshold);
//         onThresholdUpdate(newThresholdValue);

//         const dateCopy = new Date(selectedDate);
//         dateCopy.setHours(0, 0, 0, 0);
//         const startOfDay = dateCopy.toISOString();
//         const now = new Date().toISOString();

//         await fetchData(startOfDay, now, true, new Date(selectedDate));

//         toast.success("Threshold updated successfully!", {
//           style: {
//             background: "#1f2937", // Tailwind gray-800
//             color: "#fff",
//             border: "1px solid #00f0ff", // Match your cyan border
//           },
//           duration: 3000,
//         });

//         console.log("Closing popup...");
//         onClose();
//       } else {
//         throw new Error(data?.message || "Failed to update threshold");
//       }
//     } catch (err) {
//       console.error("Error updating threshold:", err);
//       setError(err.message || "Failed to update threshold. Please try again.");
//       toast.error(err.message || "Failed to update threshold", {
//         style: {
//           background: "#1f2937",
//           color: "#fff",
//           border: "1px solid #ff0000",
//         },
//       });
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm">
//       <div className="bg-black rounded-xl p-6 w-[90%] sm:w-[420px] text-white relative border-2 border-[#00f0ff] shadow-lg shadow-cyan-500/20">
//         <button
//           className="absolute text-2xl transition-colors duration-200 top-3 right-3 text-cyan-400 hover:text-cyan-200"
//           onClick={onClose}
//         >
//           <IoMdClose />
//         </button>

//         <div className="mb-5 text-center">
//           <h2 className="mb-1 text-xl font-bold text-[#00f0ff]">
//             Enter a New Threshold Value
//           </h2>
//           <div className="w-16 h-1 mx-auto mt-2 rounded-full bg-cyan-400"></div>
//         </div>

//         <input
//           type="number"
//           value={newThreshold}
//           onChange={(e) => setNewThreshold(e.target.value)}
//           placeholder="e.g., 24"
//           className="w-full p-3 mb-4 text-white placeholder-gray-500 transition-all duration-200 bg-gray-900 border rounded-lg border-[#00f0ff] focus:outline-none focus:ring-2 focus:ring-cyan-400 focus:border-transparent"
//         />

//         {error && (
//           <p className="flex items-center justify-center gap-1 mb-3 text-sm text-red-400">
//             <MdError className="text-lg" /> {error}
//           </p>
//         )}

//         <button
//           className={`w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500
//             text-white py-3 px-4 rounded-lg font-medium shadow-lg hover:shadow-cyan-400/30
//             transition-all duration-300 transform hover:scale-[1.02] active:scale-95
//             ${loading || !newThreshold ? "opacity-70 cursor-not-allowed" : ""}`}
//           onClick={handleThresholdChange}
//           disabled={loading || !newThreshold}
//         >
//           {loading ? (
//             <span className="flex items-center justify-center gap-2">
//               <svg
//                 className="w-5 h-5 text-white animate-spin"
//                 xmlns="http://www.w3.org/2000/svg"
//                 fill="none"
//                 viewBox="0 0 24 24"
//               >
//                 <circle
//                   className="opacity-25"
//                   cx="12"
//                   cy="12"
//                   r="10"
//                   stroke="currentColor"
//                   strokeWidth="4"
//                 ></circle>
//                 <path
//                   className="opacity-75"
//                   fill="currentColor"
//                   d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
//                 ></path>
//               </svg>
//               Updating...
//             </span>
//           ) : (
//             <span className="flex items-center justify-center gap-1">
//               <FaArrowRight className="text-sm" /> Enter
//             </span>
//           )}
//         </button>
//       </div>
//     </div>
//   );
// };

// export default ChangeThresholdPopup;
