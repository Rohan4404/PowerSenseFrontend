// Updated DownloadReport.jsx
import React, { useState } from "react";
import { IoClose, IoChevronDown } from "react-icons/io5";
import toast from "react-hot-toast";
import { downloadMachineReport } from "../../api/Service";
import ExcelJS from "exceljs";
import { saveAs } from "file-saver";
import { exportMachineReportToExcel } from "./exportMachineReportToExcel";

function DownloadReport({ onClose, machineId }) {
  const [formData, setFormData] = useState({
    startDate: "",
    endDate: "",
    format: "json",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const buttonStyle = {
    background:
      "linear-gradient(360deg, #276C85 100%, #10C2BD 100%), linear-gradient(90deg, #205B78, #205B78)",
  };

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

    if (!formData.startDate) {
      newErrors.startDate = "Start Date is required";
    }

    if (!formData.endDate) {
      newErrors.endDate = "End Date is required";
    }

    if (
      formData.startDate &&
      formData.endDate &&
      formData.startDate > formData.endDate
    ) {
      newErrors.endDate = "End Date must be after Start Date";
    }

    return newErrors;
  };

  // Reusable CSV generator (kept as-is with minor fixes)
  const generateCSV = (report) => {
    let csv = "POWER SENSE MACHINE REPORT\n\n";
    csv += `Generated At,${report.report_generated_at}\n\n`;

    csv += "MACHINE DETAILS\n";
    csv += `Machine ID,${report.machine.machine_id}\n`;
    csv += `Machine Name,${report.machine.machine_name}\n`;
    csv += `Table Name,${report.machine.table_name}\n`;
    csv += `Latitude,${report.machine.lat}\n`;
    csv += `Longitude,${report.machine.lon}\n`;
    csv += `Status,${report.machine.active ? "Active" : "Inactive"}\n\n`;

    if (report.client) {
      csv += "CLIENT DETAILS\n";
      csv += `Organization,${report.client.organization_name}\n`;
      csv += `Admin,${report.client.admin_name}\n`;
      csv += `Email,${report.client.email}\n`;
      csv += `Phone,${report.client.phone_no}\n\n`;
    }

    csv += "SUMMARY\n";
    Object.entries(report.summary).forEach(([key, value]) => {
      csv += `${key.replace(/_/g, " ").toUpperCase()},${value}\n`;
    });
    csv += "\n";

    if (report.hourly_power_report?.length) {
      csv += "HOURLY POWER REPORT\n";
      csv +=
        "Hour,Time Range,Units(kWh),Average Power(kW),Peak Power(kW),Duration(min)\n";
      report.hourly_power_report.forEach((row) => {
        csv += `${row.hour},"${row.time_range}",${row.unit_consumed},${row.avg_power_kw},${row.peak_power_kw},${row.duration_minutes}\n`;
      });
      csv += "\n";
    }

    if (report.alerts?.length) {
      csv += "ALERTS\n";
      csv +=
        "Alert ID,Type,Value,Min Threshold,Max Threshold,Status,Created At\n";
      report.alerts.forEach((a) => {
        csv += `${a.alert_id},${a.alert_type},${a.value},${a.min_threshold || ""},${a.max_threshold || ""},${a.status},${a.created_at}\n`;
      });
      csv += "\n";
    }

    if (report.machine_events?.length) {
      csv += "MACHINE EVENTS\n";
      csv += "Event ID,Current,Power,Shot,Timestamp\n";
      report.machine_events.forEach((e) => {
        csv += `${e.id},${e.current},${e.power},${e.is_shot ? "Yes" : "No"},${e.timestamp}\n`;
      });
      csv += "\n";
    }

    csv += "SENSOR DATA\n";
    csv += "ID,Current,ADC,Power,Shot,Timestamp\n";
    report.sensor_data.forEach((s) => {
      csv += `${s.id},${s.current},${s.adc || ""},${s.power},${s.is_shot ? "Yes" : "No"},${s.timestamp}\n`;
    });

    return csv;
  };

  const handleDownload = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      const response = await downloadMachineReport(
        machineId,
        formData.startDate,
        formData.endDate,
        "json",
      );

      if (!response?.success) {
        toast.error(response?.message || "Failed to download report");
        return;
      }

      const report = response.report;

      if (formData.format === "json") {
        const blob = new Blob([JSON.stringify(report, null, 2)], {
          type: "application/json",
        });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${report.machine.machine_name}_Report.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else if (formData.format === "csv") {
        const csvContent = generateCSV(report);
        const blob = new Blob([csvContent], {
          type: "text/csv;charset=utf-8;",
        });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${report.machine.machine_name}_Report.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      } else if (formData.format === "xlsx") {
        await exportMachineReportToExcel(report);
      }

      toast.success("Report downloaded successfully");
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px] p-4">
      <div
        className="relative w-full max-w-[600px] lg:w-[32vw] lg:min-w-[600px] max-h-[90vh] overflow-y-auto rounded-xl lg:rounded-[0.6vw] border border-[#A7B7C0] px-4 py-5 lg:px-[1vw] lg:py-[1vh]"
        style={{
          background: "linear-gradient(180deg, #2C4C5C 21.63%, #172932 77.88%)",
        }}
      >
        <button
          onClick={onClose}
          className="absolute right-3 top-3 lg:right-[0.8vw] lg:top-[0.8vw] text-white text-xl lg:text-[1.2vw] hover:text-red-400"
        >
          <IoClose />
        </button>

        <h2 className="text-lg md:text-xl lg:text-[1.4vw] font-bold text-white mb-4 lg:mb-[2vh] pr-8">
          Download Machine Report
        </h2>

        {/* Start Date */}
        <div className="mb-4 lg:mb-[2vh]">
          <label
            htmlFor="startDate"
            className="block text-white text-sm lg:text-[1vw] font-medium mb-1.5 lg:mb-[0.7vh]"
          >
            From Date <span className="text-red-600">*</span>
          </label>

          <input
            id="startDate"
            type="date"
            name="startDate"
            value={formData.startDate}
            onChange={handleChange}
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
      focus:outline-none
    "
          />

          {errors.startDate && (
            <p className="text-red-400 text-xs lg:text-[0.7vw] mt-1 lg:mt-[0.5vh]">
              {errors.startDate}
            </p>
          )}
        </div>

        {/* End Date */}
        <div className="mb-4 lg:mb-[2vh]">
          <label
            htmlFor="endDate"
            className="block text-white text-sm lg:text-[1vw] font-medium mb-1.5 lg:mb-[0.7vh]"
          >
            To Date <span className="text-red-600">*</span>
          </label>

          <input
            id="endDate"
            type="date"
            name="endDate"
            value={formData.endDate}
            onChange={handleChange}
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
      focus:outline-none
    "
          />

          {errors.endDate && (
            <p className="text-red-400 text-xs lg:text-[0.7vw] mt-1 lg:mt-[0.5vh]">
              {errors.endDate}
            </p>
          )}
        </div>
        <div className="mb-4 lg:mb-[2vh] relative">
          <label
            htmlFor="format"
            className="block text-white text-sm lg:text-[1vw] font-medium mb-1.5 lg:mb-[0.7vh]"
          >
            Select Format <span className="text-red-600">*</span>
          </label>

          <select
            id="format"
            name="format"
            value={formData.format}
            onChange={handleChange}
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
      appearance-none
      focus:outline-none
    "
          >
            <option value="json" className="text-black">
              JSON
            </option>

            <option value="csv" className="text-black">
              CSV
            </option>

            <option value="xlsx" className="text-black">
              Excel (.xlsx)
            </option>
          </select>

          <IoChevronDown
            className="
      absolute
      right-3
      lg:right-[1vw]
      top-[68%]
      -translate-y-1/2
      text-white
      pointer-events-none
    "
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lg:gap-[0.8vw] mt-4 lg:mt-[3vh]">
          <button
            onClick={onClose}
            className="h-11 lg:h-[5vh] rounded-lg lg:rounded-[0.3vw] border border-[#10C2BD] text-white text-sm lg:text-base font-semibold"
            style={buttonStyle}
          >
            Cancel
          </button>
          <button
            onClick={handleDownload}
            disabled={loading}
            className="h-11 lg:h-[5vh] rounded-lg lg:rounded-[0.3vw] border border-[#10C2BD] text-white text-sm lg:text-base font-semibold disabled:opacity-50"
            style={buttonStyle}
          >
            {loading ? "Downloading..." : "Download Report"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default DownloadReport;

// import React, { useState } from "react";
// import { IoClose, IoChevronDown } from "react-icons/io5";
// import toast from "react-hot-toast";
// import { downloadMachineReport } from "../../api/Service";
// import ExcelJS from "exceljs";
// import { saveAs } from "file-saver";
// import { exportMachineReportToExcel } from "../../utils/exportMachineReportToExcel";

// function DownloadReport({ onClose, machineId }) {
//   const [formData, setFormData] = useState({
//     startDate: "",
//     endDate: "",
//     format: "json",
//   });

//   const [errors, setErrors] = useState({});
//   const [loading, setLoading] = useState(false);

//   const buttonStyle = {
//     background:
//       "linear-gradient(360deg, #276C85 100%, #10C2BD 100%), linear-gradient(90deg, #205B78, #205B78)",
//   };

//   const handleChange = (e) => {
//     setFormData((prev) => ({
//       ...prev,
//       [e.target.name]: e.target.value,
//     }));

//     setErrors((prev) => ({
//       ...prev,
//       [e.target.name]: "",
//     }));
//   };

//   const validate = () => {
//     const newErrors = {};

//     if (!formData.startDate) {
//       newErrors.startDate = "Start Date is required";
//     }

//     if (!formData.endDate) {
//       newErrors.endDate = "End Date is required";
//     }

//     if (
//       formData.startDate &&
//       formData.endDate &&
//       formData.startDate > formData.endDate
//     ) {
//       newErrors.endDate = "End Date must be after Start Date";
//     }

//     return newErrors;
//   };

//   const handleDownload = async () => {
//     const validationErrors = validate();

//     if (Object.keys(validationErrors).length) {
//       setErrors(validationErrors);
//       return;
//     }

//     setLoading(true);

//     try {
//       const response = await downloadMachineReport(
//         machineId,
//         formData.startDate,
//         formData.endDate,
//         "json", // Always fetch JSON from API
//       );

//       if (!response?.success) {
//         toast.error(response?.message || "Failed to download report");
//         return;
//       }

//       const report = response.report;

//       // ---------------- JSON Download ----------------
//       if (formData.format === "json") {
//         const blob = new Blob([JSON.stringify(report, null, 2)], {
//           type: "application/json",
//         });

//         const url = window.URL.createObjectURL(blob);

//         const link = document.createElement("a");
//         link.href = url;
//         link.download = `${report.machine.machine_name}_Report.json`;

//         document.body.appendChild(link);
//         link.click();
//         document.body.removeChild(link);

//         window.URL.revokeObjectURL(url);
//       }

//       // ---------------- CSV Download ----------------
//       else if (formData.format === "csv") {
//         let csv = "";

//         csv += "POWER SENSE MACHINE REPORT\n\n";

//         csv += `Generated At,${report.report_generated_at}\n\n`;

//         csv += "MACHINE DETAILS\n";
//         csv += `Machine ID,${report.machine.machine_id}\n`;
//         csv += `Machine Name,${report.machine.machine_name}\n`;
//         csv += `Table Name,${report.machine.table_name}\n`;
//         csv += `Latitude,${report.machine.lat}\n`;
//         csv += `Longitude,${report.machine.lon}\n`;
//         csv += `Status,${report.machine.active ? "Active" : "Inactive"}\n\n`;

//         if (report.client) {
//           csv += "CLIENT DETAILS\n";
//           csv += `Organization,${report.client.organization_name}\n`;
//           csv += `Admin,${report.client.admin_name}\n`;
//           csv += `Email,${report.client.email}\n`;
//           csv += `Phone,${report.client.phone_no}\n\n`;
//         }

//         csv += "SUMMARY\n";
//         Object.entries(report.summary).forEach(([key, value]) => {
//           csv += `${key},${value}\n`;
//         });

//         csv += "\n";

//         if (report.hourly_power_report?.length) {
//           csv += "HOURLY POWER REPORT\n";
//           csv +=
//             "Hour,Time Range,Units(kWh),Average Power(kW),Peak Power(kW),Duration(min)\n";

//           report.hourly_power_report.forEach((row) => {
//             csv += `${row.hour},"${row.time_range}",${row.unit_consumed},${row.avg_power_kw},${row.peak_power_kw},${row.duration_minutes}\n`;
//           });

//           csv += "\n";
//         }

//         if (report.alerts?.length) {
//           csv += "ALERTS\n";
//           csv +=
//             "Alert ID,Type,Value,Min Threshold,Max Threshold,Status,Created At\n";

//           report.alerts.forEach((a) => {
//             csv += `${a.alert_id},${a.alert_type},${a.value},${a.min_threshold},${a.max_threshold},${a.status},${a.created_at}\n`;
//           });

//           csv += "\n";
//         }

//         if (report.machine_events?.length) {
//           csv += "MACHINE EVENTS\n";
//           csv += "Current,Power,Shot,Timestamp\n";

//           report.machine_events.forEach((e) => {
//             csv += `${e.current},${e.power},${e.is_shot ? "Yes" : "No"},${e.timestamp}\n`;
//           });

//           csv += "\n";
//         }

//         csv += "SENSOR DATA\n";
//         csv += "ID,Current,ADC,Power,Shot,Timestamp\n";

//         report.sensor_data.forEach((s) => {
//           csv += `${s.id},${s.current},${s.adc},${s.power},${
//             s.is_shot ? "Yes" : "No"
//           },${s.timestamp}\n`;
//         });

//         const blob = new Blob([csv], {
//           type: "text/csv;charset=utf-8;",
//         });

//         const url = window.URL.createObjectURL(blob);

//         const link = document.createElement("a");
//         link.href = url;
//         link.download = `${report.machine.machine_name}_Report.csv`;

//         document.body.appendChild(link);
//         link.click();
//         document.body.removeChild(link);

//         window.URL.revokeObjectURL(url);
//       }

//       toast.success("Report downloaded successfully");
//       onClose();
//     } catch (err) {
//       console.error(err);
//       toast.error("Something went wrong");
//     } finally {
//       setLoading(false);
//     }
//   };

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px]">
//       <div
//         className="
//           relative
//           w-[32vw]
//           min-w-[600px]
//           rounded-[0.6vw]
//           border
//           border-[#A7B7C0]
//           px-[1vw]
//           py-[1vh]
//         "
//         style={{
//           background: "linear-gradient(180deg, #2C4C5C 21.63%, #172932 77.88%)",
//         }}
//       >
//         <button
//           onClick={onClose}
//           className="
//             absolute
//             right-[0.8vw]
//             top-[0.8vw]
//             text-white
//             text-[1.2vw]
//             hover:text-red-400
//           "
//         >
//           <IoClose />
//         </button>

//         <h2 className="text-[1.4vw] font-bold text-white mb-[2vh]">
//           Download Machine Report
//         </h2>

//         {/* Start Date */}
//         <div className="mb-[2vh]">
//           <input
//             type="date"
//             name="startDate"
//             value={formData.startDate}
//             onChange={handleChange}
//             className="
//               w-full
//               h-[5.5vh]
//               px-[0.8vw]
//               rounded-[0.4vw]
//               border
//               border-[#D4DCE0]
//               bg-transparent
//               text-white
//               text-[0.9vw]
//               focus:outline-none
//             "
//           />

//           {errors.startDate && (
//             <p className="text-red-400 text-[0.7vw] mt-[0.5vh]">
//               {errors.startDate}
//             </p>
//           )}
//         </div>

//         {/* End Date */}
//         <div className="mb-[2vh]">
//           <input
//             type="date"
//             name="endDate"
//             value={formData.endDate}
//             onChange={handleChange}
//             className="
//               w-full
//               h-[5.5vh]
//               px-[0.8vw]
//               rounded-[0.4vw]
//               border
//               border-[#D4DCE0]
//               bg-transparent
//               text-white
//               text-[0.9vw]
//               focus:outline-none
//             "
//           />

//           {errors.endDate && (
//             <p className="text-red-400 text-[0.7vw] mt-[0.5vh]">
//               {errors.endDate}
//             </p>
//           )}
//         </div>

//         {/* Format */}
//         <div className="mb-[2vh] relative">
//           <select
//             name="format"
//             value={formData.format}
//             onChange={handleChange}
//             className="
//               w-full
//               h-[5.5vh]
//               px-[0.8vw]
//               rounded-[0.4vw]
//               border
//               border-[#D4DCE0]
//               bg-transparent
//               text-white
//               text-[0.9vw]
//               appearance-none
//               focus:outline-none
//             "
//           >
//             <option value="json" className="text-black">
//               JSON
//             </option>

//             <option value="csv" className="text-black">
//               CSV
//             </option>
//             <option value="xlsx" className="text-black">
//               Excel (.xlsx)
//             </option>
//           </select>

//           <IoChevronDown
//             className="
//               absolute
//               right-[1vw]
//               top-1/2
//               -translate-y-1/2
//               text-white
//               pointer-events-none
//             "
//           />
//         </div>

//         <div className="grid grid-cols-2 gap-[0.8vw] mt-[3vh]">
//           <button
//             onClick={onClose}
//             className="
//               h-[5vh]
//               rounded-[0.3vw]
//               border
//               border-[#10C2BD]
//               text-white
//               font-semibold
//             "
//             style={buttonStyle}
//           >
//             Cancel
//           </button>

//           <button
//             onClick={handleDownload}
//             disabled={loading}
//             className="
//               h-[5vh]
//               rounded-[0.3vw]
//               border
//               border-[#10C2BD]
//               text-white
//               font-semibold
//               disabled:opacity-50
//             "
//             style={buttonStyle}
//           >
//             {loading ? "Downloading..." : "Download Report"}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default DownloadReport;
// import React, { useState, useEffect } from "react";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import { FaChevronDown, FaTimes } from "react-icons/fa";
// import axios from "axios";
// import { saveAs } from "file-saver";
// import jsPDF from "jspdf";
// import autoTable from "jspdf-autotable";
// import { apiURL2 } from "../../api/Client";

// const CustomDateInput = React.forwardRef(({ value, onClick }, ref) => (
//   <div
//     onClick={onClick}
//     ref={ref}
//     className="flex items-center justify-around bg-white text-black rounded-md border border-gray-300 px-2 h-[36px] w-[140px] text-sm font-medium cursor-pointer"
//   >
//     <span>{value || "dd/mm/yy"}</span>
//     <FaChevronDown className="text-xs text-gray-500" />
//   </div>
// ));

// const DownloadReport = ({ isOpen, onClose, api, machineId }) => {
//   const [startDate, setStartDate] = useState(null);
//   const [endDate, setEndDate] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);
//   const [error, setError] = useState(null);

//   // Set default dates to last 5 days
//   useEffect(() => {
//     const today = new Date();
//     const fiveDaysAgo = new Date();
//     fiveDaysAgo.setDate(today.getDate() - 5);
//     setStartDate(fiveDaysAgo);
//     setEndDate(today);
//   }, []);

//   const formatDateForAPI = (date) => {
//     const year = date.getFullYear();
//     const month = String(date.getMonth() + 1).padStart(2, "0");
//     const day = String(date.getDate()).padStart(2, "0");
//     return `${year}-${month}-${day}`;
//   };

//   const formatDateForDisplay = (date) => {
//     const day = String(date.getDate()).padStart(2, "0");
//     const month = String(date.getMonth() + 1).padStart(2, "0");
//     const year = date.getFullYear();
//     return `${day}/${month}/${year}`;
//   };

//   // Attempt to add icon (with error handling and left alignment)
//   const addImageToPDF = (doc, pageWidth) => {
//     return new Promise((resolve) => {
//       const img = new Image();
//       img.src = "/psLogo.png"; // Ensure this path is correct in your public folder
//       img.onload = () => {
//         try {
//           doc.addImage(img, "PNG", 20, 10, 20, 20); // Left-aligned at x=20
//           resolve();
//         } catch (e) {
//           console.warn("Failed to load icon:", e);
//           resolve(); // Continue even if image fails
//         }
//       };
//       img.onerror = () => {
//         console.warn("Failed to load icon: Image not found or invalid");
//         resolve(); // Continue even if image fails
//       };
//     });
//   };

//   // Function to check if there's enough space on the page, add new page if needed
//   const checkPageSpace = (doc, currentY, requiredHeight) => {
//     const pageHeight = doc.internal.pageSize.getHeight();
//     const marginBottom = 20; // Ensure bottom margin
//     if (currentY + requiredHeight > pageHeight - marginBottom) {
//       doc.addPage();
//       return 20; // Start at top of new page
//     }
//     return currentY;
//   };

//   const generatePDF = (
//     totalShotCount,
//     shotDistribution,
//     sensorData,
//     startDate,
//     endDate,
//   ) => {
//     const doc = new jsPDF();
//     const pageWidth = doc.internal.pageSize.getWidth();

//     const startDateStr = formatDateForDisplay(startDate);
//     const endDateStr = formatDateForDisplay(endDate);
//     const machineName = shotDistribution[0]?.machine_name || "Unknown Machine";

//     // Header
//     doc.setFontSize(20);
//     doc.setTextColor(0, 102, 204);
//     doc.text("Machine Performance Report", pageWidth / 2, 20, {
//       align: "center",
//     });
//     doc.setLineWidth(0.5);

//     doc.setFontSize(16);
//     doc.setTextColor(0, 0, 0);
//     doc.text(`Machine: ${machineName}`, pageWidth / 2, 30, {
//       align: "center",
//     });

//     doc.setFontSize(12);
//     doc.text(`Date Range: ${startDateStr} - ${endDateStr}`, pageWidth / 2, 40, {
//       align: "center",
//     });

//     // Add icon asynchronously
//     (async () => {
//       await addImageToPDF(doc, pageWidth);

//       // Machine Location Section
//       let currentY = checkPageSpace(doc, 50, 100);
//       doc.setFontSize(14);
//       doc.text("Machine Location", 20, currentY);
//       doc.line(20, currentY + 2, 80, currentY + 2); // Underline Machine Location
//       currentY += 10;
//       try {
//         doc.addImage("/map2.png", "PNG", 20, currentY, 170, 120); // Machine location screenshot
//       } catch (e) {
//         console.warn("Failed to load machine location image:", e);
//         doc.text(
//           "Machine location screenshot placeholder (replace with actual image)",
//           20,
//           currentY + 10,
//         );
//       }

//       // Move to page 2 for Total Production Count
//       doc.addPage();
//       currentY = 20;

//       // Total Production Count
//       currentY = checkPageSpace(doc, currentY, 20);
//       doc.setFontSize(14);
//       doc.text("Total Production Count", 20, currentY);
//       doc.line(20, currentY + 2, 80, currentY + 2); // Underline Total Production Count
//       doc.setFontSize(16);
//       doc.setFont("helvetica", "bold");
//       doc.text(`${totalShotCount}`, 20, currentY + 10);
//       doc.setFont("helvetica", "normal");

//       // Production Count Per Hour
//       currentY = checkPageSpace(doc, currentY + 20, 30);
//       doc.setFontSize(14);
//       doc.text("Production Count Per Hour (9 AM - 6 PM)", 20, currentY);
//       doc.line(20, currentY + 2, 100, currentY + 2); // Underline Production Count Per Hour

//       // Production Count Description
//       doc.setFontSize(12);
//       const productionText =
//         "The production count indicates the total number of units or cycles completed by the machine during the monitoring period between 9:00 AM and 6:00 PM. This metric is crucial for assessing productivity and correlating it with power and current usage to evaluate overall machine efficiency. It also aids in identifying downtimes or underperformance in real-time.";
//       const productionTextSplit = doc.splitTextToSize(
//         productionText,
//         pageWidth - 40,
//       );
//       doc.text(productionTextSplit, 20, currentY + 10);

//       // Hourly Production Count Table (9 AM to 6 PM)
//       currentY = checkPageSpace(
//         doc,
//         currentY + productionTextSplit.length * 5 + 10,
//         50,
//       );
//       autoTable(doc, {
//         startY: currentY,
//         head: [["Date", "Hour Range", "Shot Count"]],
//         body: shotDistribution.map((point) => [
//           point.date,
//           point.hour_range,
//           point.shot_count,
//         ]),
//         theme: "grid",
//         headStyles: {
//           fillColor: [230, 240, 255],
//           textColor: [0, 0, 0],
//           fontStyle: "bold",
//         },
//         margin: { left: 20, right: 20 },
//       });

//       // Get table height to position graph correctly
//       const tableHeight = doc.lastAutoTable.finalY - currentY;
//       currentY = checkPageSpace(doc, currentY + tableHeight + 10, 100);

//       // Production Count Graph
//       doc.setFontSize(12);
//       doc.text("Production Count Graph", 20, currentY);
//       doc.line(20, currentY + 2, 90, currentY + 2); // Underline Production Count Graph
//       currentY += 5;
//       try {
//         doc.addImage("/production1.png", "PNG", 20, currentY, 170, 120);
//       } catch (e) {
//         console.warn("Failed to load production count graph:", e);
//         doc.text(
//           "Production count graph placeholder (replace with actual image)",
//           20,
//           currentY + 10,
//         );
//       }

//       // Current Consumption Per Hour (on new page)
//       doc.addPage();
//       currentY = 20;
//       doc.setFontSize(14);
//       doc.text("Current Consumption Per Hour (9 AM - 6 PM)", 20, currentY);
//       doc.line(20, currentY + 2, 110, currentY + 2); // Underline Current Consumption Per Hour

//       // Current Consumption Description
//       doc.setFontSize(12);
//       const currentText =
//         "The current data represents the real-time electrical load drawn by the machine during its operation between 9:00 AM and 6:00 PM. Monitoring current levels helps identify abnormal spikes or drops that may indicate potential issues such as overload, idle states, or equipment faults. This data is essential for diagnosing electrical health and ensuring stable operation.";
//       const currentTextSplit = doc.splitTextToSize(currentText, pageWidth - 40);
//       doc.text(currentTextSplit, 20, currentY + 10);

//       // Hourly Current Table (9 AM to 6 PM)
//       currentY = checkPageSpace(
//         doc,
//         currentY + currentTextSplit.length * 5 + 10,
//         50,
//       );
//       autoTable(doc, {
//         startY: currentY,
//         head: [["Date", "Hour Range", "Avg Current (A)"]],
//         body: sensorData
//           .filter((point) => {
//             const hour = parseInt(point.hour_range.split(":")[0], 10);
//             return hour >= 9 && hour < 18;
//           })
//           .map((point) => [point.date, point.hour_range, point.avg_current]),
//         theme: "grid",
//         headStyles: {
//           fillColor: [230, 240, 255],
//           textColor: [0, 0, 0],
//           fontStyle: "bold",
//         },
//         margin: { left: 20, right: 20 },
//       });

//       // Get table height to position graph correctly
//       const currentTableHeight = doc.lastAutoTable.finalY - currentY;
//       currentY = checkPageSpace(doc, currentY + currentTableHeight + 10, 100);

//       // Current Consumption Graph
//       doc.setFontSize(12);
//       doc.text("Current Consumption Graph", 20, currentY);
//       doc.line(20, currentY + 2, 100, currentY + 2); // Underline Current Consumption Graph
//       currentY += 5;
//       try {
//         doc.addImage("/current.png", "PNG", 20, currentY, 170, 120);
//       } catch (e) {
//         console.warn("Failed to load current graph:", e);
//         doc.text(
//           "Current graph placeholder (replace with actual image)",
//           20,
//           currentY + 10,
//         );
//       }

//       // Current Consumption Full Day Data (on new page)
//       doc.addPage();
//       currentY = 20;
//       doc.setFontSize(14);
//       doc.text("Current Consumption Full Day Data", 20, currentY);
//       doc.line(20, currentY + 2, 120, currentY + 2); // Underline Current Consumption Full Day Data

//       // Current Full Day Description
//       doc.setFontSize(12);
//       const fullDayText =
//         "This section displays the real-time current consumption data collected at 2-second intervals from the sensor. The graph provides a detailed view of current fluctuations throughout the monitoring period, enabling precise analysis of load behavior. By visualizing the full dataset in a modal, users can easily inspect trends, detect anomalies, and evaluate machine performance dynamically.";
//       const fullDayTextSplit = doc.splitTextToSize(fullDayText, pageWidth - 40);
//       doc.text(fullDayTextSplit, 20, currentY + 10);

//       // Add Current Full Day Graph (no table, just description and graph)
//       currentY = checkPageSpace(
//         doc,
//         currentY + fullDayTextSplit.length * 5 + 10,
//         100,
//       );
//       doc.setFontSize(12);
//       currentY += 5;
//       try {
//         doc.addImage("/currrentfull.png", "PNG", 20, currentY, 170, 120);
//       } catch (e) {
//         console.warn("Failed to load current full day graph:", e);
//         doc.text(
//           "Current full day graph placeholder (replace with actual image)",
//           20,
//           currentY + 10,
//         );
//       }

//       // Peak Power Per Hour (on new page)
//       doc.addPage();
//       currentY = 20;
//       doc.setFontSize(14);
//       doc.text("Peak Power Per Hour (9 AM - 6 PM)", 20, currentY);
//       doc.line(20, currentY + 2, 80, currentY + 2); // Underline Peak Power Per Hour

//       // Peak Power Description
//       doc.setFontSize(12);
//       const powerText =
//         "Power data reflects the total energy usage of the machine over time between 9:00 AM and 6:00 PM. By analyzing power consumption patterns, organizations can evaluate energy efficiency, detect inefficiencies, and implement cost-saving strategies. Consistent monitoring supports optimal energy management and operational planning.";
//       const powerTextSplit = doc.splitTextToSize(powerText, pageWidth - 40);
//       doc.text(powerTextSplit, 20, currentY + 10);

//       // Peak Power Table (9 AM to 6 PM)
//       currentY = checkPageSpace(
//         doc,
//         currentY + powerTextSplit.length * 5 + 10,
//         50,
//       );
//       autoTable(doc, {
//         startY: currentY,
//         head: [
//           [
//             "Date",
//             "Hour Range",
//             "Max Power (W)",
//             "Total Power (W)",
//             "Units Consumed (kWh)",
//           ],
//         ],
//         body: sensorData
//           .filter((point) => {
//             const hour = parseInt(point.hour_range.split(":")[0], 10);
//             return hour >= 9 && hour < 18;
//           })
//           .map((point) => [
//             point.date,
//             point.hour_range,
//             point.max_power,
//             point.total_power,
//             point.units_consumed,
//           ]),
//         theme: "grid",
//         headStyles: {
//           fillColor: [230, 240, 255],
//           textColor: [0, 0, 0],
//           fontStyle: "bold",
//         },
//         margin: { left: 20, right: 20 },
//       });

//       // Get table height to position graph correctly
//       const powerTableHeight = doc.lastAutoTable.finalY - currentY;
//       currentY = checkPageSpace(doc, currentY + powerTableHeight + 10, 100);

//       // Peak Power Graph
//       doc.setFontSize(12);
//       doc.text("Peak Power Graph", 20, currentY);
//       doc.line(20, currentY + 2, 80, currentY + 2); // Underline Peak Power Graph
//       currentY += 5;
//       try {
//         doc.addImage("/production1.png", "PNG", 20, currentY, 170, 120);
//       } catch (e) {
//         console.warn("Failed to load peak power graph:", e);
//         doc.text(
//           "Peak power graph placeholder (replace with actual image)",
//           20,
//           currentY + 10,
//         );
//       }

//       // Save the PDF with dynamic name
//       const pdfName = `${machineName} - ${startDateStr} - ${endDateStr}.pdf`;
//       doc.save(pdfName);
//     })();
//   };

//   const handleDownload = async () => {
//     if (!startDate || !endDate) {
//       setError("Please select both dates.");
//       return;
//     }

//     if (startDate > endDate) {
//       setError("Start date cannot be after end date.");
//       return;
//     }

//     setIsLoading(true);
//     setError(null);

//     try {
//       const formattedStartDate = formatDateForAPI(startDate);
//       const formattedEndDate = formatDateForAPI(endDate);

//       const start = new Date(startDate);
//       start.setHours(0, 0, 0, 0);
//       const end = new Date(endDate);
//       end.setHours(23, 59, 59, 999);

//       // Get current time for filtering future hours on the current day
//       const currentDateTime = new Date();
//       const currentHour = currentDateTime.getHours();
//       const isTodaySelected =
//         formatDateForAPI(endDate) === formatDateForAPI(currentDateTime);

//       const response = await axios.get(
//         `${apiURL2}/sensor/data/TestMachine1/download?startDate=${formattedStartDate}&endDate=${formattedEndDate}`,
//       );
//       const apiResponse = response.data;

//       if (apiResponse?.success) {
//         const { total_shot_count, hourly_shot_distribution, data } =
//           apiResponse;

//         // Filter shot distribution for 9 AM to 6 PM
//         const sortedShotDistribution = hourly_shot_distribution
//           .filter((point) => {
//             const hour = parseInt(point.hour_range.split(":")[0], 10);
//             return (
//               point.date &&
//               point.hour_range &&
//               point.shot_count != null &&
//               hour >= 9 &&
//               hour < 18
//             );
//           })
//           .sort((a, b) => {
//             const dateA = new Date(a.date);
//             const dateB = new Date(b.date);
//             if (dateA.getTime() !== dateB.getTime()) {
//               return dateA - dateB;
//             }
//             return (
//               parseInt(a.hour_range.split(":")[0], 10) -
//               parseInt(b.hour_range.split(":")[0], 10)
//             );
//           });

//         // Filter sensor data for 9 AM to 6 PM and exclude future hours for today
//         const filteredData = data
//           .filter((point) => {
//             const pointDate = new Date(point.timestamp);
//             const hour = pointDate.getHours();
//             const isPointToday =
//               formatDateForAPI(pointDate) === formatDateForAPI(currentDateTime);

//             // Filter conditions
//             return (
//               point.timestamp &&
//               !isNaN(pointDate.getTime()) &&
//               point.current !== undefined &&
//               point.current !== null &&
//               pointDate >= start &&
//               pointDate <= end &&
//               hour >= 9 &&
//               hour < 18 &&
//               // Exclude future hours for the current day
//               (!isPointToday || (isPointToday && hour <= currentHour))
//             );
//           })
//           .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

//         const groupedData = {};
//         filteredData.forEach((point) => {
//           const date = new Date(point.timestamp);
//           const dateStr = date.toLocaleDateString("en-GB");
//           const hour = date.getHours();
//           const hourRange = `${hour.toString().padStart(2, "0")}:00-${(hour + 1)
//             .toString()
//             .padStart(2, "0")}:00`;
//           const key = `${dateStr}_${hourRange}`;
//           const power = ((point.current * 440) / 1000).toFixed(2);

//           if (!groupedData[key]) {
//             groupedData[key] = {
//               date: dateStr,
//               hour_range: hourRange,
//               currents: [],
//               total_power: 0,
//               count: 0,
//               max_power: -Infinity,
//             };
//           }
//           groupedData[key].currents.push(point.current);
//           groupedData[key].total_power += parseFloat(power);
//           groupedData[key].count++;
//           groupedData[key].max_power = Math.max(
//             groupedData[key].max_power,
//             parseFloat(power),
//           );
//         });

//         const sensorData = Object.values(groupedData)
//           .map((group) => ({
//             date: group.date,
//             hour_range: group.hour_range,
//             avg_current: (
//               group.currents.reduce((sum, curr) => sum + curr, 0) /
//               group.currents.length
//             ).toFixed(2),
//             max_power: group.max_power.toFixed(2),
//             total_power: group.total_power.toFixed(2),
//             units_consumed: (group.total_power / 1000).toFixed(2),
//             duration: 60,
//           }))
//           .sort((a, b) => {
//             const dateA = new Date(a.date.split("/").reverse().join("-"));
//             const dateB = new Date(b.date.split("/").reverse().join("-"));
//             if (dateA.getTime() !== dateB.getTime()) {
//               return dateA - dateB;
//             }
//             return (
//               parseInt(a.hour_range.split(":")[0], 10) -
//               parseInt(b.hour_range.split(":")[0], 10)
//             );
//           });

//         if (sortedShotDistribution.length === 0 && sensorData.length === 0) {
//           setError(
//             "No data available for the selected date range between 9:00 AM and 6:00 PM.",
//           );
//           return;
//         }

//         generatePDF(
//           total_shot_count,
//           sortedShotDistribution,
//           sensorData,
//           startDate,
//           endDate,
//         );
//         onClose();
//       } else {
//         setError("Failed to fetch data. Please try again.");
//       }
//     } catch (err) {
//       console.error("Download error:", err);
//       setError("Failed to fetch data. Please try again.");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   if (!isOpen) return null;

//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm">
//       <div className="relative w-full max-w-lg p-6 bg-[#000000] rounded-lg shadow-2xl border border-[#00ffff]">
//         <div className="flex items-center justify-between mb-4">
//           <h2 className="text-xl font-semibold text-white">Generate Report</h2>
//           <button
//             onClick={onClose}
//             className="p-2 bg-white rounded-full shadow-md hover:bg-[#00ffff] transition"
//             aria-label="Close"
//           >
//             <FaTimes className="w-5 h-5 text-black" />
//           </button>
//         </div>

//         <div className="space-y-4">
//           <div className="flex flex-col sm:flex-row sm:space-x-4">
//             <div className="flex-1">
//               <label className="block mb-2 text-sm font-medium text-white">
//                 Start Date
//               </label>
//               <DatePicker
//                 selected={startDate}
//                 onChange={(date) => setStartDate(date)}
//                 dateFormat="dd/MM/yyyy"
//                 calendarClassName="custom-datepicker"
//                 customInput={<CustomDateInput />}
//                 maxDate={new Date()}
//                 placeholderText="dd/mm/yy"
//               />
//             </div>

//             <div className="flex-1">
//               <label className="block mb-2 text-sm font-medium text-white">
//                 End Date
//               </label>
//               <DatePicker
//                 selected={endDate}
//                 onChange={(date) => setEndDate(date)}
//                 dateFormat="dd/MM/yyyy"
//                 calendarClassName="custom-datepicker"
//                 customInput={<CustomDateInput />}
//                 maxDate={new Date()}
//                 placeholderText="dd/mm/yy"
//               />
//             </div>
//           </div>

//           {error && <p className="text-sm text-red-500">{error}</p>}

//           <button
//             onClick={handleDownload}
//             disabled={isLoading}
//             className={`w-full px-4 py-2 text-sm font-semibold text-white transition-all duration-200 rounded-lg shadow-md ${
//               isLoading
//                 ? "bg-gray-500 cursor-not-allowed"
//                 : "bg-green-600 hover:bg-green-700"
//             }`}
//           >
//             {isLoading ? (
//               <div className="flex items-center justify-center">
//                 <div className="w-5 h-5 mr-2 border-2 border-white rounded-full border-t-transparent animate-spin"></div>
//                 Downloading...
//               </div>
//             ) : (
//               "Generate PDF Report"
//             )}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default DownloadReport;
