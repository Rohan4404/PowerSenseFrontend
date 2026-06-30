import React, { useEffect, useState } from "react";
import { useSensorSocket } from "../../socket/useSensorSocket";
import LoadingSpinner from "../common/LoadingSpinner";

function TablePowerData({ tableName, selectedDate }) {
  const [tableData, setTableData] = useState([]);
  const [loading, setLoading] = useState(false);

  const { rawData, alerts, isLoading: socketLoading } = useSensorSocket(tableName, selectedDate);

  // old logic
  // const fetchTableData = async () => {
  //   try {
  //     if (!tableName || !selectedDate) return;

  //     setLoading(true);

  //     const response = await getSensorData(tableName, selectedDate);

  //     if (response?.success && response?.data?.length) {
  //       const hourlyAggregation = {};

  //       response.data.forEach((item) => {
  //         const hourKey = new Date(item.timestamp).getHours();

  //         const power = (Number(item.current) * 440) / 1000;

  //         if (!hourlyAggregation[hourKey]) {
  //           hourlyAggregation[hourKey] = {
  //             totalPower: 0,
  //             count: 0,
  //             timestamps: [],
  //           };
  //         }

  //         hourlyAggregation[hourKey].totalPower += power;
  //         hourlyAggregation[hourKey].count++;
  //         hourlyAggregation[hourKey].timestamps.push(item.timestamp);
  //       });

  //       const result = Object.entries(hourlyAggregation).map(([hour, data]) => {
  //         data.timestamps.sort((a, b) => new Date(a) - new Date(b));

  //         const fromTime = data.timestamps[0].split(" ")[1];

  //         const toTime =
  //           data.timestamps[data.timestamps.length - 1].split(" ")[1];

  //         const parseTime = (str) => {
  //           const [h, m, s] = str.split(":").map(Number);
  //           return h * 60 + m + s / 60;
  //         };

  //         const duration = Math.abs(
  //           parseTime(toTime) - parseTime(fromTime),
  //         ).toFixed(2);

  //         return {
  //           hour,
  //           time: `${fromTime} - ${toTime}`,
  //           totalPower: data.totalPower.toFixed(2),
  //           unit: (data.totalPower / data.count).toFixed(2),
  //           duration,
  //         };
  //       });

  //       setTableData(result);
  //     } else {
  //       setTableData([]);
  //     }
  //   } catch (error) {
  //     console.error(error);
  //     setTableData([]);
  //   } finally {
  //     setLoading(false);
  //   }
  // };

  useEffect(() => {
    if (!rawData?.length) {
      setTableData([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const hourlyAggregation = {};

    rawData.forEach((item) => {
      const hourKey = new Date(item.timestamp).getHours();

      const powerFactor = 0.8;

      const powerKW =
        (1.732 * Number(item.current || 0) * 440 * powerFactor) / 1000;

      // Assuming one record every 5 seconds
      const energyKWh = powerKW * (5 / 3600);

      // if (!hourlyAggregation[hourKey]) {
      //   hourlyAggregation[hourKey] = {
      //     totalEnergy: 0,
      //     timestamps: [],
      //   };
      // }

      // hourlyAggregation[hourKey].totalEnergy += energyKWh;

      // hourlyAggregation[hourKey].timestamps.push(item.timestamp);

      if (!hourlyAggregation[hourKey]) {
        hourlyAggregation[hourKey] = {
          totalEnergy: 0,
          totalPower: 0,
          count: 0,
          peakPower: 0,
          timestamps: [],
        };
      }

      hourlyAggregation[hourKey].totalEnergy += energyKWh;

      hourlyAggregation[hourKey].totalPower += powerKW;
      hourlyAggregation[hourKey].count += 1;

      hourlyAggregation[hourKey].peakPower = Math.max(
        hourlyAggregation[hourKey].peakPower,
        powerKW,
      );

      hourlyAggregation[hourKey].timestamps.push(item.timestamp);
    });

    const result = Object.entries(hourlyAggregation).map(([hour, data]) => {
      data.timestamps.sort((a, b) => new Date(a) - new Date(b));

      const fromTime = data.timestamps[0]?.split(" ")[1] || "--";

      const toTime =
        data.timestamps[data.timestamps.length - 1]?.split(" ")[1] || "--";

      const parseTime = (str) => {
        const [h, m, s] = str.split(":").map(Number);

        return h * 60 + m + s / 60;
      };

      const duration = Math.abs(
        parseTime(toTime) - parseTime(fromTime),
      ).toFixed(2);

      return {
        hour,
        time: `${fromTime} - ${toTime}`,

        // Existing values (unchanged)
        totalPower: data.totalEnergy.toFixed(3),
        unit: data.totalEnergy.toFixed(3),

        // New values
        avgPower: (data.totalPower / data.count).toFixed(2),
        peakPower: data.peakPower.toFixed(2),

        duration,
      };
    });

    result.sort((a, b) => Number(a.hour) - Number(b.hour));

    setTableData(result);
    setLoading(false);
  }, [rawData]);

  const headerStyle = {
    background: "linear-gradient(0deg, #0D6165, #0D6165)",
    border: "1px solid #387A92",
  };

  if ((loading || socketLoading) && rawData.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <LoadingSpinner size="md" message="Loading table data..." />
      </div>
    );
  }

  if (!tableData.length) {
    return (
      <div className="h-full flex items-center justify-center text-white">
        No Data Available
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0">
        <table className="w-full table-fixed border-separate border-spacing-y-[0.4vh] text-white text-center">
          <thead>
            <tr
              className="
              bg-gradient-to-r
              from-[#0B294DCC]
              via-[#124480CC]
              to-[#1A5FB3CC]
            "
            >
              <th
                className="
                w-[20%]
                py-[1vh]
                text-sm
                lg:text-[1vw]
                font-semibold
                rounded-l-[0.25vw]
                border-y
                border-l
                border-[#387A92]
              "
              >
                Duration Per Hour
              </th>

              <th
                className="
                w-[20%]
                py-[1vh]
                text-sm
                lg:text-[1vw]
                font-semibold
                border-y
                border-[#387A92]
              "
              >
                Average Power (kW)
              </th>

              <th
                className="
                w-[20%]
                py-[1vh]
                text-sm
                lg:text-[1vw]
                font-semibold
                border-y
                border-[#387A92]
              "
              >
                Peak Power (kW)
              </th>

              <th
                className="
                w-[20%]
                py-[1vh]
                text-sm
                lg:text-[1vw]
                font-semibold
                border-y
                border-[#387A92]
              "
              >
                Energy Consumed (kWh)
              </th>

              <th
                className="
                w-[20%]
                py-[1vh]
                text-sm
                lg:text-[1vw]
                font-semibold
                rounded-r-[0.25vw]
                border-y
                border-r
                border-[#387A92]
              "
              >
                Duration (Min)
              </th>
            </tr>
          </thead>
        </table>
      </div>

      {/* Body */}
      <div className="flex-1 min-h-0 overflow-y-auto">
        <table className="w-full table-fixed border-separate border-spacing-y-[0.4vh] text-white text-center">
          <tbody>
            {tableData.map((row, index) => (
              <tr
                key={index}
                className="
                bg-gradient-to-r
                from-[#09191FCC]
                to-[#276C85CC]
              "
              >
                <td
                  className="
                  w-[20%]
                  py-[1vh]
                  text-sm
                  lg:text-[0.9vw]
                  font-medium
                  border-y
                  border-l
                  border-[#387A92]
                  rounded-l-[0.25vw]
                "
                >
                  {row.time}
                </td>

                <td
                  className="
  w-[20%]
  py-[1vh]
  text-sm
  lg:text-[0.9vw]
  border-y
  border-[#387A92]
  "
                >
                  {row.avgPower} kW
                </td>

                <td
                  className="
  w-[20%]
  py-[1vh]
  text-sm
  lg:text-[0.9vw]
  border-y
  border-[#387A92]
  "
                >
                  {row.peakPower} kW
                </td>

                <td
                  className="
                  w-[20%]
                  py-[1vh]
                  text-sm
                  lg:text-[0.9vw]
                  border-y
                  border-[#387A92]
                "
                >
                  {row.unit} kWh
                </td>

                <td
                  className="
                  w-[20%]
                  py-[1vh]
                  text-sm
                  lg:text-[0.9vw]
                  border-y
                  border-r
                  border-[#387A92]
                  rounded-r-[0.25vw]
                "
                >
                  {row.duration}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default TablePowerData;

// // show data from 9:00 am to 6:00 pm
// import React, { useState, useEffect } from "react";
// import "../Css/UnitTable.css";

// function Unitofmachine1({ data, error }) {
//   const [screenWidth, setScreenWidth] = useState(window.innerWidth);

//   useEffect(() => {
//     const handleResize = () => setScreenWidth(window.innerWidth);
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   const isMobile = screenWidth <= 768;

//   return (
//     <div className="w-[540px] sm:w-[690px] h-[452px] border border-[#FFFFFF] bg-black rounded-lg overflow-hidden p-3 shadow-lg">
//       <div className="overflow-x-auto">
//         <table className="w-[514px] sm:w-[664px] h-[430px] table-fixed border-collapse border border-[#ffffff] text-white">
//           <thead>
//             <tr className="bg-transparent">
//               <th className="border border-[#ffffff] p-2 sm:p-3 w-[25%] h-[48px] sm:h-[64px] text-[12px] sm:text-[16px] font-[500]">
//                 Duration Per Hour
//               </th>
//               <th className="border border-[#ffffff] p-2 sm:p-3 w-[25%] h-[48px] sm:h-[64px] text-[12px] sm:text-[16px] font-[500]">
//                 Power Consumed
//               </th>
//               <th className="border border-[#ffffff] p-2 sm:p-3 w-[25%] h-[48px] sm:h-[64px] text-[12px] sm:text-[16px] font-[500]">
//                 Units Consumed
//               </th>
//               <th className="border border-[#ffffff] p-2 sm:p-3 w-[25%] h-[48px] sm:h-[64px] text-[12px] sm:text-[16px] font-[500]">
//                 Duration (Min)
//               </th>
//             </tr>
//           </thead>
//           <tbody>
//             <tr>
//               <td colSpan="4">
//                 <div
//                   className="max-h-[290px] sm:max-h-[290px] overflow-y-auto overflow-x-hidden custom-scrollbar"
//                   style={{ display: "block" }}
//                 >
//                   <table className="w-[506px] sm:w-[656px] table-fixed border-collapse text-white">
//                     <tbody>
//                       {error ? (
//                         <tr>
//                           <td
//                             colSpan="4"
//                             className="text-center border border-[#4a4a4a] p-2 sm:p-4 h-[48px] sm:h-[64px] text-white text-[10px] sm:text-[12px] font-[400]"
//                           >
//                             {error}
//                           </td>
//                         </tr>
//                       ) : !data || data.length === 0 ? (
//                         <tr>
//                           <td
//                             colSpan="4"
//                             className="text-center border border-[#4a4a4a] p-2 sm:p-4 h-[48px] sm:h-[64px] text-white text-[10px] sm:text-[12px] font-[400]"
//                           >
//                             No data available for selected date between 9:00 AM
//                             and 6:00 PM
//                           </td>
//                         </tr>
//                       ) : (
//                         data.map((row, index) => (
//                           <tr
//                             key={index}
//                             className="text-center bg-transparent"
//                           >
//                             <td className="border border-[#ffffff] p-2 sm:p-3 w-[25%] text-[10px] sm:text-[12px] font-[400]">
//                               {row.time}
//                             </td>
//                             <td className="border border-[#ffffff] p-2 sm:p-3 w-[25%] text-[10px] sm:text-[12px] font-[400]">
//                               {(row.totalPower / 1000).toFixed(2)} kW
//                             </td>
//                             <td className="border border-[#ffffff] p-2 sm:p-3 w-[25%] text-[10px] sm:text-[12px] font-[400]">
//                               {row.unit}
//                             </td>
//                             <td className="border border-[#ffffff] p-2 sm:p-3 w-[25%] text-[10px] sm:text-[12px] font-[400]">
//                               {row.duration}
//                             </td>
//                           </tr>
//                         ))
//                       )}
//                     </tbody>
//                   </table>
//                 </div>
//               </td>
//             </tr>
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// }

// export default Unitofmachine1;
