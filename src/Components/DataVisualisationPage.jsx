import React, { useEffect, useState } from "react";
import NavbarPage from "./Navbar";
import CurrentGraph from "./Graph/CurrentGraph";
import CurrentGraphModal from "./Graph/CurrentGraphModal";
import PeakPowerGraph from "./Graph/PeakPowerGraph";
import MachineLocation from "./Map/MachineLocation";
import TablePowerData from "./Table/TablePowerData";
import { getSensorInfoById } from "../api/Service";
import { FaDownload, FaEye } from "react-icons/fa";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { useParams } from "react-router-dom";

import { getAvailableDates } from "../api/Service";
import UpdateThresholdModal from "./common/UpdateThresholdModal";
import DownloadReport from "./utils/DownloadReport";
import LoadingSpinner from "./common/LoadingSpinner";

function DataVisualisationPage() {
  const [showThresholdModal, setShowThresholdModal] = useState(false);
  const { machineId } = useParams();
  const [sensorData, setSensorData] = useState(null);
  const [availableDates, setAvailableDates] = useState([]);
  const [showCurrentGraphModal, setShowCurrentGraphModal] = useState(false);
  const [showPeakPowerModal, setShowPeakPowerModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);

  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const role = sessionStorage.getItem("role");

  const [loading, setLoading] = useState(true);
  const fetchSensorDetails = async () => {
    try {
      // const machineId = sessionStorage.getItem("machineId");

      if (!machineId) {
        console.log("Sensor ID not found");
        return;
      }

      const response = await getSensorInfoById(machineId);

      console.log("respons eis", response, machineId);

      if (response?.success) {
        setSensorData(response.data);

        // Fetch available dates
        if (response.data?.table_name) {
          fetchAvailableDates(response.data.table_name);
        }
      } else {
        console.log("API success is false");
      }
    } catch (error) {
      console.error("Fetch sensor error:", error);
    } finally {
      setLoading(false);
    }
  };
  const fetchAvailableDates = async (tableName) => {
    try {
      const today = new Date();

      const year = today.getFullYear();
      const month = today.getMonth() + 1;

      // console.log("Calling API with:", tableName, year, month);

      const response = await getAvailableDates(tableName);

      if (response?.success) {
        const sortedDates = [...response.dates].sort(
          (a, b) => new Date(b) - new Date(a),
        );

        setAvailableDates(sortedDates);

        if (sortedDates.length) {
          setSelectedDate(sortedDates[0]);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchSensorDetails();
  }, []);

  return (
    <div className="h-screen bg-[#060D1A] text-white flex flex-col overflow-hidden">
      <NavbarPage />

      <div className="flex-1 p-4 lg:p-[1vw] px-4 md:px-6 lg:px-[4.5vw] flex flex-col gap-3 lg:gap-[0.5vw] overflow-y-auto lg:overflow-hidden">
        {/* Machine Title */}
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 shrink-0">
          <h2 className="text-lg md:text-xl lg:text-[1.3vw] font-semibold">
            {loading ? (
              <span className="inline-block w-40 h-6 bg-white/10 rounded animate-pulse" />
            ) : (
              sensorData?.machine_name || "Machine"
            )}
          </h2>

          <div className="flex flex-col xs:flex-row sm:flex-row items-stretch sm:items-center gap-2 lg:gap-[0.5vw]">
            {/* Date Picker */}
            <div
              className="
    flex
    items-center
    gap-2
    lg:gap-[0.5vw]
    px-3
    py-2
    lg:px-[0.6vw]
    lg:py-[0.7vh]
    rounded-md
    lg:rounded-[0.25vw]
    border
    border-[#19D3F3]
    bg-[#276C85]
  "
            >
              <span className="text-base lg:text-[1vw] whitespace-nowrap">
                Select Date:
              </span>

              <DatePicker
                selected={selectedDate ? new Date(selectedDate) : null}
                onChange={(date) =>
                  setSelectedDate(date.toISOString().split("T")[0])
                }
                includeDates={availableDates.map((date) => new Date(date))}
                dateFormat="yyyy-MM-dd"
                className="bg-transparent text-white outline-none border-none text-base lg:text-[1vw] w-full sm:w-28 lg:w-[5.5vw]"
                disabled={loading}
              />
            </div>

            {/* Export Button */}
            <button
              className="
        flex
        items-center
        justify-center
        gap-2
        lg:gap-[0.3vw]
        border
        border-[#10C2BD]
        rounded-md
        lg:rounded-[0.3vw]
         px-3
    py-2
    lg:px-[0.6vw]
    lg:py-[0.7vh]
    text-base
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
              onClick={() => setShowDownloadModal(true)}
              disabled={loading}
            >
              <FaDownload />
              Export Report
            </button>
          </div>
        </div>

        {/* Machine Name */}
        <div className="shrink-0">
          <h2 className="text-[1.3vw] font-semibold">
            {/* {sensorData?.machine_name || "Machine"} */}
          </h2>
        </div>

        {/* Top Section */}
        <div
          className="
            flex-[0.65]
            min-h-0
            flex
            flex-col
            lg:flex-row
            gap-[0.5vw]
          "
        >
          {/* Map Container */}
          <div
            className="
              flex-1
              min-h-0
              rounded-[0.5vw]
              bg-[#132D3A80]
              border border-[#2D4E61]
              p-[0.8vw]
              flex
              flex-col
            "
          >
            <h3 className="text-base font-semibold lg:text-[1.1vw] mb-2 lg:mb-[1vh]">
              Machine Location
            </h3>

            <div
              className="
                relative
                flex-1
                min-h-[220px]
                lg:min-h-0
                w-full
                rounded-md
                lg:rounded-[0.3vw]
                border border-[#2D4E61]
                bg-[#0D1E29]
                overflow-hidden
              "
            >
              {loading ? (
                <div className="absolute inset-0 flex items-center justify-center">
                  <LoadingSpinner size="md" message="Loading map..." />
                </div>
              ) : sensorData?.lat != null && sensorData?.lon != null ? (
                <MachineLocation lat={sensorData.lat} lon={sensorData.lon} />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <p className="text-white/70 text-sm lg:text-base">
                    Location Data Not Available
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Graph Section */}
          <div
            className="
              flex-1
              min-h-0
              flex
              flex-col
              gap-[0.5vw]
            "
          >
            {/* Graph 1 */}
            <div
              className="
                flex-1
                min-h-0
                rounded-[0.5vw]
                bg-[#132D3A80]
                border border-[#2D4E61]
                p-[0.8vw]
                flex
                flex-col
              "
            >
              <div className="flex items-center justify-between mb-[1vh]">
                <h3 className="text-base font-semibold lg:text-[1.1vw]">
                  Current Consumption Per Minute
                </h3>

                {/* Right Side Buttons */}
                <div className="flex items-center gap-[0.5vw]">
                  {role === "admin" && (
                    <button
                      onClick={() => setShowThresholdModal(true)}
                      className="
        flex
        items-center
        justify-center
        px-[0.6vw]
        py-[0.4vw]
        rounded-[0.3vw]
        text-sm
        lg:text-[0.8vw]
        font-semibold
        cursor-pointer
        border
        border-[#19D3F3]
        bg-[#0F6D89]
        text-white
        hover:bg-[#1385A8]
        transition-all
      "
                    >
                      Change Threshold
                    </button>
                  )}

                  <button
                    onClick={() => setShowCurrentGraphModal(true)}
                    className="
        flex
        items-center
        justify-center
        px-[0.6vw]
        py-[0.4vw]
        rounded-[0.3vw]
        cursor-pointer
        border
        border-[#19D3F3]
        bg-[#0F6D89]
        text-white
        hover:bg-[#1385A8]
        transition-all
      "
                  >
                    <FaEye className="text-base lg:text-[1.2vw]" />
                  </button>
                </div>
              </div>

              <div className="flex-1 min-h-0 overflow-hidden w-full">
                <CurrentGraph
                  selectedDate={selectedDate}
                  tableName={sensorData?.table_name}
                />
              </div>
            </div>

            {/* Graph 2 */}
            <div
              className="
                flex-1
                min-h-0
                rounded-[0.5vw]
                bg-[#132D3A80]
                border border-[#2D4E61]
                p-[0.8vw]
                flex
                flex-col
              "
            >
              <div className="flex items-center justify-between mb-[1vh]">
                <h3 className="text-base font-semibold lg:text-[1.1vw]">
                  Power Peak And Production Count
                </h3>

                <button
                  onClick={() => setShowPeakPowerModal(true)}
                  className="
   flex
        items-center
        justify-center
        px-[0.6vw]
        py-[0.4vw]
        rounded-[0.3vw]
        border
        border-[#19D3F3]
        bg-[#0F6D89]
        cursor-pointer
        text-white
        hover:bg-[#1385A8]
        transition-all"
                >
                  <FaEye className="text-base lg:text-[1.2vw]" />
                </button>
              </div>

              <div className="flex-1 min-h-0 overflow-hidden w-full">
                <PeakPowerGraph
                  selectedDate={selectedDate}
                  tableName={sensorData?.table_name}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div
          className="
            flex-[0.35]
            min-h-0
            rounded-[0.5vw]
            bg-[#132D3A80]
            border border-[#2D4E61]
            p-[0.8vw]
            flex
            flex-col
          "
        >
          <h3 className="text-base font-semibold lg:text-[1.1vw] mb-2 lg:mb-[1vh]">
            Hourly Power Consumption
          </h3>

          <div
            className="
              flex-1
              rounded-[0.2vw]
              
              bg-[#0D1E29]
              overflow-auto 
            "
          >
            <TablePowerData
              selectedDate={selectedDate}
              tableName={sensorData?.table_name}
            />
          </div>
        </div>
      </div>

      {showCurrentGraphModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center">
          <div
            className="
        w-[95vw]
        h-[90vh]
        bg-[#0D1E29]
        border border-[#2D4E61]
        rounded-[0.6vw]
        p-[1vw]
        flex
        flex-col
      "
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-[1vh]">
              <h2 className="text-base font-semibold lg:text-[1.3vw] text-white">
                Current Consumption Per Minute
              </h2>

              <button
                onClick={() => setShowCurrentGraphModal(false)}
                className="
            px-[0.8vw]
            py-[0.3vw]
            rounded-[0.3vw]
            bg-red-500
            text-white
            hover:bg-red-600
          "
              >
                ✕
              </button>
            </div>

            {/* Fullscreen Graph */}
            <div className="flex-1 min-h-0">
              <CurrentGraph
                selectedDate={selectedDate}
                tableName={sensorData?.table_name}
              />
            </div>
          </div>
        </div>
      )}

      {showPeakPowerModal && (
        <div className="fixed inset-0 z-[9999] bg-black/70 backdrop-blur-sm flex items-center justify-center">
          <div
            className="
        w-[95vw]
        h-[90vh]
        bg-[#0D1E29]
        border border-[#2D4E61]
        rounded-[0.6vw]
        p-[1vw]
        flex
        flex-col
      "
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-[1vh]">
              <h2 className="text-base font-semibold lg:text-[1.3vw] text-white">
                Power Peak And Production Count
              </h2>

              <button
                onClick={() => setShowPeakPowerModal(false)}
                className="
            px-[0.8vw]
            py-[0.3vw]
            rounded-[0.3vw]
            bg-red-500
            text-white
            hover:bg-red-600
          "
              >
                ✕
              </button>
            </div>

            {/* Fullscreen Graph */}
            <div className="flex-1 min-h-0">
              <PeakPowerGraph
                selectedDate={selectedDate}
                tableName={sensorData?.table_name}
              />
            </div>
          </div>
        </div>
      )}

      {showThresholdModal && (
        <UpdateThresholdModal
          machineId={machineId}
          currentMinThreshold={sensorData?.min_threshold}
          currentMaxThreshold={sensorData?.max_threshold}
          setApiCall={() => fetchSensorDetails()}
          onClose={() => setShowThresholdModal(false)}
        />
      )}
      {showDownloadModal && (
        <DownloadReport
          machineId={machineId}
          onClose={() => setShowDownloadModal(false)}
        />
      )}
    </div>
  );
}

export default DataVisualisationPage;

// import React, { useState, useEffect, useRef } from "react";
// import NavbarPage from "./Navbar";
// import CurrentGraph from "./Graph/CurrentGraph";
// import CurrentGraphModal from "./Graph/CurrentGraphModal";
// import PeakPowerGraph from "./Graph/PeakPowerGraph";
// import MachineLocation from "./Map/MachineLocation";
// import TablePowerData from "./Table/TablePowerData";
// import DownloadReport from "./utils/DownloadReport";
// import { useLocation } from "react-router-dom";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import { FaChevronDown } from "react-icons/fa";
// import ChangeThresholdPopup from "./utils/ChangeThresholdPopup";
// import axios from "axios";
// import { apiURL2 } from "../api/Client";

// const CustomDateInput = React.forwardRef(({ value, onClick }, ref) => (
//   <div
//     onClick={onClick}
//     ref={ref}
//     className="flex items-center justify-around bg-white text-black rounded-md border border-gray-300 px-2 h-[36px] w-[120px] sm:w-[140px] text-xs sm:text-sm font-medium cursor-pointer"
//   >
//     <span>{value}</span>
//     <FaChevronDown className="text-xs text-gray-500" />
//   </div>
// ));

// export default function DataVisualisationPage() {
//   const location = useLocation();
//   const { machine, lat, lon, api } = location.state || {};

//   const initialDate = localStorage.getItem("selectedDate")
//     ? new Date(localStorage.getItem("selectedDate"))
//     : new Date();

//   const [selectedDate, setSelectedDate] = useState(initialDate);
//   const [apiData, setApiData] = useState({
//     currentData: [],
//     powerData: [],
//     peakPowerData: [],
//     tableData: [],
//     fullCurrentData: [],
//   });
//   const [currentGraphData, setCurrentGraphData] = useState([]);
//   const [staticFullData, setStaticFullData] = useState([]);
//   const [isModalOpen, setIsModalOpen] = useState(() => {
//     return localStorage.getItem("isModalOpen") === "true";
//   });
//   const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [dateChangeLoading, setDateChangeLoading] = useState(false);
//   const [modalDataLoading, setModalDataLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [machine_id, setMachineId] = useState(null);
//   const [shotData, setShotData] = useState([]);
//   const [idleThreshold, setIdleThreshold] = useState(null);
//   const [showThresholdPopup, setShowThresholdPopup] = useState(false);
//   const [callCount, setCallCount] = useState(0);
//   const [countLoading, setCountLoading] = useState(false);
//   const [lastTimestamp, setLastTimestamp] = useState(null);
//   const [isFetching, setIsFetching] = useState(false);
//   const isInitialFetch = useRef(true);

//   useEffect(() => {
//     localStorage.setItem("selectedDate", selectedDate.toISOString());
//   }, [selectedDate]);

//   useEffect(() => {
//     // console.log("showThresholdPopup state:", showThresholdPopup);
//   }, [showThresholdPopup]);

//   useEffect(() => {
//     localStorage.setItem("isModalOpen", isModalOpen);
//   }, [isModalOpen]);

//   const openModalWithFullData = () => {
//     setStaticFullData([...apiData.fullCurrentData]);
//     setIsModalOpen(true);
//   };

//   const closeModal = () => {
//     setIsModalOpen(false);
//   };

//   const openDownloadModal = () => {
//     setIsDownloadModalOpen(true);
//   };

//   const closeDownloadModal = () => {
//     setIsDownloadModalOpen(false);
//   };

//   const fetchData = async (
//     startTime,
//     endTime,
//     isInitial = false,
//     fetchDate,
//   ) => {
//     if (!api || isFetching) return;

//     try {
//       setIsFetching(true);
//       setLoading(true);
//       if (isModalOpen) {
//         setModalDataLoading(true);
//       }

//       const formattedDate = fetchDate.toLocaleDateString("en-CA");
//       // Set time range for 9:00 AM to 6:00 PM of the selected date
//       const startOfDay = new Date(fetchDate);
//       startOfDay.setHours(0, 0, 0, 0);
//       const endOfDay = new Date(fetchDate);
//       endOfDay.setHours(23, 59, 59, 999);

//       let url = `${api}?date=${formattedDate}&startTime=${startOfDay.toISOString()}&endTime=${endOfDay.toISOString()}`;
//       if (startTime && endTime) {
//         // Ensure startTime and endTime are within 9:00 AM to 6:00 PM
//         const start = new Date(startTime);
//         const end = new Date(endTime);
//         if (start < startOfDay) start.setTime(startOfDay.getTime());
//         if (end > endOfDay) end.setTime(endOfDay.getTime());
//         url = `${api}?date=${formattedDate}&startTime=${start.toISOString()}&endTime=${end.toISOString()}`;
//       }

//       // console.log("Fetching data from URL:", url);
//       const response = await axios.get(url);
//       const sensorData = response.data;

//       // Validate response date
//       const responseDate =
//         sensorData.data?.length > 0
//           ? new Date(sensorData.data[0].timestamp).toLocaleDateString("en-CA")
//           : formattedDate;
//       if (responseDate !== formattedDate) {
//         console.warn(
//           "Response date does not match requested date:",
//           responseDate,
//           formattedDate,
//         );
//         setError("Received data for incorrect date.");
//         return;
//       }

//       if (
//         sensorData?.success &&
//         Array.isArray(sensorData.data) &&
//         sensorData.data.length > 0
//       ) {
//         const sortedData = sensorData.data
//           .filter((point) => {
//             const pointTime = new Date(point.timestamp);
//             const isValid =
//               point.timestamp &&
//               !isNaN(pointTime.getTime()) &&
//               point.current !== undefined &&
//               point.current !== null &&
//               true;
//             if (!isValid) {
//               // console.warn("Invalid or out-of-range data point:", point);
//             }
//             return isValid;
//           })
//           .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

//         if (sortedData.length === 0) {
//           setError(
//             "No valid data points available between 9:00 AM and 6:00 PM.",
//           );
//           setLoading(false);
//           setModalDataLoading(false);
//           setIsFetching(false);
//           return;
//         }

//         if (sortedData.length > 0) {
//           setLastTimestamp(sortedData[sortedData.length - 1].timestamp);
//         }

//         const newCurrentData = sortedData.map((point) => ({
//           x: new Date(point.timestamp).getTime(),
//           y: point.current,
//           timestamp: point.timestamp,
//           id: point.id,
//         }));

//         // Merge new data with existing fullCurrentData
//         setApiData((prevData) => {
//           const mergedFullCurrentData = isInitial
//             ? newCurrentData
//             : [
//                 ...prevData.fullCurrentData,
//                 ...newCurrentData.filter(
//                   (newPoint) =>
//                     !prevData.fullCurrentData.some(
//                       (existingPoint) => existingPoint.id === newPoint.id,
//                     ),
//                 ),
//               ].sort((a, b) => a.x - b.x);

//           const selectedDateStr = formattedDate;

//           const powerData = mergedFullCurrentData
//             .filter(
//               (point) =>
//                 new Date(point.timestamp).toLocaleDateString("en-CA") ===
//                 selectedDateStr,
//             )
//             .map((point) => ({
//               x: point.x,
//               y: (point.y * 440) / 1000,
//               timestamp: point.timestamp,
//               id: point.id,
//             }));

//           const groupedData = {};
//           mergedFullCurrentData
//             .filter(
//               (entry) =>
//                 new Date(entry.timestamp).toLocaleDateString("en-CA") ===
//                 selectedDateStr,
//             )
//             .forEach((entry) => {
//               const hour = new Date(entry.timestamp).getHours();
//               const power = ((entry.y * 440) / 1000).toFixed(2);
//               if (
//                 !groupedData[hour] ||
//                 parseFloat(power) > groupedData[hour].power
//               ) {
//                 groupedData[hour] = {
//                   power: parseFloat(power),
//                   timestamp: entry.timestamp,
//                   id: entry.id,
//                 };
//               }
//             });

//           const peakPowerData = Object.keys(groupedData)
//             .map((hour) => [
//               Date.UTC(
//                 fetchDate.getFullYear(),
//                 fetchDate.getMonth(),
//                 fetchDate.getDate(),
//                 parseInt(hour),
//               ),
//               groupedData[hour].power,
//               groupedData[hour].timestamp,
//               groupedData[hour].id,
//             ])
//             .sort((a, b) => a[0] - b[0]);

//           const hourlyAggregation = {};
//           mergedFullCurrentData
//             .filter(
//               (entry) =>
//                 new Date(entry.timestamp).toLocaleDateString("en-CA") ===
//                 selectedDateStr,
//             )
//             .forEach((entry) => {
//               const hourKey = new Date(entry.timestamp).getHours();
//               const power = (entry.y * 440) / 1000;
//               if (!hourlyAggregation[hourKey]) {
//                 hourlyAggregation[hourKey] = {
//                   totalPower: 0,
//                   count: 0,
//                   timestamps: [],
//                 };
//               }
//               hourlyAggregation[hourKey].totalPower += power;
//               hourlyAggregation[hourKey].count++;
//               hourlyAggregation[hourKey].timestamps.push(entry.timestamp);
//             });

//           const tableData = Object.entries(hourlyAggregation).map(
//             ([hour, data]) => {
//               data.timestamps.sort((a, b) => new Date(a) - new Date(b));

//               const fromTime = data.timestamps[0].split(" ")[1];
//               const toTime =
//                 data.timestamps[data.timestamps.length - 1].split(" ")[1];

//               const parseTime = (str) => {
//                 const [h, m, s] = str.split(":").map(Number);
//                 return h * 60 + m + s / 60;
//               };

//               const duration = Math.abs(
//                 parseTime(toTime) - parseTime(fromTime),
//               ).toFixed(2);

//               return {
//                 hour,
//                 time: `${fromTime} - ${toTime}`,
//                 totalPower: data.totalPower.toFixed(2),
//                 unit: (data.totalPower / data.count).toFixed(2),
//                 duration,
//               };
//             },
//           );
//           return {
//             currentData: mergedFullCurrentData.slice(-30),
//             powerData,
//             peakPowerData,
//             tableData,
//             fullCurrentData: mergedFullCurrentData,
//           };
//         });

//         setMachineId(sensorData.machine_id);
//         setIdleThreshold(sensorData.idle_threshold);

//         // Update currentGraphData with the latest 30 points
//         setCurrentGraphData([...newCurrentData.slice(-30)]);

//         if (isModalOpen) {
//           setStaticFullData([...newCurrentData]);
//         }

//         setError(null);
//       } else {
//         setError("No data available for selected date");
//         setApiData({
//           currentData: [],
//           powerData: [],
//           peakPowerData: [],
//           tableData: [],
//           fullCurrentData: [],
//         });
//         setCurrentGraphData([]);
//         setStaticFullData([]);
//       }
//     } catch (err) {
//       console.error("Fetch Error:", err);
//       setError("Failed to fetch data.");
//     } finally {
//       setLoading(false);
//       setDateChangeLoading(false);
//       setModalDataLoading(false);
//       setIsFetching(false);
//     }
//   };

//   const fetchShotDistribution = async (startDate, endDate) => {
//     if (!machine_id) return { data: { data: [] } };
//     try {
//       setCountLoading(true);
//       let allData = [];

//       if (startDate && endDate) {
//         // Convert startDate and endDate to Date objects
//         const start = new Date(startDate);
//         const end = new Date(endDate);

//         // Iterate through each day in the range
//         for (
//           let date = new Date(start);
//           date <= end;
//           date.setDate(date.getDate() + 1)
//         ) {
//           const formattedDate = date.toLocaleDateString("en-CA");
//           const startOfDay = new Date(date);
//           startOfDay.setHours(0, 0, 0, 0);
//           const endOfDay = new Date(date);
//           endOfDay.setHours(23, 59, 59, 999);
//           const url = `${apiURL2}/machine/${machine_id}/shot-distribution?date=${formattedDate}&startTime=${startOfDay.toISOString()}&endTime=${endOfDay.toISOString()}`;

//           const response = await axios.get(url);
//           if (response.data.success && Array.isArray(response.data.data)) {
//             allData = [...allData, ...response.data.data];
//           }
//         }
//       } else {
//         // Single date case for visualization page
//         const formattedDate = selectedDate.toLocaleDateString("en-CA");
//         const startOfDay = new Date(selectedDate);
//         startOfDay.setHours(0, 0, 0, 0);
//         const endOfDay = new Date(selectedDate);
//         endOfDay.setHours(23, 59, 59, 999);
//         const url = `${apiURL2}/machine/${machine_id}/shot-distribution?date=${formattedDate}&startTime=${startOfDay.toISOString()}&endTime=${endOfDay.toISOString()}`;

//         const response = await axios.get(url);
//         allData = response.data.data || [];
//       }

//       // Filter shot data to ensure it's within 9:00 AM to 6:00 PM
//       allData = allData.filter((entry) => {
//         const [startHour] = entry.hour_range
//           .split(" - ")
//           .map((t) => parseInt(t.split(":")[0]));
//         return true;
//       });

//       setShotData(allData);
//       setCallCount((prev) => prev + 1);
//       return { data: { data: allData } };
//     } catch (err) {
//       console.error("Shot distribution error:", err);
//       throw err;
//     } finally {
//       setCountLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (isInitialFetch.current) {
//       const startOfDay = new Date(selectedDate);
//       startOfDay.setHours(0, 0, 0, 0);
//       const endOfDay = new Date(selectedDate);
//       endOfDay.setHours(23, 59, 59, 999);
//       fetchData(
//         startOfDay.toISOString(),
//         endOfDay.toISOString(),
//         true,
//         selectedDate,
//       );
//       isInitialFetch.current = false;
//     }

//     const interval = setInterval(() => {
//       if (!isModalOpen && !isFetching) {
//         const now = new Date();
//         const endOfDay = new Date(selectedDate);
//         endOfDay.setHours(18, 0, 0, 0);
//         const startTime = lastTimestamp
//           ? new Date(new Date(lastTimestamp).getTime() + 1000).toISOString()
//           : new Date(now.getTime() - 10000).toISOString();
//         const endTime =
//           now > endOfDay ? endOfDay.toISOString() : now.toISOString();
//         // console.log("Fetching new data from", startTime, "to", endTime);
//         fetchData(startTime, endTime, false, selectedDate);
//       } else {
//         // console.log("Fetch skipped", { isModalOpen, isFetching });
//       }
//     }, 10000);

//     return () => clearInterval(interval);
//   }, [api, selectedDate, isModalOpen, isFetching, lastTimestamp]);

//   useEffect(() => {
//     if (machine_id) fetchShotDistribution();
//   }, [machine_id, selectedDate]);

//   const handleDateChange = (date) => {
//     setDateChangeLoading(true);
//     setSelectedDate(date);
//     setApiData({
//       currentData: [],
//       powerData: [],
//       peakPowerData: [],
//       tableData: [],
//       fullCurrentData: [],
//     });
//     setCurrentGraphData([]);
//     setStaticFullData([]);
//     setShotData([]);
//     setError(null);
//     setLastTimestamp(null);
//     isInitialFetch.current = true;

//     const startOfDay = new Date(date);
//     startOfDay.setHours(0, 0, 0, 0);
//     const endOfDay = new Date(date);
//     endOfDay.setHours(23, 59, 59, 999);
//     fetchData(startOfDay.toISOString(), endOfDay.toISOString(), true, date);
//   };

//   return (
//     <div className="h-full flex flex-col bg-[#2b2e2f]  overflow-hidden">
//       <NavbarPage />

//       <div className="flex-1 min-h-0 flex flex-col  overflow-hidden">
//         {/* Top Controls */}
//         <div className="flex-shrink-0 p-2">
//           <div className="relative w-full">
//             <div className="flex flex-col md:flex-row items-center justify-between gap-3 w-[92%] mx-auto">
//               {/* Date Picker */}
//               <div className="text-sm px-3 py-1 md:px-6 md:py-2 text-[#00D1D1] font-semibold border border-[#00D1D1] rounded-lg">
//                 <span className="mr-2 text-xs sm:text-sm">Select Date :</span>

//                 <DatePicker
//                   selected={selectedDate}
//                   onChange={handleDateChange}
//                   dateFormat="yyyy-MM-dd"
//                   calendarClassName="custom-datepicker"
//                   customInput={<CustomDateInput />}
//                 />
//               </div>

//               {/* Buttons */}
//               <div className="flex flex-wrap justify-center gap-2">
//                 <button
//                   onClick={openDownloadModal}
//                   className="text-sm px-3 py-1 md:px-6 md:py-2 bg-[#00D1D1] text-black font-semibold rounded-lg"
//                 >
//                   Download Report
//                 </button>

//                 <button
//                   onClick={() => setShowThresholdPopup(true)}
//                   className="text-sm px-3 py-1 md:px-6 md:py-2 text-[#00D1D1] border border-[#00D1D1] rounded-lg"
//                 >
//                   Change Threshold
//                 </button>
//               </div>
//             </div>

//             {showThresholdPopup && (
//               <ChangeThresholdPopup
//                 machineId={machine_id}
//                 onClose={() => setShowThresholdPopup(false)}
//                 onThresholdUpdate={setIdleThreshold}
//                 fetchData={fetchData}
//                 selectedDate={selectedDate}
//               />
//             )}
//           </div>
//         </div>

//         {/* Main Content */}
//         <div className="flex-1 min-h-0 overflow-auto px-2 pb-2">
//           {dateChangeLoading ||
//           (loading && apiData.currentData.length === 0) ? (
//             <div className="flex items-center justify-center h-full text-white">
//               <div className="flex flex-col items-center">
//                 <div className="w-16 h-16 border-4 border-white rounded-full border-t-transparent animate-spin"></div>

//                 <span className="mt-4 font-semibold">Data is loading...</span>
//               </div>
//             </div>
//           ) : error && apiData.currentData.length === 0 ? (
//             <div className="flex items-center justify-center h-full text-white">
//               {error}
//             </div>
//           ) : (
//             <div className="flex flex-col gap-4 h-full min-h-0">
//               {/* Row 1 */}
//               <div className="flex flex-col lg:flex-row gap-3"></div>

//               {/* Row 2 */}
//               <div className="flex flex-col lg:flex-row gap-4"></div>
//             </div>
//           )}
//         </div>

//         {/* Modals */}
//         <CurrentGraphModal
//           isOpen={isModalOpen}
//           onClose={closeModal}
//           data={staticFullData}
//           idleThreshold={idleThreshold}
//           isLoading={modalDataLoading}
//           selectedDate={selectedDate}
//         />

//         <DownloadReport
//           isOpen={isDownloadModalOpen}
//           onClose={closeDownloadModal}
//           api={api}
//           machineId={machine_id}
//           fetchShotDistribution={fetchShotDistribution}
//         />
//       </div>
//     </div>
//   );
// }
// import React, { useState, useEffect, useRef } from "react";
// import NavbarPage from "./Navbar";
// import CurrentGraph from "./Graph/CurrentGraph";
// import CurrentGraphModal from "./Graph/CurrentGraphModal";
// import PeakPowerGraph from "./Graph/PeakPowerGraph";
// import MachineLocation from "./Map/MachineLocation";
// import TablePowerData from "./Table/TablePowerData";
// import DownloadReport from "./utils/DownloadReport";
// import { useLocation } from "react-router-dom";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import { FaChevronDown } from "react-icons/fa";
// import ChangeThresholdPopup from "./utils/ChangeThresholdPopup";
// import axios from "axios";
// import { apiURL2 } from "../api/Client";

// const CustomDateInput = React.forwardRef(({ value, onClick }, ref) => (
//   <div
//     onClick={onClick}
//     ref={ref}
//     className="flex items-center justify-around bg-white text-black rounded-md border border-gray-300 px-2 h-[36px] w-[120px] sm:w-[140px] text-xs sm:text-sm font-medium cursor-pointer"
//   >
//     <span>{value}</span>
//     <FaChevronDown className="text-xs text-gray-500" />
//   </div>
// ));

// export default function DataVisualisationPage() {
//   const location = useLocation();
//   const { machine, lat, lon, api } = location.state || {};

//   const initialDate = localStorage.getItem("selectedDate")
//     ? new Date(localStorage.getItem("selectedDate"))
//     : new Date();

//   const [selectedDate, setSelectedDate] = useState(initialDate);
//   const [apiData, setApiData] = useState({
//     currentData: [],
//     powerData: [],
//     peakPowerData: [],
//     tableData: [],
//     fullCurrentData: [],
//   });
//   const [currentGraphData, setCurrentGraphData] = useState([]);
//   const [staticFullData, setStaticFullData] = useState([]);
//   const [isModalOpen, setIsModalOpen] = useState(() => {
//     return localStorage.getItem("isModalOpen") === "true";
//   });
//   const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [dateChangeLoading, setDateChangeLoading] = useState(false);
//   const [modalDataLoading, setModalDataLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [machine_id, setMachineId] = useState(null);
//   const [shotData, setShotData] = useState([]);
//   const [idleThreshold, setIdleThreshold] = useState(null);
//   const [showThresholdPopup, setShowThresholdPopup] = useState(false);
//   const [callCount, setCallCount] = useState(0);
//   const [countLoading, setCountLoading] = useState(false);
//   const [lastTimestamp, setLastTimestamp] = useState(null);
//   const [isFetching, setIsFetching] = useState(false);
//   const isInitialFetch = useRef(true);

//   useEffect(() => {
//     localStorage.setItem("selectedDate", selectedDate.toISOString());
//   }, [selectedDate]);

//   useEffect(() => {
//     // console.log("showThresholdPopup state:", showThresholdPopup);
//   }, [showThresholdPopup]);

//   useEffect(() => {
//     localStorage.setItem("isModalOpen", isModalOpen);
//   }, [isModalOpen]);

//   const openModalWithFullData = () => {
//     setStaticFullData([...apiData.fullCurrentData]);
//     setIsModalOpen(true);
//   };

//   const closeModal = () => {
//     setIsModalOpen(false);
//   };

//   const openDownloadModal = () => {
//     setIsDownloadModalOpen(true);
//   };

//   const closeDownloadModal = () => {
//     setIsDownloadModalOpen(false);
//   };

//   const fetchData = async (
//     startTime,
//     endTime,
//     isInitial = false,
//     fetchDate,
//   ) => {
//     if (!api || isFetching) return;

//     try {
//       setIsFetching(true);
//       setLoading(true);
//       if (isModalOpen) {
//         setModalDataLoading(true);
//       }

//       const formattedDate = fetchDate.toLocaleDateString("en-CA");
//       // Set time range for 9:00 AM to 6:00 PM of the selected date
//       const startOfDay = new Date(fetchDate);
//       startOfDay.setHours(0, 0, 0, 0);
//       const endOfDay = new Date(fetchDate);
//       endOfDay.setHours(23, 59, 59, 999);

//       let url = `${api}?date=${formattedDate}&startTime=${startOfDay.toISOString()}&endTime=${endOfDay.toISOString()}`;
//       if (startTime && endTime) {
//         // Ensure startTime and endTime are within 9:00 AM to 6:00 PM
//         const start = new Date(startTime);
//         const end = new Date(endTime);
//         if (start < startOfDay) start.setTime(startOfDay.getTime());
//         if (end > endOfDay) end.setTime(endOfDay.getTime());
//         url = `${api}?date=${formattedDate}&startTime=${start.toISOString()}&endTime=${end.toISOString()}`;
//       }

//       // console.log("Fetching data from URL:", url);
//       const response = await axios.get(url);
//       const sensorData = response.data;

//       // Validate response date
//       const responseDate =
//         sensorData.data?.length > 0
//           ? new Date(sensorData.data[0].timestamp).toLocaleDateString("en-CA")
//           : formattedDate;
//       if (responseDate !== formattedDate) {
//         console.warn(
//           "Response date does not match requested date:",
//           responseDate,
//           formattedDate,
//         );
//         setError("Received data for incorrect date.");
//         return;
//       }

//       if (
//         sensorData?.success &&
//         Array.isArray(sensorData.data) &&
//         sensorData.data.length > 0
//       ) {
//         const sortedData = sensorData.data
//           .filter((point) => {
//             const pointTime = new Date(point.timestamp);
//             const isValid =
//               point.timestamp &&
//               !isNaN(pointTime.getTime()) &&
//               point.current !== undefined &&
//               point.current !== null &&
//               true;
//             if (!isValid) {
//               // console.warn("Invalid or out-of-range data point:", point);
//             }
//             return isValid;
//           })
//           .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

//         if (sortedData.length === 0) {
//           setError(
//             "No valid data points available between 9:00 AM and 6:00 PM.",
//           );
//           setLoading(false);
//           setModalDataLoading(false);
//           setIsFetching(false);
//           return;
//         }

//         if (sortedData.length > 0) {
//           setLastTimestamp(sortedData[sortedData.length - 1].timestamp);
//         }

//         const newCurrentData = sortedData.map((point) => ({
//           x: new Date(point.timestamp).getTime(),
//           y: point.current,
//           timestamp: point.timestamp,
//           id: point.id,
//         }));

//         // Merge new data with existing fullCurrentData
//         setApiData((prevData) => {
//           const mergedFullCurrentData = isInitial
//             ? newCurrentData
//             : [
//                 ...prevData.fullCurrentData,
//                 ...newCurrentData.filter(
//                   (newPoint) =>
//                     !prevData.fullCurrentData.some(
//                       (existingPoint) => existingPoint.id === newPoint.id,
//                     ),
//                 ),
//               ].sort((a, b) => a.x - b.x);

//           const selectedDateStr = formattedDate;

//           const powerData = mergedFullCurrentData
//             .filter(
//               (point) =>
//                 new Date(point.timestamp).toLocaleDateString("en-CA") ===
//                 selectedDateStr,
//             )
//             .map((point) => ({
//               x: point.x,
//               y: (point.y * 440) / 1000,
//               timestamp: point.timestamp,
//               id: point.id,
//             }));

//           const groupedData = {};
//           mergedFullCurrentData
//             .filter(
//               (entry) =>
//                 new Date(entry.timestamp).toLocaleDateString("en-CA") ===
//                 selectedDateStr,
//             )
//             .forEach((entry) => {
//               const hour = new Date(entry.timestamp).getHours();
//               const power = ((entry.y * 440) / 1000).toFixed(2);
//               if (
//                 !groupedData[hour] ||
//                 parseFloat(power) > groupedData[hour].power
//               ) {
//                 groupedData[hour] = {
//                   power: parseFloat(power),
//                   timestamp: entry.timestamp,
//                   id: entry.id,
//                 };
//               }
//             });

//           const peakPowerData = Object.keys(groupedData)
//             .map((hour) => [
//               Date.UTC(
//                 fetchDate.getFullYear(),
//                 fetchDate.getMonth(),
//                 fetchDate.getDate(),
//                 parseInt(hour),
//               ),
//               groupedData[hour].power,
//               groupedData[hour].timestamp,
//               groupedData[hour].id,
//             ])
//             .sort((a, b) => a[0] - b[0]);

//           const hourlyAggregation = {};
//           mergedFullCurrentData
//             .filter(
//               (entry) =>
//                 new Date(entry.timestamp).toLocaleDateString("en-CA") ===
//                 selectedDateStr,
//             )
//             .forEach((entry) => {
//               const hourKey = new Date(entry.timestamp).getHours();
//               const power = (entry.y * 440) / 1000;
//               if (!hourlyAggregation[hourKey]) {
//                 hourlyAggregation[hourKey] = {
//                   totalPower: 0,
//                   count: 0,
//                   timestamps: [],
//                 };
//               }
//               hourlyAggregation[hourKey].totalPower += power;
//               hourlyAggregation[hourKey].count++;
//               hourlyAggregation[hourKey].timestamps.push(entry.timestamp);
//             });

//           const tableData = Object.entries(hourlyAggregation).map(
//             ([hour, data]) => {
//               data.timestamps.sort((a, b) => new Date(a) - new Date(b));

//               const fromTime = data.timestamps[0].split(" ")[1];
//               const toTime =
//                 data.timestamps[data.timestamps.length - 1].split(" ")[1];

//               const parseTime = (str) => {
//                 const [h, m, s] = str.split(":").map(Number);
//                 return h * 60 + m + s / 60;
//               };

//               const duration = Math.abs(
//                 parseTime(toTime) - parseTime(fromTime),
//               ).toFixed(2);

//               return {
//                 hour,
//                 time: `${fromTime} - ${toTime}`,
//                 totalPower: data.totalPower.toFixed(2),
//                 unit: (data.totalPower / data.count).toFixed(2),
//                 duration,
//               };
//             },
//           );
//           return {
//             currentData: mergedFullCurrentData.slice(-30),
//             powerData,
//             peakPowerData,
//             tableData,
//             fullCurrentData: mergedFullCurrentData,
//           };
//         });

//         setMachineId(sensorData.machine_id);
//         setIdleThreshold(sensorData.idle_threshold);

//         // Update currentGraphData with the latest 30 points
//         setCurrentGraphData([...newCurrentData.slice(-30)]);

//         if (isModalOpen) {
//           setStaticFullData([...newCurrentData]);
//         }

//         setError(null);
//       } else {
//         setError("No data available for selected date");
//         setApiData({
//           currentData: [],
//           powerData: [],
//           peakPowerData: [],
//           tableData: [],
//           fullCurrentData: [],
//         });
//         setCurrentGraphData([]);
//         setStaticFullData([]);
//       }
//     } catch (err) {
//       console.error("Fetch Error:", err);
//       setError("Failed to fetch data.");
//     } finally {
//       setLoading(false);
//       setDateChangeLoading(false);
//       setModalDataLoading(false);
//       setIsFetching(false);
//     }
//   };

//   const fetchShotDistribution = async (startDate, endDate) => {
//     if (!machine_id) return { data: { data: [] } };
//     try {
//       setCountLoading(true);
//       let allData = [];

//       if (startDate && endDate) {
//         // Convert startDate and endDate to Date objects
//         const start = new Date(startDate);
//         const end = new Date(endDate);

//         // Iterate through each day in the range
//         for (
//           let date = new Date(start);
//           date <= end;
//           date.setDate(date.getDate() + 1)
//         ) {
//           const formattedDate = date.toLocaleDateString("en-CA");
//           const startOfDay = new Date(date);
//           startOfDay.setHours(0, 0, 0, 0);
//           const endOfDay = new Date(date);
//           endOfDay.setHours(23, 59, 59, 999);
//           const url = `${apiURL2}/machine/${machine_id}/shot-distribution?date=${formattedDate}&startTime=${startOfDay.toISOString()}&endTime=${endOfDay.toISOString()}`;

//           const response = await axios.get(url);
//           if (response.data.success && Array.isArray(response.data.data)) {
//             allData = [...allData, ...response.data.data];
//           }
//         }
//       } else {
//         // Single date case for visualization page
//         const formattedDate = selectedDate.toLocaleDateString("en-CA");
//         const startOfDay = new Date(selectedDate);
//         startOfDay.setHours(0, 0, 0, 0);
//         const endOfDay = new Date(selectedDate);
//         endOfDay.setHours(23, 59, 59, 999);
//         const url = `${apiURL2}/machine/${machine_id}/shot-distribution?date=${formattedDate}&startTime=${startOfDay.toISOString()}&endTime=${endOfDay.toISOString()}`;

//         const response = await axios.get(url);
//         allData = response.data.data || [];
//       }

//       // Filter shot data to ensure it's within 9:00 AM to 6:00 PM
//       allData = allData.filter((entry) => {
//         const [startHour] = entry.hour_range
//           .split(" - ")
//           .map((t) => parseInt(t.split(":")[0]));
//         return true;
//       });

//       setShotData(allData);
//       setCallCount((prev) => prev + 1);
//       return { data: { data: allData } };
//     } catch (err) {
//       console.error("Shot distribution error:", err);
//       throw err;
//     } finally {
//       setCountLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (isInitialFetch.current) {
//       const startOfDay = new Date(selectedDate);
//       startOfDay.setHours(0, 0, 0, 0);
//       const endOfDay = new Date(selectedDate);
//       endOfDay.setHours(23, 59, 59, 999);
//       fetchData(
//         startOfDay.toISOString(),
//         endOfDay.toISOString(),
//         true,
//         selectedDate,
//       );
//       isInitialFetch.current = false;
//     }

//     const interval = setInterval(() => {
//       if (!isModalOpen && !isFetching) {
//         const now = new Date();
//         const endOfDay = new Date(selectedDate);
//         endOfDay.setHours(18, 0, 0, 0);
//         const startTime = lastTimestamp
//           ? new Date(new Date(lastTimestamp).getTime() + 1000).toISOString()
//           : new Date(now.getTime() - 10000).toISOString();
//         const endTime =
//           now > endOfDay ? endOfDay.toISOString() : now.toISOString();
//         // console.log("Fetching new data from", startTime, "to", endTime);
//         fetchData(startTime, endTime, false, selectedDate);
//       } else {
//         // console.log("Fetch skipped", { isModalOpen, isFetching });
//       }
//     }, 10000);

//     return () => clearInterval(interval);
//   }, [api, selectedDate, isModalOpen, isFetching, lastTimestamp]);

//   useEffect(() => {
//     if (machine_id) fetchShotDistribution();
//   }, [machine_id, selectedDate]);

//   const handleDateChange = (date) => {
//     setDateChangeLoading(true);
//     setSelectedDate(date);
//     setApiData({
//       currentData: [],
//       powerData: [],
//       peakPowerData: [],
//       tableData: [],
//       fullCurrentData: [],
//     });
//     setCurrentGraphData([]);
//     setStaticFullData([]);
//     setShotData([]);
//     setError(null);
//     setLastTimestamp(null);
//     isInitialFetch.current = true;

//     const startOfDay = new Date(date);
//     startOfDay.setHours(0, 0, 0, 0);
//     const endOfDay = new Date(date);
//     endOfDay.setHours(23, 59, 59, 999);
//     fetchData(startOfDay.toISOString(), endOfDay.toISOString(), true, date);
//   };

//   // return (
//   //   <div>
//   //     <NavbarPage />
//   //     <div className="flex flex-col  ">
//   //       <div className="flex flex-col  bg-[#2b2e2f]">
//   //         <div className="flex-1 p-2  space-y-4 overflow-y-auto scroll-container">
//   //           <div className="relative w-full">
//   //             <div className="flex flex-col items-center gap-3 md:flex-row md:justify-between w-[92%] mx-auto">
//   //               {/* Date Picker */}
//   //               <div className="text-sm px-3 py-1 md:text-base md:px-6 md:py-2 text-[#00D1D1] font-semibold border hover:bg-gray-600 border-[#00D1D1] rounded-lg">
//   //                 <span className="mr-2 text-[#00D1D1]  text-xs font-semibold sm:text-sm">
//   //                   Select Date :
//   //                 </span>
//   //                 <DatePicker
//   //                   selected={selectedDate}
//   //                   onChange={handleDateChange}
//   //                   dateFormat="yyyy-MM-dd"
//   //                   calendarClassName="custom-datepicker"
//   //                   customInput={<CustomDateInput />}
//   //                 />
//   //               </div>

//   //               {/* Buttons */}
//   //               <div className="flex flex-wrap justify-center gap-2 ">
//   //                 <button
//   //                   onClick={openDownloadModal}
//   //                   className="text-sm px-3 py-1 md:text-base md:px-6 md:py-2 bg-[#00D1D1] hover:bg-teal-500 text-black font-semibold rounded-lg"
//   //                 >
//   //                   Download Report
//   //                 </button>
//   //                 <button
//   //                   onClick={() => setShowThresholdPopup(true)}
//   //                   className="text-sm px-3 py-1 md:text-base md:px-6 md:py-2 text-[#00D1D1] font-semibold border hover:bg-gray-600 border-[#00D1D1] rounded-lg"
//   //                 >
//   //                   Change Threshold
//   //                 </button>
//   //               </div>
//   //             </div>

//   //             {/* Threshold Popup */}
//   //             {showThresholdPopup && (
//   //               <ChangeThresholdPopup
//   //                 machineId={machine_id}
//   //                 onClose={() => setShowThresholdPopup(false)}
//   //                 onThresholdUpdate={setIdleThreshold}
//   //                 fetchData={fetchData}
//   //                 selectedDate={selectedDate}
//   //               />
//   //             )}
//   //           </div>

//   //           {/* Loading / Error / Main Content */}
//   //           {dateChangeLoading ||
//   //           (loading && apiData.currentData.length === 0) ? (
//   //             <div className="flex items-center justify-center h-[60vh] text-white text-lg">
//   //               <div className="flex flex-col items-center">
//   //                 <div className="w-16 h-16 border-4 border-white rounded-full border-t-transparent animate-spin"></div>
//   //                 <span className="mt-4 font-semibold text-white">
//   //                   Data is loading...
//   //                 </span>
//   //               </div>
//   //             </div>
//   //           ) : error && apiData.currentData.length === 0 ? (
//   //             <div className="flex items-center justify-center h-[60vh] text-white text-lg">
//   //               {error}
//   //             </div>
//   //           ) : (
//   //             <>
//   //               <div className="flex flex-col items-center justify-center w-full gap-3 md:flex-row">
//   //                 <CurrentGraph
//   //                   data={currentGraphData}
//   //                   fullData={apiData.fullCurrentData}
//   //                   error={error}
//   //                   idleThreshold={idleThreshold}
//   //                   openModalWithFullData={openModalWithFullData}
//   //                 />
//   //                 <PeakPowerGraph
//   //                   data={apiData.peakPowerData}
//   //                   error={error}
//   //                   shotData={shotData}
//   //                 />
//   //               </div>
//   //               <div className="flex flex-col items-center justify-center w-full gap-4 md:flex-row">
//   //                 <MachineLocation
//   //                   lat={lat}
//   //                   lon={lon}
//   //                   width="100%"
//   //                   height="60vh"
//   //                 />
//   //                 <TablePowerData data={apiData.tableData} error={error} />
//   //               </div>
//   //             </>
//   //           )}
//   //         </div>
//   //       </div>

//   //       {/* Modals */}
//   //       <CurrentGraphModal
//   //         isOpen={isModalOpen}
//   //         onClose={closeModal}
//   //         data={staticFullData}
//   //         idleThreshold={idleThreshold}
//   //         isLoading={modalDataLoading}
//   //         selectedDate={selectedDate}
//   //       />
//   //       <DownloadReport
//   //         isOpen={isDownloadModalOpen}
//   //         onClose={closeDownloadModal}
//   //         api={api}
//   //         machineId={machine_id}
//   //         fetchShotDistribution={fetchShotDistribution}
//   //       />
//   //     </div>
//   //   </div>
//   // );

//   return (
//     <div className="h-full flex flex-col bg-[#2b2e2f]  overflow-hidden">
//       <NavbarPage />

//       <div className="flex-1 min-h-0 flex flex-col  overflow-hidden">
//         {/* Top Controls */}
//         <div className="flex-shrink-0 p-2">
//           <div className="relative w-full">
//             <div className="flex flex-col md:flex-row items-center justify-between gap-3 w-[92%] mx-auto">
//               {/* Date Picker */}
//               <div className="text-sm px-3 py-1 md:px-6 md:py-2 text-[#00D1D1] font-semibold border border-[#00D1D1] rounded-lg">
//                 <span className="mr-2 text-xs sm:text-sm">Select Date :</span>

//                 <DatePicker
//                   selected={selectedDate}
//                   onChange={handleDateChange}
//                   dateFormat="yyyy-MM-dd"
//                   calendarClassName="custom-datepicker"
//                   customInput={<CustomDateInput />}
//                 />
//               </div>

//               {/* Buttons */}
//               <div className="flex flex-wrap justify-center gap-2">
//                 <button
//                   onClick={openDownloadModal}
//                   className="text-sm px-3 py-1 md:px-6 md:py-2 bg-[#00D1D1] text-black font-semibold rounded-lg"
//                 >
//                   Download Report
//                 </button>

//                 <button
//                   onClick={() => setShowThresholdPopup(true)}
//                   className="text-sm px-3 py-1 md:px-6 md:py-2 text-[#00D1D1] border border-[#00D1D1] rounded-lg"
//                 >
//                   Change Threshold
//                 </button>
//               </div>
//             </div>

//             {showThresholdPopup && (
//               <ChangeThresholdPopup
//                 machineId={machine_id}
//                 onClose={() => setShowThresholdPopup(false)}
//                 onThresholdUpdate={setIdleThreshold}
//                 fetchData={fetchData}
//                 selectedDate={selectedDate}
//               />
//             )}
//           </div>
//         </div>

//         {/* Main Content */}
//         <div className="flex-1 min-h-0 overflow-auto px-2 pb-2">
//           {dateChangeLoading ||
//           (loading && apiData.currentData.length === 0) ? (
//             <div className="flex items-center justify-center h-full text-white">
//               <div className="flex flex-col items-center">
//                 <div className="w-16 h-16 border-4 border-white rounded-full border-t-transparent animate-spin"></div>

//                 <span className="mt-4 font-semibold">Data is loading...</span>
//               </div>
//             </div>
//           ) : error && apiData.currentData.length === 0 ? (
//             <div className="flex items-center justify-center h-full text-white">
//               {error}
//             </div>
//           ) : (
//             <div className="flex flex-col gap-4 h-full min-h-0">
//               {/* Row 1 */}
//               <div className="flex flex-col lg:flex-row gap-3">
//                 <CurrentGraph
//                   data={currentGraphData}
//                   fullData={apiData.fullCurrentData}
//                   error={error}
//                   idleThreshold={idleThreshold}
//                   openModalWithFullData={openModalWithFullData}
//                 />

//                 <PeakPowerGraph
//                   data={apiData.peakPowerData}
//                   error={error}
//                   shotData={shotData}
//                 />
//               </div>

//               {/* Row 2 */}
//               <div className="flex flex-col lg:flex-row gap-4">
//                 <MachineLocation lat={lat} lon={lon} width="100%" />

//                 <TablePowerData data={apiData.tableData} error={error} />
//               </div>
//             </div>
//           )}
//         </div>

//         {/* Modals */}
//         <CurrentGraphModal
//           isOpen={isModalOpen}
//           onClose={closeModal}
//           data={staticFullData}
//           idleThreshold={idleThreshold}
//           isLoading={modalDataLoading}
//           selectedDate={selectedDate}
//         />

//         <DownloadReport
//           isOpen={isDownloadModalOpen}
//           onClose={closeDownloadModal}
//           api={api}
//           machineId={machine_id}
//           fetchShotDistribution={fetchShotDistribution}
//         />
//       </div>
//     </div>
//   );
// }

// import React, { useState, useEffect, useRef } from "react";
// import NavbarPage from "./Navbar";
// import CurrentGraph from "./Graph/CurrentGraph";
// import CurrentGraphModal from "./Graph/CurrentGraphModal";
// import PeakPowerGraph from "./Graph/PeakPowerGraph";
// import MachineLocation from "./Map/MachineLocation";
// import TablePowerData from "./Table/TablePowerData";
// import DownloadReport from "./utils/DownloadReport";
// import { useLocation } from "react-router-dom";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import { FaChevronDown } from "react-icons/fa";
// import ChangeThresholdPopup from "./utils/ChangeThresholdPopup";
// import axios from "axios";
// import { apiURL2 } from "../api/Client";

// const CustomDateInput = React.forwardRef(({ value, onClick }, ref) => (
//   <div
//     onClick={onClick}
//     ref={ref}
//     className="flex items-center justify-around bg-white text-black rounded-md border border-gray-300 px-2 h-[36px] w-[120px] sm:w-[140px] text-xs sm:text-sm font-medium cursor-pointer"
//   >
//     <span>{value}</span>
//     <FaChevronDown className="text-xs text-gray-500" />
//   </div>
// ));

// export default function DataVisualisationPage() {
//   const location = useLocation();
//   const { machine, lat, lon, api } = location.state || {};

//   const initialDate = localStorage.getItem("selectedDate")
//     ? new Date(localStorage.getItem("selectedDate"))
//     : new Date();

//   const [selectedDate, setSelectedDate] = useState(initialDate);
//   const [apiData, setApiData] = useState({
//     currentData: [],
//     powerData: [],
//     peakPowerData: [],
//     tableData: [],
//     fullCurrentData: [],
//   });
//   const [currentGraphData, setCurrentGraphData] = useState([]);
//   const [staticFullData, setStaticFullData] = useState([]);
//   const [isModalOpen, setIsModalOpen] = useState(() => {
//     return localStorage.getItem("isModalOpen") === "true";
//   });
//   const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [dateChangeLoading, setDateChangeLoading] = useState(false);
//   const [modalDataLoading, setModalDataLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [machine_id, setMachineId] = useState(null);
//   const [shotData, setShotData] = useState([]);
//   const [idleThreshold, setIdleThreshold] = useState(null);
//   const [showThresholdPopup, setShowThresholdPopup] = useState(false);
//   const [callCount, setCallCount] = useState(0);
//   const [countLoading, setCountLoading] = useState(false);
//   const [lastTimestamp, setLastTimestamp] = useState(null);
//   const [isFetching, setIsFetching] = useState(false);
//   const isInitialFetch = useRef(true);

//   useEffect(() => {
//     localStorage.setItem("selectedDate", selectedDate.toISOString());
//   }, [selectedDate]);

//   useEffect(() => {
//     localStorage.setItem("isModalOpen", isModalOpen);
//   }, [isModalOpen]);

//   const openModalWithFullData = () => {
//     setStaticFullData([...apiData.fullCurrentData]);
//     setIsModalOpen(true);
//   };

//   const closeModal = () => {
//     setIsModalOpen(false);
//   };

//   const openDownloadModal = () => {
//     setIsDownloadModalOpen(true);
//   };

//   const closeDownloadModal = () => {
//     setIsDownloadModalOpen(false);
//   };

//   const fetchData = async (isInitial = false) => {
//     if (!api || isFetching) return;

//     try {
//       setIsFetching(true);
//       setLoading(true);
//       if (isModalOpen) setModalDataLoading(true);

//       const formattedDate = selectedDate.toLocaleDateString("en-CA");

//       // Fetch all data for the selected date (no time restriction)
//       const url = `${api}?date=${formattedDate}`;

//       const response = await axios.get(url);
//       const sensorData = response.data;

//       if (
//         sensorData?.success &&
//         Array.isArray(sensorData.data) &&
//         sensorData.data.length > 0
//       ) {
//         const sortedData = sensorData.data
//           .filter(
//             (point) =>
//               point.timestamp &&
//               !isNaN(new Date(point.timestamp).getTime()) &&
//               point.current !== undefined &&
//               point.current !== null,
//           )
//           .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

//         if (sortedData.length === 0) {
//           setError("No valid data available for the selected date.");
//           setLoading(false);
//           setModalDataLoading(false);
//           setIsFetching(false);
//           return;
//         }

//         if (sortedData.length > 0) {
//           setLastTimestamp(sortedData[sortedData.length - 1].timestamp);
//         }

//         const newCurrentData = sortedData.map((point) => ({
//           x: new Date(point.timestamp).getTime(),
//           y: point.current,
//           timestamp: point.timestamp,
//           id: point.id,
//         }));

//         setApiData((prevData) => {
//           const mergedFullCurrentData = isInitial
//             ? newCurrentData
//             : [
//                 ...prevData.fullCurrentData,
//                 ...newCurrentData.filter(
//                   (newPoint) =>
//                     !prevData.fullCurrentData.some(
//                       (existingPoint) => existingPoint.id === newPoint.id,
//                     ),
//                 ),
//               ].sort((a, b) => a.x - b.x);

//           const powerData = mergedFullCurrentData.map((point) => ({
//             x: point.x,
//             y: (point.y * 440) / 1000,
//             timestamp: point.timestamp,
//             id: point.id,
//           }));

//           // Peak Power per Hour
//           const groupedData = {};
//           mergedFullCurrentData.forEach((entry) => {
//             const hour = new Date(entry.timestamp).getHours();
//             const power = ((entry.y * 440) / 1000).toFixed(2);

//             if (
//               !groupedData[hour] ||
//               parseFloat(power) > groupedData[hour].power
//             ) {
//               groupedData[hour] = {
//                 power: parseFloat(power),
//                 timestamp: entry.timestamp,
//                 id: entry.id,
//               };
//             }
//           });

//           const peakPowerData = Object.keys(groupedData)
//             .map((hour) => [
//               Date.UTC(
//                 selectedDate.getFullYear(),
//                 selectedDate.getMonth(),
//                 selectedDate.getDate(),
//                 parseInt(hour),
//               ),
//               groupedData[hour].power,
//               groupedData[hour].timestamp,
//               groupedData[hour].id,
//             ])
//             .sort((a, b) => a[0] - b[0]);

//           // Hourly Aggregation for Table
//           const hourlyAggregation = {};
//           mergedFullCurrentData.forEach((entry) => {
//             const hourKey = new Date(entry.timestamp).getHours();
//             const power = (entry.y * 440) / 1000;

//             if (!hourlyAggregation[hourKey]) {
//               hourlyAggregation[hourKey] = {
//                 totalPower: 0,
//                 count: 0,
//                 timestamps: [],
//               };
//             }
//             hourlyAggregation[hourKey].totalPower += power;
//             hourlyAggregation[hourKey].count++;
//             hourlyAggregation[hourKey].timestamps.push(entry.timestamp);
//           });

//           const tableData = Object.entries(hourlyAggregation).map(
//             ([hour, data]) => {
//               data.timestamps.sort((a, b) => new Date(a) - new Date(b));
//               const fromTime = data.timestamps[0].split(" ")[1];
//               const toTime =
//                 data.timestamps[data.timestamps.length - 1].split(" ")[1];

//               const parseTime = (str) => {
//                 const [h, m, s] = str.split(":").map(Number);
//                 return h * 60 + m + s / 60;
//               };

//               const duration = Math.abs(
//                 parseTime(toTime) - parseTime(fromTime),
//               ).toFixed(2);

//               return {
//                 time: `${fromTime} - ${toTime}`,
//                 totalPower: data.totalPower.toFixed(2),
//                 unit: (data.totalPower / data.count).toFixed(2),
//                 duration,
//               };
//             },
//           );

//           return {
//             currentData: mergedFullCurrentData.slice(-30),
//             powerData,
//             peakPowerData,
//             tableData,
//             fullCurrentData: mergedFullCurrentData,
//           };
//         });

//         setMachineId(sensorData.machine_id);
//         setIdleThreshold(sensorData.idle_threshold);

//         setCurrentGraphData([...newCurrentData.slice(-30)]);

//         if (isModalOpen) {
//           setStaticFullData([...newCurrentData]);
//         }

//         setError(null);
//       } else {
//         setError("No data available for the selected date.");
//         setApiData({
//           currentData: [],
//           powerData: [],
//           peakPowerData: [],
//           tableData: [],
//           fullCurrentData: [],
//         });
//         setCurrentGraphData([]);
//         setStaticFullData([]);
//       }
//     } catch (err) {
//       console.error("Fetch Error:", err);
//       setError("Failed to fetch data.");
//     } finally {
//       setLoading(false);
//       setDateChangeLoading(false);
//       setModalDataLoading(false);
//       setIsFetching(false);
//     }
//   };

//   const fetchShotDistribution = async (startDate, endDate) => {
//     if (!machine_id) return { data: { data: [] } };

//     try {
//       setCountLoading(true);
//       let allData = [];

//       if (startDate && endDate) {
//         const start = new Date(startDate);
//         const end = new Date(endDate);

//         for (
//           let date = new Date(start);
//           date <= end;
//           date.setDate(date.getDate() + 1)
//         ) {
//           const formattedDate = date.toLocaleDateString("en-CA");
//           const url = `${apiURL2}/machine/${machine_id}/shot-distribution?date=${formattedDate}`;

//           const response = await axios.get(url);
//           if (response.data.success && Array.isArray(response.data.data)) {
//             allData = [...allData, ...response.data.data];
//           }
//         }
//       } else {
//         const formattedDate = selectedDate.toLocaleDateString("en-CA");
//         const url = `${apiURL2}/machine/${machine_id}/shot-distribution?date=${formattedDate}`;

//         const response = await axios.get(url);
//         allData = response.data.data || [];
//       }

//       setShotData(allData);
//       setCallCount((prev) => prev + 1);
//       return { data: { data: allData } };
//     } catch (err) {
//       console.error("Shot distribution error:", err);
//       throw err;
//     } finally {
//       setCountLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (!isModalOpen && !isFetching) {
//       fetchData(true);
//     }
//   }, [api, selectedDate]);

//   useEffect(() => {
//     if (machine_id) fetchShotDistribution();
//   }, [machine_id, selectedDate]);

//   const handleDateChange = (date) => {
//     setDateChangeLoading(true);
//     setSelectedDate(date);
//     setApiData({
//       currentData: [],
//       powerData: [],
//       peakPowerData: [],
//       tableData: [],
//       fullCurrentData: [],
//     });
//     setCurrentGraphData([]);
//     setStaticFullData([]);
//     setShotData([]);
//     setError(null);
//     setLastTimestamp(null);
//     isInitialFetch.current = true;

//     fetchData(true);
//   };

//   return (
//     <>
//       <NavbarPage />
//       <div className="flex flex-col min-h-screen text-white bg-slate-900 scroll-container">
//         <div className="relative flex-1 p-4 space-y-4 overflow-y-auto scroll-container">
//           <div className="relative w-full mt-2">
//             {/* Date picker + buttons */}
//             <div className="flex flex-col items-center gap-3 md:flex-row md:justify-between ml-[49px]">
//               {/* Date Picker */}
//               <div className="flex items-center px-3 py-[6px] bg-[#2c2c2c] border border-[#555] rounded-lg shadow-sm z-10">
//                 <span className="mr-2 text-xs font-semibold text-white sm:text-sm">
//                   Select Date :
//                 </span>
//                 <DatePicker
//                   selected={selectedDate}
//                   onChange={handleDateChange}
//                   dateFormat="yyyy-MM-dd"
//                   calendarClassName="custom-datepicker"
//                   customInput={<CustomDateInput />}
//                 />
//               </div>

//               {/* Buttons */}
//               <div className="flex flex-wrap justify-center gap-2 mr-[52px]">
//                 <button
//                   onClick={openDownloadModal}
//                   className="px-4 py-2 text-sm font-semibold text-white transition-all duration-200 bg-green-600 border border-green-500 rounded-lg shadow-md hover:bg-green-700"
//                 >
//                   Download Report
//                 </button>
//                 <button
//                   onClick={() => setShowThresholdPopup(true)}
//                   className="px-4 py-2 text-sm font-semibold text-white transition-all duration-200 bg-blue-600 border border-blue-500 rounded-lg shadow-md hover:bg-blue-700"
//                 >
//                   Change Threshold
//                 </button>
//               </div>
//             </div>

//             {/* Threshold Popup */}
//             {showThresholdPopup && (
//               <ChangeThresholdPopup
//                 machineId={machine_id}
//                 onClose={() => setShowThresholdPopup(false)}
//                 onThresholdUpdate={setIdleThreshold}
//                 fetchData={fetchData}
//                 selectedDate={selectedDate}
//               />
//             )}
//           </div>

//           {/* Loading / Error / Main Content */}
//           {dateChangeLoading ||
//           (loading && apiData.currentData.length === 0) ? (
//             <div className="flex items-center justify-center h-[60vh] text-white text-lg">
//               <div className="flex flex-col items-center">
//                 <div className="w-16 h-16 border-4 border-white rounded-full border-t-transparent animate-spin"></div>
//                 <span className="mt-4 font-semibold text-white">
//                   Data is loading...
//                 </span>
//               </div>
//             </div>
//           ) : error && apiData.currentData.length === 0 ? (
//             <div className="flex items-center justify-center h-[60vh] text-white text-lg">
//               {error}
//             </div>
//           ) : (
//             <>
//               <div className="flex flex-col items-center justify-center w-full gap-3 md:flex-row">
//                 <CurrentGraph
//                   data={currentGraphData}
//                   fullData={apiData.fullCurrentData}
//                   error={error}
//                   idleThreshold={idleThreshold}
//                   openModalWithFullData={openModalWithFullData}
//                 />
//                 <PeakPowerGraph
//                   data={apiData.peakPowerData}
//                   error={error}
//                   shotData={shotData}
//                 />
//               </div>
//               <div className="flex flex-col items-center justify-center w-full gap-4 md:flex-row">
//                 <MachineLocation
//                   lat={lat}
//                   lon={lon}
//                   width="100%"
//                   height="60vh"
//                 />
//                 <TablePowerData data={apiData.tableData} error={error} />
//               </div>
//             </>
//           )}
//         </div>
//       </div>

//       {/* Modals */}
//       <CurrentGraphModal
//         isOpen={isModalOpen}
//         onClose={closeModal}
//         data={staticFullData}
//         idleThreshold={idleThreshold}
//         isLoading={modalDataLoading}
//         selectedDate={selectedDate}
//       />
//       <DownloadReport
//         isOpen={isDownloadModalOpen}
//         onClose={closeDownloadModal}
//         api={api}
//         machineId={machine_id}
//         fetchShotDistribution={fetchShotDistribution}
//       />
//     </>
//   );
// }

// eizen tech code

// // only show data from 9:00 am to 6:00 pm

// import React, { useState, useEffect, useRef } from "react";
// import NavbarPage from "./Navbar";
// import CurrentGraph from "./Graph/CurrentGraph";
// import CurrentGraphModal from "./Graph/CurrentGraphModal";
// import PeakPowerGraph from "./Graph/PeakPowerGraph";
// import MachineLocation from "./Map/MachineLocation";
// import TablePowerData from "./Table/TablePowerData";
// import DownloadReport from "./utils/DownloadReport";
// import { useLocation } from "react-router-dom";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import { FaChevronDown } from "react-icons/fa";
// import ChangeThresholdPopup from "./utils/ChangeThresholdPopup";
// import axios from "axios";
// import { apiURL2 } from "../api/Client";

// const CustomDateInput = React.forwardRef(({ value, onClick }, ref) => (
//   <div
//     onClick={onClick}
//     ref={ref}
//     className="flex items-center justify-around bg-white text-black rounded-md border border-gray-300 px-2 h-[36px] w-[120px] sm:w-[140px] text-xs sm:text-sm font-medium cursor-pointer"
//   >
//     <span>{value}</span>
//     <FaChevronDown className="text-xs text-gray-500" />
//   </div>
// ));

// export default function DataVisualisationPage() {
//   const location = useLocation();
//   const { machine, lat, lon, api } = location.state || {};

//   const initialDate = localStorage.getItem("selectedDate")
//     ? new Date(localStorage.getItem("selectedDate"))
//     : new Date();

//   const [selectedDate, setSelectedDate] = useState(initialDate);
//   const [apiData, setApiData] = useState({
//     currentData: [],
//     powerData: [],
//     peakPowerData: [],
//     tableData: [],
//     fullCurrentData: [],
//   });
//   const [currentGraphData, setCurrentGraphData] = useState([]);
//   const [staticFullData, setStaticFullData] = useState([]);
//   const [isModalOpen, setIsModalOpen] = useState(() => {
//     return localStorage.getItem("isModalOpen") === "true";
//   });
//   const [isDownloadModalOpen, setIsDownloadModalOpen] = useState(false);
//   const [loading, setLoading] = useState(true);
//   const [dateChangeLoading, setDateChangeLoading] = useState(false);
//   const [modalDataLoading, setModalDataLoading] = useState(false);
//   const [error, setError] = useState(null);
//   const [machine_id, setMachineId] = useState(null);
//   const [shotData, setShotData] = useState([]);
//   const [idleThreshold, setIdleThreshold] = useState(null);
//   const [showThresholdPopup, setShowThresholdPopup] = useState(false);
//   const [callCount, setCallCount] = useState(0);
//   const [countLoading, setCountLoading] = useState(false);
//   const [lastTimestamp, setLastTimestamp] = useState(null);
//   const [isFetching, setIsFetching] = useState(false);
//   const isInitialFetch = useRef(true);

//   useEffect(() => {
//     localStorage.setItem("selectedDate", selectedDate.toISOString());
//   }, [selectedDate]);

//   useEffect(() => {
//     // console.log("showThresholdPopup state:", showThresholdPopup);
//   }, [showThresholdPopup]);

//   useEffect(() => {
//     localStorage.setItem("isModalOpen", isModalOpen);
//   }, [isModalOpen]);

//   const openModalWithFullData = () => {
//     setStaticFullData([...apiData.fullCurrentData]);
//     setIsModalOpen(true);
//   };

//   const closeModal = () => {
//     setIsModalOpen(false);
//   };

//   const openDownloadModal = () => {
//     setIsDownloadModalOpen(true);
//   };

//   const closeDownloadModal = () => {
//     setIsDownloadModalOpen(false);
//   };

//   const fetchData = async (
//     startTime,
//     endTime,
//     isInitial = false,
//     fetchDate,
//   ) => {
//     if (!api || isFetching) return;

//     try {
//       setIsFetching(true);
//       setLoading(true);
//       if (isModalOpen) {
//         setModalDataLoading(true);
//       }

//       const formattedDate = fetchDate.toLocaleDateString("en-CA");
//       // Set time range for 9:00 AM to 6:00 PM of the selected date
//       const startOfDay = new Date(fetchDate);
//       startOfDay.setHours(9, 0, 0, 0);
//       const endOfDay = new Date(fetchDate);
//       endOfDay.setHours(18, 0, 0, 0);

//       let url = `${api}?date=${formattedDate}&startTime=${startOfDay.toISOString()}&endTime=${endOfDay.toISOString()}`;
//       if (startTime && endTime) {
//         // Ensure startTime and endTime are within 9:00 AM to 6:00 PM
//         const start = new Date(startTime);
//         const end = new Date(endTime);
//         if (start < startOfDay) start.setTime(startOfDay.getTime());
//         if (end > endOfDay) end.setTime(endOfDay.getTime());
//         url = `${api}?date=${formattedDate}&startTime=${start.toISOString()}&endTime=${end.toISOString()}`;
//       }

//       // console.log("Fetching data from URL:", url);
//       const response = await axios.get(url);
//       const sensorData = response.data;

//       // Validate response date
//       const responseDate =
//         sensorData.data?.length > 0
//           ? new Date(sensorData.data[0].timestamp).toLocaleDateString("en-CA")
//           : formattedDate;
//       if (responseDate !== formattedDate) {
//         console.warn(
//           "Response date does not match requested date:",
//           responseDate,
//           formattedDate,
//         );
//         setError("Received data for incorrect date.");
//         return;
//       }

//       if (
//         sensorData?.success &&
//         Array.isArray(sensorData.data) &&
//         sensorData.data.length > 0
//       ) {
//         const sortedData = sensorData.data
//           .filter((point) => {
//             const pointTime = new Date(point.timestamp);
//             const isValid =
//               point.timestamp &&
//               !isNaN(pointTime.getTime()) &&
//               point.current !== undefined &&
//               point.current !== null &&
//               pointTime >= startOfDay &&
//               pointTime <= endOfDay;
//             if (!isValid) {
//               // console.warn("Invalid or out-of-range data point:", point);
//             }
//             return isValid;
//           })
//           .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

//         if (sortedData.length === 0) {
//           setError(
//             "No valid data points available between 9:00 AM and 6:00 PM.",
//           );
//           setLoading(false);
//           setModalDataLoading(false);
//           setIsFetching(false);
//           return;
//         }

//         if (sortedData.length > 0) {
//           setLastTimestamp(sortedData[sortedData.length - 1].timestamp);
//         }

//         const newCurrentData = sortedData.map((point) => ({
//           x: new Date(point.timestamp).getTime(),
//           y: point.current,
//           timestamp: point.timestamp,
//           id: point.id,
//         }));

//         // Merge new data with existing fullCurrentData
//         setApiData((prevData) => {
//           const mergedFullCurrentData = isInitial
//             ? newCurrentData
//             : [
//                 ...prevData.fullCurrentData,
//                 ...newCurrentData.filter(
//                   (newPoint) =>
//                     !prevData.fullCurrentData.some(
//                       (existingPoint) => existingPoint.id === newPoint.id,
//                     ),
//                 ),
//               ].sort((a, b) => a.x - b.x);

//           const selectedDateStr = formattedDate;

//           const powerData = mergedFullCurrentData
//             .filter(
//               (point) =>
//                 new Date(point.timestamp).toLocaleDateString("en-CA") ===
//                 selectedDateStr,
//             )
//             .map((point) => ({
//               x: point.x,
//               y: (point.y * 440) / 1000,
//               timestamp: point.timestamp,
//               id: point.id,
//             }));

//           const groupedData = {};
//           mergedFullCurrentData
//             .filter(
//               (entry) =>
//                 new Date(entry.timestamp).toLocaleDateString("en-CA") ===
//                 selectedDateStr,
//             )
//             .forEach((entry) => {
//               const hour = new Date(entry.timestamp).getHours();
//               const power = ((entry.y * 440) / 1000).toFixed(2);
//               if (
//                 !groupedData[hour] ||
//                 parseFloat(power) > groupedData[hour].power
//               ) {
//                 groupedData[hour] = {
//                   power: parseFloat(power),
//                   timestamp: entry.timestamp,
//                   id: entry.id,
//                 };
//               }
//             });

//           const peakPowerData = Object.keys(groupedData)
//             .map((hour) => [
//               Date.UTC(
//                 fetchDate.getFullYear(),
//                 fetchDate.getMonth(),
//                 fetchDate.getDate(),
//                 parseInt(hour),
//               ),
//               groupedData[hour].power,
//               groupedData[hour].timestamp,
//               groupedData[hour].id,
//             ])
//             .sort((a, b) => a[0] - b[0]);

//           const hourlyAggregation = {};
//           mergedFullCurrentData
//             .filter(
//               (entry) =>
//                 new Date(entry.timestamp).toLocaleDateString("en-CA") ===
//                 selectedDateStr,
//             )
//             .forEach((entry) => {
//               const hourKey = new Date(entry.timestamp).getHours();
//               const power = (entry.y * 440) / 1000;
//               if (!hourlyAggregation[hourKey]) {
//                 hourlyAggregation[hourKey] = {
//                   totalPower: 0,
//                   count: 0,
//                   timestamps: [],
//                 };
//               }
//               hourlyAggregation[hourKey].totalPower += power;
//               hourlyAggregation[hourKey].count++;
//               hourlyAggregation[hourKey].timestamps.push(entry.timestamp);
//             });

//           const tableData = Object.entries(hourlyAggregation)
//             .filter(([hour]) => parseInt(hour) >= 9 && parseInt(hour) < 18)
//             .map(([hour, data]) => {
//               data.timestamps.sort((a, b) => new Date(a) - new Date(b));
//               const fromTime = data.timestamps[0].split(" ")[1];
//               const toTime =
//                 data.timestamps[data.timestamps.length - 1].split(" ")[1];

//               const parseTime = (str) => {
//                 const [h, m, s] = str.split(":").map(Number);
//                 return h * 60 + m + s / 60;
//               };

//               const duration = Math.abs(
//                 parseTime(toTime) - parseTime(fromTime),
//               ).toFixed(2);

//               return {
//                 time: `${fromTime} - ${toTime}`,
//                 totalPower: data.totalPower.toFixed(2),
//                 unit: (data.totalPower / data.count).toFixed(2),
//                 duration,
//               };
//             });

//           return {
//             currentData: mergedFullCurrentData.slice(-30),
//             powerData,
//             peakPowerData,
//             tableData,
//             fullCurrentData: mergedFullCurrentData,
//           };
//         });

//         setMachineId(sensorData.machine_id);
//         setIdleThreshold(sensorData.idle_threshold);

//         // Update currentGraphData with the latest 30 points
//         setCurrentGraphData([...newCurrentData.slice(-30)]);

//         if (isModalOpen) {
//           setStaticFullData([...newCurrentData]);
//         }

//         setError(null);
//       } else {
//         setError(
//           "No data available for the selected date between 9:00 AM and 6:00 PM.",
//         );
//         setApiData({
//           currentData: [],
//           powerData: [],
//           peakPowerData: [],
//           tableData: [],
//           fullCurrentData: [],
//         });
//         setCurrentGraphData([]);
//         setStaticFullData([]);
//       }
//     } catch (err) {
//       console.error("Fetch Error:", err);
//       setError("Failed to fetch data.");
//     } finally {
//       setLoading(false);
//       setDateChangeLoading(false);
//       setModalDataLoading(false);
//       setIsFetching(false);
//     }
//   };

//   const fetchShotDistribution = async (startDate, endDate) => {
//     if (!machine_id) return { data: { data: [] } };
//     try {
//       setCountLoading(true);
//       let allData = [];

//       if (startDate && endDate) {
//         // Convert startDate and endDate to Date objects
//         const start = new Date(startDate);
//         const end = new Date(endDate);

//         // Iterate through each day in the range
//         for (
//           let date = new Date(start);
//           date <= end;
//           date.setDate(date.getDate() + 1)
//         ) {
//           const formattedDate = date.toLocaleDateString("en-CA");
//           const startOfDay = new Date(date);
//           startOfDay.setHours(9, 0, 0, 0);
//           const endOfDay = new Date(date);
//           endOfDay.setHours(18, 0, 0, 0);
//           const url = `${apiURL2}/machine/${machine_id}/shot-distribution?date=${formattedDate}&startTime=${startOfDay.toISOString()}&endTime=${endOfDay.toISOString()}`;

//           const response = await axios.get(url);
//           if (response.data.success && Array.isArray(response.data.data)) {
//             allData = [...allData, ...response.data.data];
//           }
//         }
//       } else {
//         // Single date case for visualization page
//         const formattedDate = selectedDate.toLocaleDateString("en-CA");
//         const startOfDay = new Date(selectedDate);
//         startOfDay.setHours(9, 0, 0, 0);
//         const endOfDay = new Date(selectedDate);
//         endOfDay.setHours(18, 0, 0, 0);
//         const url = `${apiURL2}/machine/${machine_id}/shot-distribution?date=${formattedDate}&startTime=${startOfDay.toISOString()}&endTime=${endOfDay.toISOString()}`;

//         const response = await axios.get(url);
//         allData = response.data.data || [];
//       }

//       // Filter shot data to ensure it's within 9:00 AM to 6:00 PM
//       allData = allData.filter((entry) => {
//         const [startHour] = entry.hour_range
//           .split(" - ")
//           .map((t) => parseInt(t.split(":")[0]));
//         return startHour >= 9 && startHour < 18;
//       });

//       setShotData(allData);
//       setCallCount((prev) => prev + 1);
//       return { data: { data: allData } };
//     } catch (err) {
//       console.error("Shot distribution error:", err);
//       throw err;
//     } finally {
//       setCountLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (isInitialFetch.current) {
//       const startOfDay = new Date(selectedDate);
//       startOfDay.setHours(9, 0, 0, 0);
//       const endOfDay = new Date(selectedDate);
//       endOfDay.setHours(18, 0, 0, 0);
//       fetchData(
//         startOfDay.toISOString(),
//         endOfDay.toISOString(),
//         true,
//         selectedDate,
//       );
//       isInitialFetch.current = false;
//     }

//     const interval = setInterval(() => {
//       if (!isModalOpen && !isFetching) {
//         const now = new Date();
//         const endOfDay = new Date(selectedDate);
//         endOfDay.setHours(18, 0, 0, 0);
//         const startTime = lastTimestamp
//           ? new Date(new Date(lastTimestamp).getTime() + 1000).toISOString()
//           : new Date(now.getTime() - 10000).toISOString();
//         const endTime =
//           now > endOfDay ? endOfDay.toISOString() : now.toISOString();
//         // console.log("Fetching new data from", startTime, "to", endTime);
//         fetchData(startTime, endTime, false, selectedDate);
//       } else {
//         // console.log("Fetch skipped", { isModalOpen, isFetching });
//       }
//     }, 2000);

//     return () => clearInterval(interval);
//   }, [api, selectedDate, isModalOpen, isFetching, lastTimestamp]);

//   useEffect(() => {
//     if (machine_id) fetchShotDistribution();
//   }, [machine_id, selectedDate]);

//   const handleDateChange = (date) => {
//     setDateChangeLoading(true);
//     setSelectedDate(date);
//     setApiData({
//       currentData: [],
//       powerData: [],
//       peakPowerData: [],
//       tableData: [],
//       fullCurrentData: [],
//     });
//     setCurrentGraphData([]);
//     setStaticFullData([]);
//     setShotData([]);
//     setError(null);
//     setLastTimestamp(null);
//     isInitialFetch.current = true;

//     const startOfDay = new Date(date);
//     startOfDay.setHours(9, 0, 0, 0);
//     const endOfDay = new Date(date);
//     endOfDay.setHours(18, 0, 0, 0);
//     fetchData(startOfDay.toISOString(), endOfDay.toISOString(), true, date);
//   };

//   return (
//     // <>
//     //   <NavbarPage />
//     //   <div className="flex flex-col min-h-screen text-white bg-slate-900 scroll-container">
//     //     <div className="relative flex-1 p-4 space-y-4 overflow-y-auto scroll-container">
//     //       <div className="relative w-full mt-2">
//     //         <div className="flex justify-center">
//     //           <div className="flex items-center px-3 py-[6px] bg-[#2c2c2c] border border-[#555] rounded-lg shadow-sm z-10">
//     //             <span className="mr-2 text-xs font-semibold text-white sm:text-sm">
//     //               Select Date :
//     //             </span>
//     //             <DatePicker
//     //               selected={selectedDate}
//     //               onChange={handleDateChange}
//     //               dateFormat="yyyy-MM-dd"
//     //               calendarClassName="custom-datepicker"
//     //               customInput={<CustomDateInput />}
//     //             />
//     //           </div>
//     //         </div>
//     //         {showThresholdPopup && (
//     //           <ChangeThresholdPopup
//     //             machineId={machine_id}
//     //             onClose={() => setShowThresholdPopup(false)}
//     //             onThresholdUpdate={setIdleThreshold}
//     //             fetchData={fetchData}
//     //             selectedDate={selectedDate}
//     //           />
//     //         )}

//     //         <div className="absolute top-2 right-[53px] flex space-x-2">
//     //           <button
//     //             onClick={openDownloadModal}
//     //             className="px-4 py-2 text-sm font-semibold text-white transition-all duration-200 bg-green-600 border border-green-500 rounded-lg shadow-md hover:bg-green-700"
//     //           >
//     //             Download Report
//     //           </button>
//     //           <button
//     //             onClick={() => setShowThresholdPopup(true)}
//     //             className="px-4 py-2 text-sm font-semibold text-white transition-all duration-200 bg-blue-600 border border-blue-500 rounded-lg shadow-md hover:bg-blue-700"
//     //           >
//     //             Change Threshold
//     //           </button>
//     //         </div>
//     //       </div>

//     //       {dateChangeLoading ||
//     //       (loading && apiData.currentData.length === 0) ? (
//     //         <div className="flex items-center justify-center h-[60vh] text-white text-lg">
//     //           <div className="flex flex-col items-center">
//     //             <div className="w-16 h-16 border-4 border-white rounded-full border-t-transparent animate-spin"></div>
//     //             <span className="mt-4 font-semibold text-white">
//     //               Data is loading...
//     //             </span>
//     //           </div>
//     //         </div>
//     //       ) : error && apiData.currentData.length === 0 ? (
//     //         <div className="flex items-center justify-center h-[60vh] text-white text-lg">
//     //           {error}
//     //         </div>
//     //       ) : (
//     //         <>
//     //           <div className="flex flex-col items-center justify-center w-full gap-3 md:flex-row">
//     //             <CurrentGraph
//     //               data={currentGraphData}
//     //               fullData={apiData.fullCurrentData}
//     //               error={error}
//     //               idleThreshold={idleThreshold}
//     //               openModalWithFullData={openModalWithFullData}
//     //             />
//     //             <PeakPowerGraph
//     //               data={apiData.peakPowerData}
//     //               error={error}
//     //               shotData={shotData}
//     //             />
//     //           </div>
//     //           <div className="flex flex-col items-center justify-center w-full gap-4 md:flex-row">
//     //             <MachineLocation
//     //               lat={lat}
//     //               lon={lon}
//     //               width="100%"
//     //               height="60vh"
//     //             />
//     //             <TablePowerData data={apiData.tableData} error={error} />
//     //           </div>
//     //         </>
//     //       )}
//     //     </div>
//     //   </div>

//     //   <CurrentGraphModal
//     //     isOpen={isModalOpen}
//     //     onClose={closeModal}
//     //     data={staticFullData}
//     //     idleThreshold={idleThreshold}
//     //     isLoading={modalDataLoading}
//     //     selectedDate={selectedDate}
//     //   />
//     //   <DownloadReport
//     //     isOpen={isDownloadModalOpen}
//     //     onClose={closeDownloadModal}
//     //     api={api}
//     //     machineId={machine_id}
//     //     fetchShotDistribution={fetchShotDistribution}
//     //   />
//     // </>

//     <>
//       <NavbarPage />
//       <div className="flex flex-col min-h-screen text-white bg-slate-900 scroll-container">
//         <div className="relative flex-1 p-4 space-y-4 overflow-y-auto scroll-container">
//           <div className="relative w-full mt-2">
//             {/* Date picker + buttons in one responsive container */}
//             <div className="flex flex-col items-center gap-3 md:flex-row md:justify-between ml-[49px]">
//               {/* Date Picker */}
//               <div className="flex items-center px-3 py-[6px] bg-[#2c2c2c] border border-[#555] rounded-lg shadow-sm z-10">
//                 <span className="mr-2 text-xs font-semibold text-white sm:text-sm">
//                   Select Date :
//                 </span>
//                 <DatePicker
//                   selected={selectedDate}
//                   onChange={handleDateChange}
//                   dateFormat="yyyy-MM-dd"
//                   calendarClassName="custom-datepicker"
//                   customInput={<CustomDateInput />}
//                 />
//               </div>

//               {/* Buttons */}
//               <div className="flex flex-wrap justify-center gap-2 mr-[52px]">
//                 <button
//                   onClick={openDownloadModal}
//                   className="px-4 py-2 text-sm font-semibold text-white transition-all duration-200 bg-green-600 border border-green-500 rounded-lg shadow-md hover:bg-green-700"
//                 >
//                   Download Report
//                 </button>
//                 <button
//                   onClick={() => setShowThresholdPopup(true)}
//                   className="px-4 py-2 text-sm font-semibold text-white transition-all duration-200 bg-blue-600 border border-blue-500 rounded-lg shadow-md hover:bg-blue-700"
//                 >
//                   Change Threshold
//                 </button>
//               </div>
//             </div>

//             {/* Threshold Popup */}
//             {showThresholdPopup && (
//               <ChangeThresholdPopup
//                 machineId={machine_id}
//                 onClose={() => setShowThresholdPopup(false)}
//                 onThresholdUpdate={setIdleThreshold}
//                 fetchData={fetchData}
//                 selectedDate={selectedDate}
//               />
//             )}
//           </div>

//           {/* Loading / Error / Main Content */}
//           {dateChangeLoading ||
//           (loading && apiData.currentData.length === 0) ? (
//             <div className="flex items-center justify-center h-[60vh] text-white text-lg">
//               <div className="flex flex-col items-center">
//                 <div className="w-16 h-16 border-4 border-white rounded-full border-t-transparent animate-spin"></div>
//                 <span className="mt-4 font-semibold text-white">
//                   Data is loading...
//                 </span>
//               </div>
//             </div>
//           ) : error && apiData.currentData.length === 0 ? (
//             <div className="flex items-center justify-center h-[60vh] text-white text-lg">
//               {error}
//             </div>
//           ) : (
//             <>
//               <div className="flex flex-col items-center justify-center w-full gap-3 md:flex-row">
//                 <CurrentGraph
//                   data={currentGraphData}
//                   fullData={apiData.fullCurrentData}
//                   error={error}
//                   idleThreshold={idleThreshold}
//                   openModalWithFullData={openModalWithFullData}
//                 />
//                 <PeakPowerGraph
//                   data={apiData.peakPowerData}
//                   error={error}
//                   shotData={shotData}
//                 />
//               </div>
//               <div className="flex flex-col items-center justify-center w-full gap-4 md:flex-row">
//                 <MachineLocation
//                   lat={lat}
//                   lon={lon}
//                   width="100%"
//                   height="60vh"
//                 />
//                 <TablePowerData data={apiData.tableData} error={error} />
//               </div>
//             </>
//           )}
//         </div>
//       </div>

//       {/* Modals */}
//       <CurrentGraphModal
//         isOpen={isModalOpen}
//         onClose={closeModal}
//         data={staticFullData}
//         idleThreshold={idleThreshold}
//         isLoading={modalDataLoading}
//         selectedDate={selectedDate}
//       />
//       <DownloadReport
//         isOpen={isDownloadModalOpen}
//         onClose={closeDownloadModal}
//         api={api}
//         machineId={machine_id}
//         fetchShotDistribution={fetchShotDistribution}
//       />
//     </>
//   );
// }
