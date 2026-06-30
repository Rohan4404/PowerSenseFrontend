import React, { useEffect, useState } from "react";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { useSensorSocket } from "../../socket/useSensorSocket";
import LoadingSpinner from "../common/LoadingSpinner";

function PeakPowerGraph({ tableName, selectedDate }) {
  const [chartData, setChartData] = useState([]);
  const [productionData, setProductionData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { rawData, isLoading: socketLoading } = useSensorSocket(tableName, selectedDate);

  useEffect(() => {
    if (socketLoading) return;

    if (!rawData?.length) {
      setChartData([]);
      setProductionData([]);
      setLoading(false);
      return;
    }

    setLoading(true);

    const groupedData = {};
    const productionGrouped = {};

    rawData.forEach((item) => {
      const date = new Date(item.timestamp);
      const hour = date.getHours();

      const powerFactor = 0.8;

      const power =
        (1.732 * Number(item.current || 0) * 440 * powerFactor) / 1000;

      if (!groupedData[hour] || power > groupedData[hour].power) {
        groupedData[hour] = {
          power,
          timestamp: item.timestamp,
          id: item.id,
        };
      }

      if (!productionGrouped[hour]) {
        productionGrouped[hour] = 0;
      }

      productionGrouped[hour] += Number(item.is_shot || 0);
    });

    const peakPowerData = Object.keys(groupedData)
      .map((hour) => ({
        name: `${hour.toString().padStart(2, "0")}:00`,
        y: Number(groupedData[hour].power.toFixed(2)),
        timestamp: groupedData[hour].timestamp,
        id: groupedData[hour].id,
      }))
      .sort((a, b) => parseInt(a.name) - parseInt(b.name));

    const productionCountData = Object.keys(productionGrouped)
      .map((hour) => ({
        name: `${hour.toString().padStart(2, "0")}:00`,
        y: productionGrouped[hour],
      }))
      .sort((a, b) => parseInt(a.name) - parseInt(b.name));

    setChartData(peakPowerData);
    setProductionData(productionCountData);
    setLoading(false);
  }, [rawData]);
  if ((loading || socketLoading) && rawData.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <LoadingSpinner size="md" message="Loading peak power data..." />
      </div>
    );
  }

  if (!chartData.length) {
    return (
      <div className="w-full h-full flex items-center justify-center text-white">
        No Data Available
      </div>
    );
  }

  const options = {
    chart: {
      type: "column",
      backgroundColor: "transparent",
      spacing: [0, 0, 0, 0],
      margin: [10, 70, 30, 80],
    },

    title: {
      text: "",
    },

    credits: {
      enabled: false,
    },

    legend: {
      enabled: false,
    },

    xAxis: {
      categories: chartData.map((d) => d.name),

      labels: {
        rotation: false,
        style: {
          color: "#E5E7EB",
          fontSize: "10px",
        },
      },
    },

    yAxis: [
      {
        title: {
          text: "Peak Power (kW)",
          style: {
            color: "#E5E7EB",
          },
        },
        labels: {
          formatter: function () {
            return Number(this.value).toFixed(2);
          },
          style: {
            color: "#E5E7EB",
          },
        },
        gridLineColor: "rgba(255,255,255,0.2)",
      },
      {
        title: {
          text: "Production Count",
          style: {
            color: "#FACC15",
          },
        },

        labels: {
          style: {
            color: "#FACC15",
            fontSize: "11px",
            fontWeight: "bold",
          },
        },

        opposite: true,
        min: 0,
        max:
          productionData.length > 0
            ? Math.max(...productionData.map((d) => d.y))
            : 5,

        tickInterval: 1,
        allowDecimals: false,
        gridLineWidth: 0,
      },
    ],

    tooltip: {
      outside: true,
      shared: true,
      useHTML: true,
      backgroundColor: "#111827",
      borderColor: "#374151",
      style: {
        color: "#fff",
      },

      formatter() {
        const peakPower = this.points.find(
          (p) => p.series.name === "Peak Power",
        );

        const productionCount = this.points.find(
          (p) => p.series.name === "Production Count",
        );

        return `
      <div style="padding:4px">
        <div style="margin-bottom:6px;font-weight:bold">
          ${peakPower?.point?.timestamp || this.x}
        </div>

        <div style="color:#10C2BD">
          Peak Power:
          <b>${peakPower ? peakPower.y.toFixed(2) : 0} kW</b>
        </div>

        <div style="color:#FACC15">
          Production Count:
          <b>${productionCount ? productionCount.y : 0}</b>
        </div>
      </div>
    `;
      },
    },
    plotOptions: {
      series: {
        stickyTracking: true,
      },
      column: {
        maxPointWidth: 40,
        pointPadding: 0.05,
        groupPadding: 0.02,
        borderWidth: 1,
      },
    },
    series: [
      {
        name: "Peak Power",
        type: "column",
        yAxis: 0,
        data: chartData,
        borderColor: "#FFFFFF",
        borderWidth: 1,

        dataLabels: {
          enabled: true,
          style: {
            color: "#FFFFFF",
            textOutline: "none",
          },
        },

        color: {
          linearGradient: {
            x1: 0,
            y1: 0,
            x2: 0,
            y2: 1,
          },
          stops: [
            [0, "#10C2BD"],
            [1, "#108B99"],
          ],
        },
      },

      {
        name: "Production Count",
        type: "spline",
        yAxis: 1,
        data: productionData,
        color: "#FACC15",
        lineWidth: 3,

        tooltip: {
          valueSuffix: "",
        },

        marker: {
          enabled: true,
          radius: 4,
          fillColor: "#FACC15",
        },
      },
    ],
  };

  return (
    <>
      <HighchartsReact
        highcharts={Highcharts}
        options={options}
        containerProps={{
          style: { height: "99%", width: "100%" },
        }}
      />
    </>
  );
}

export default PeakPowerGraph;
// // Show all available hourly data (no 9 AM - 6 PM restriction)

// import React, { useState, useEffect, useRef } from "react";
// import Highcharts from "highcharts";
// import HighchartsReact from "highcharts-react-official";

// Highcharts.setOptions({
//   chart: {
//     style: {
//       fontFamily: "Inter, sans-serif",
//       fontWeight: "bold",
//     },
//   },
//   time: {
//     useUTC: false,
//     timezoneOffset: new Date().getTimezoneOffset(),
//   },
// });

// const PeakPowerGraph = ({ data, error, shotData }) => {
//   const chartRef = useRef(null);
//   const [chartOptions, setChartOptions] = useState(null);
//   const [screenWidth, setScreenWidth] = useState(window.innerWidth);

//   useEffect(() => {
//     const handleResize = () => setScreenWidth(window.innerWidth);
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   useEffect(() => {
//     const isMobile = screenWidth <= 768;
//     const chartHeight = 359;
//     const fontSize = isMobile ? "8px" : "10px";
//     const barWidth = isMobile ? 8 : 12;

//     if (!data || !Array.isArray(data) || data.length === 0) {
//       setChartOptions(null);
//       return;
//     }

//     const powerValues = data.map(([, power]) => power);
//     const shotValues = shotData
//       ? shotData.map((entry) => entry.shot_count)
//       : [];

//     const maxPower = powerValues.length > 0 ? Math.max(...powerValues) : 0;
//     const maxShots = shotValues.length > 0 ? Math.max(...shotValues) : 0;

//     const powerYAxisMax = Math.ceil((maxPower + maxPower * 0.1) / 10) * 10;
//     const shotYAxisMax = Math.ceil((maxShots + maxShots * 0.1) / 50) * 50;

//     // Extract unique hours from power data
//     const uniqueHours = [
//       ...new Set(data.map(([, , timeStr]) => new Date(timeStr).getHours())),
//     ].sort((a, b) => a - b);

//     const hourLabels = uniqueHours.map((hour) => {
//       const hourStr = hour.toString().padStart(2, "0");
//       return `${hourStr}:00 - ${((hour + 1) % 24).toString().padStart(2, "0")}:00`;
//     });

//     // Format Power Data
//     const formattedPowerData = data.map(([timestamp, power, timeStr]) => {
//       const date = new Date(timeStr);
//       const hourStart = Date.UTC(
//         date.getFullYear(),
//         date.getMonth(),
//         date.getDate(),
//         date.getHours(),
//         0,
//         0,
//       );
//       const hourMiddle = hourStart + 30 * 60 * 1000; // center of the hour

//       return {
//         x: hourMiddle,
//         y: power,
//         custom: { timeStr, originalPower: power },
//       };
//     });

//     // Format Shot Data
//     const formattedShotData = shotData
//       ? shotData
//           .map((entry) => {
//             const [startHourStr] = entry.hour_range.split(" - ");
//             const startHour = parseInt(startHourStr.split(":")[0]);

//             const date = new Date(entry.date);
//             const hourStart = Date.UTC(
//               date.getFullYear(),
//               date.getMonth(),
//               date.getDate(),
//               startHour,
//               0,
//               0,
//             );
//             const hourMiddle = hourStart + 30 * 60 * 1000;

//             return {
//               x: hourMiddle,
//               y: entry.shot_count,
//               custom: {
//                 timeStr: entry.hour_range,
//                 shotCount: entry.shot_count,
//               },
//             };
//           })
//           .filter(Boolean)
//       : [];

//     // Dynamic min/max for xAxis based on actual data hours
//     const firstHour = Math.min(...uniqueHours);
//     const lastHour = Math.max(...uniqueHours);

//     const minX = Date.UTC(
//       new Date(data[0][2]).getFullYear(),
//       new Date(data[0][2]).getMonth(),
//       new Date(data[0][2]).getDate(),
//       firstHour,
//       0,
//       0,
//     );

//     const maxX = Date.UTC(
//       new Date(data[0][2]).getFullYear(),
//       new Date(data[0][2]).getMonth(),
//       new Date(data[0][2]).getDate(),
//       lastHour + 1,
//       0,
//       0,
//     );

//     const options = {
//       chart: {
//         type: "column",
//         backgroundColor: "transparent",
//         spacing: [10, 20, 30, 20],
//         height: chartHeight,
//         scrollablePlotArea: {
//           minWidth: Math.max(800, uniqueHours.length * (barWidth + 60) * 1.8),
//           scrollPositionX: 1,
//         },
//         marginLeft: 80,
//         marginBottom: 70,
//         marginRight: 60,
//         marginTop: 40,
//         animation: false,
//       },
//       title: { text: "" },
//       xAxis: {
//         type: "datetime",
//         min: minX,
//         max: maxX,
//         labels: {
//           style: {
//             color: "#fff",
//             fontSize: "12px",
//             fontWeight: "bold",
//             textShadow: "0 0 2px #00f0ff",
//           },
//           formatter: function () {
//             const hour = new Date(this.value).getUTCHours();
//             const index = uniqueHours.indexOf(hour);
//             return index !== -1 ? hourLabels[index] : "";
//           },
//           y: 27,
//           distance: 20,
//         },
//         lineColor: "#ccc",
//         tickColor: "#ccc",
//         tickInterval: 3600 * 1000,
//         gridLineColor: "rgba(255,255,255,0.15)",
//         gridLineWidth: 1,
//         tickLength: 5,
//         tickPositioner: function () {
//           return uniqueHours.map((hour) => {
//             const date = new Date(data[0][2]);
//             return (
//               Date.UTC(
//                 date.getFullYear(),
//                 date.getMonth(),
//                 date.getDate(),
//                 hour,
//                 0,
//                 0,
//               ) +
//               30 * 60 * 1000
//             );
//           });
//         },
//       },
//       yAxis: [
//         {
//           title: {
//             text: "Production Count",
//             style: {
//               color: "#fff",
//               fontSize: "12px",
//               fontWeight: "bold",
//               textShadow: "0 0 2px #00f0ff",
//             },
//           },
//           labels: {
//             align: "right",
//             x: -30,
//             y: 4,
//             style: {
//               color: "#fff",
//               fontSize: "12px",
//               fontWeight: "bold",
//               textShadow: "0 0 2px #00f0ff",
//             },
//             formatter: function () {
//               return this.value.toFixed(0);
//             },
//           },
//           min: 0,
//           max: shotYAxisMax,
//           tickInterval: 50,
//           gridLineColor: "rgba(255,255,255,0.15)",
//           gridLineWidth: 1,
//           tickLength: 5,
//           tickColor: "rgba(255,255,255,0.3)",
//           lineColor: "rgba(255,255,255,0.3)",
//         },
//         {
//           title: {
//             text: "Max Power (kW)",
//             style: {
//               color: "#fff",
//               fontSize: "12px",
//               fontWeight: "bold",
//               textShadow: "0 0 2px #00f0ff",
//             },
//           },
//           labels: {
//             align: "left",
//             x: 25,
//             y: 4,
//             style: {
//               color: "#fff",
//               fontSize: "12px",
//               fontWeight: "bold",
//               textShadow: "0 0 2px #00f0ff",
//             },
//             formatter: function () {
//               return Math.round(this.value);
//             },
//           },
//           min: 0,
//           max: powerYAxisMax,
//           tickInterval: 10,
//           gridLineWidth: 0,
//           tickLength: 5,
//           tickColor: "rgba(255,255,255,0.3)",
//           lineColor: "rgba(255,255,255,0.3)",
//           opposite: true,
//         },
//       ],
//       tooltip: { enabled: false },
//       series: [
//         {
//           type: "column",
//           name: "Production Count",
//           data: formattedShotData,
//           yAxis: 0,
//           color: {
//             linearGradient: { x1: 0, y1: 1, x2: 0, y2: 0 },
//             stops: [
//               [0, "rgba(255, 107, 107, 0.3)"],
//               [1, "rgba(255, 107, 107, 1)"],
//             ],
//           },
//           dataLabels: {
//             enabled: true,
//             format: "{point.custom.shotCount}",
//             style: {
//               color: "#fff",
//               fontSize: "10px",
//               fontWeight: "bold",
//               textOutline: "1px contrast",
//             },
//             verticalAlign: "top",
//             y: -10,
//           },
//           pointPlacement: -0.1,
//         },
//         {
//           type: "column",
//           name: "Max Power",
//           data: formattedPowerData,
//           yAxis: 1,
//           color: {
//             linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
//             stops: [
//               [0, "#006400"],
//               [1, "#A8E6CF"],
//             ],
//           },
//           dataLabels: {
//             enabled: true,
//             format: "{point.custom.originalPower:.1f} kW",
//             style: {
//               color: "#fff",
//               fontSize: "9px",
//               fontWeight: "bold",
//               textOutline: "1px contrast",
//             },
//             verticalAlign: "top",
//             y: -10,
//           },
//           pointPlacement: 0.1,
//         },
//       ],
//       plotOptions: {
//         series: {
//           animation: false,
//         },
//         column: {
//           borderRadiusTopLeft: 6,
//           borderRadiusTopRight: 6,
//           borderWidth: 0,
//           pointWidth: barWidth + 24,
//           pointPadding: 0.05,
//           groupPadding: 0.4,
//           grouping: true,
//         },
//       },
//       credits: { enabled: false },
//       legend: {
//         enabled: true,
//         align: "center",
//         verticalAlign: "top",
//         itemStyle: {
//           color: "#fff",
//           fontSize: fontSize,
//         },
//       },
//       scrollbar: {
//         enabled: true,
//         height: 12,
//         margin: 0,
//         barBackgroundColor: "rgba(255,255,255,0.2)",
//         buttonBackgroundColor: "rgba(255,255,255,0.3)",
//       },
//       responsive: {
//         rules: [
//           {
//             condition: { maxWidth: 500 },
//             chartOptions: {
//               chart: { height: 220 },
//               yAxis: [{ labels: { x: -15 } }, { labels: { x: 10 } }],
//               xAxis: { labels: { rotation: -45, y: 30, distance: 15 } },
//             },
//           },
//         ],
//       },
//     };

//     setChartOptions(options);
//   }, [data, screenWidth, shotData]);

//   return (
//     <div className="bg-[#000000] rounded-lg p-4 md:p-6 shadow-2xl border border-[#FFFFFF] w-[540px] sm:w-[690px] h-auto sm:h-[452px] relative">
//       <div className="flex items-center justify-center mb-4 md:mb-6">
//         <h1 className="text-white text-[16px] sm:text-[20px] font-semibold">
//           Power Peak vs Production Count (Hourly)
//         </h1>
//       </div>

//       <div className="relative w-full px-2 md:px-4" style={{ height: "357px" }}>
//         {error ? (
//           <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-white sm:text-base">
//             {error}
//           </div>
//         ) : !data || data.length === 0 ? (
//           <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-white sm:text-base">
//             No data available for the selected date
//           </div>
//         ) : chartOptions ? (
//           <HighchartsReact
//             highcharts={Highcharts}
//             options={chartOptions}
//             ref={chartRef}
//           />
//         ) : null}
//       </div>
//     </div>
//   );
// };

// export default PeakPowerGraph;
// eizentech code
// // show data from 9:00 am to 6:00 pm

// import React, { useState, useEffect, useRef } from "react";
// import Highcharts from "highcharts";
// import HighchartsReact from "highcharts-react-official";

// Highcharts.setOptions({
//   chart: {
//     style: {
//       fontFamily: "Inter, sans-serif",
//       fontWeight: "bold",
//     },
//   },
//   time: {
//     useUTC: false,
//     timezoneOffset: new Date().getTimezoneOffset(),
//   },
// });

// const PeakPowerGraph = ({ data, error, shotData }) => {
//   const chartRef = useRef(null);
//   const [chartOptions, setChartOptions] = useState(null);
//   const [screenWidth, setScreenWidth] = useState(window.innerWidth);

//   useEffect(() => {
//     const handleResize = () => setScreenWidth(window.innerWidth);
//     window.addEventListener("resize", handleResize);
//     return () => window.removeEventListener("resize", handleResize);
//   }, []);

//   useEffect(() => {
//     const isMobile = screenWidth <= 768;
//     const chartHeight = 359;
//     const fontSize = isMobile ? "8px" : "10px";
//     const barWidth = isMobile ? 8 : 12;

//     if (data && Array.isArray(data) && data.length > 0) {
//       const powerValues = data.map(([, power]) => power);
//       const shotValues = shotData
//         ? shotData.map((entry) => entry.shot_count)
//         : [];

//       const maxPower = powerValues.length > 0 ? Math.max(...powerValues) : 0;
//       const maxShots = shotValues.length > 0 ? Math.max(...shotValues) : 0;

//       const powerYAxisMax = Math.ceil((maxPower + maxPower * 0.1) / 10) * 10;
//       const shotYAxisMax = Math.ceil((maxShots + maxShots * 0.1) / 50) * 50;

//       // Filter hours to only include 9:00 AM to 6:00 PM
//       const validHours = Array.from({ length: 9 }, (_, i) => 9 + i); // [9, 10, ..., 17]
//       const hourLabels = validHours.map((hour) => {
//         const hourStr = hour.toString().padStart(2, "0");
//         return `${hourStr}:00 - ${((hour + 1) % 24)
//           .toString()
//           .padStart(2, "0")}:00`;
//       });

//       // Filter power data
//       const filteredPowerData = data.filter(([, , timeStr]) => {
//         const hour = new Date(timeStr).getHours();
//         return validHours.includes(hour);
//       });

//       const formattedPowerData = filteredPowerData.map(
//         ([timestamp, power, timeStr]) => {
//           const date = new Date(timeStr);
//           const hourStart = Date.UTC(
//             date.getFullYear(),
//             date.getMonth(),
//             date.getDate(),
//             date.getHours(),
//             0,
//             0
//           );
//           const hourMiddle = hourStart + 30 * 60 * 1000;
//           return {
//             x: hourMiddle,
//             y: power,
//             custom: { timeStr, originalPower: power },
//           };
//         }
//       );

//       // Filter shot data
//       const formattedShotData = shotData
//         ? shotData
//             .map((entry) => {
//               const [startHour] = entry.hour_range
//                 .split(" - ")
//                 .map((t) => parseInt(t.split(":")[0]));
//               if (!validHours.includes(startHour)) return null;
//               const hourStart = Date.UTC(
//                 new Date(entry.date).getFullYear(),
//                 new Date(entry.date).getMonth(),
//                 new Date(entry.date).getDate(),
//                 startHour,
//                 0,
//                 0
//               );
//               const hourMiddle = hourStart + 30 * 60 * 1000;
//               return {
//                 x: hourMiddle,
//                 y: entry.shot_count,
//                 custom: {
//                   timeStr: entry.hour_range,
//                   shotCount: entry.shot_count,
//                 },
//               };
//             })
//             .filter((entry) => entry !== null)
//         : [];

//       const minX = Date.UTC(
//         new Date(data[0][2]).getFullYear(),
//         new Date(data[0][2]).getMonth(),
//         new Date(data[0][2]).getDate(),
//         9,
//         0,
//         0
//       );
//       const maxX = Date.UTC(
//         new Date(data[0][2]).getFullYear(),
//         new Date(data[0][2]).getMonth(),
//         new Date(data[0][2]).getDate(),
//         18,
//         0,
//         0
//       );

//       const options = {
//         chart: {
//           type: "column",
//           backgroundColor: "transparent",
//           spacing: [10, 20, 30, 20],
//           height: chartHeight,
//           scrollablePlotArea: {
//             minWidth: Math.max(1800, validHours.length * (barWidth + 50) * 2),
//             scrollPositionX: 1,
//           },
//           marginLeft: 80,
//           marginBottom: 60,
//           marginRight: 60,
//           marginTop: 40,
//           animation: false,
//         },
//         title: { text: "" },
//         xAxis: {
//           type: "datetime",
//           min: minX,
//           max: maxX,
//           labels: {
//             style: {
//               color: "#fff",
//               fontSize: "12px",
//               fontWeight: "bold",
//               textShadow: "0 0 2px #00f0ff",
//             },
//             formatter: function () {
//               const hour = new Date(this.value).getUTCHours();
//               return hourLabels[validHours.indexOf(hour)] || "";
//             },
//             y: 27,
//             distance: 20,
//           },
//           lineColor: "#ccc",
//           tickColor: "#ccc",
//           tickInterval: 3600 * 1000,
//           gridLineColor: "rgba(255,255,255,0.15)",
//           gridLineWidth: 1,
//           tickLength: 5,
//           tickPositioner: function () {
//             return validHours.map((hour) => {
//               const date = new Date(data[0][2]);
//               return (
//                 Date.UTC(
//                   date.getFullYear(),
//                   date.getMonth(),
//                   date.getDate(),
//                   hour,
//                   0,
//                   0
//                 ) +
//                 30 * 60 * 1000
//               );
//             });
//           },
//         },
//         yAxis: [
//           {
//             title: {
//               text: "Production Count",
//               style: {
//                 color: "#fff",
//                 fontSize: "12px",
//                 fontWeight: "bold",
//                 textShadow: "0 0 2px #00f0ff",
//               },
//             },
//             labels: {
//               align: "right",
//               x: -30,
//               y: 4,
//               style: {
//                 color: "#fff",
//                 fontSize: "12px",
//                 fontWeight: "bold",
//                 textShadow: "0 0 2px #00f0ff",
//               },
//               formatter: function () {
//                 return this.value.toFixed(0);
//               },
//             },
//             min: 0,
//             max: shotYAxisMax,
//             tickInterval: 50,
//             gridLineColor: "rgba(255,255,255,0.15)",
//             gridLineWidth: 1,
//             tickLength: 5,
//             tickColor: "rgba(255,255,255,0.3)",
//             lineColor: "rgba(255,255,255,0.3)",
//           },
//           {
//             title: {
//               text: "Max Power (kW)",
//               style: {
//                 color: "#fff",
//                 fontSize: "12px",
//                 fontWeight: "bold",
//                 textShadow: "0 0 2px #00f0ff",
//               },
//             },
//             labels: {
//               align: "left",
//               x: 25,
//               y: 4,
//               style: {
//                 color: "#fff",
//                 fontSize: "12px",
//                 fontWeight: "bold",
//                 textShadow: "0 0 2px #00f0ff",
//               },
//               formatter: function () {
//                 return Math.round(this.value);
//               },
//             },
//             min: 0,
//             max: powerYAxisMax,
//             tickInterval: 10,
//             gridLineWidth: 0,
//             tickLength: 5,
//             tickColor: "rgba(255,255,255,0.3)",
//             lineColor: "rgba(255,255,255,0.3)",
//             opposite: true,
//           },
//         ],
//         tooltip: { enabled: false },
//         series: [
//           {
//             type: "column",
//             name: "Production Count",
//             data: formattedShotData,
//             yAxis: 0,
//             color: {
//               linearGradient: { x1: 0, y1: 1, x2: 0, y2: 0 },
//               stops: [
//                 [0, "rgba(255, 107, 107, 0.3)"],
//                 [1, "rgba(255, 107, 107, 1)"],
//               ],
//             },
//             dataLabels: {
//               enabled: true,
//               format: "{point.custom.shotCount}",
//               style: {
//                 color: "#fff",
//                 fontSize: "10px",
//                 fontWeight: "bold",
//                 textOutline: "1px contrast",
//               },
//               verticalAlign: "top",
//               y: -10,
//             },
//             pointPlacement: -0.1,
//           },
//           {
//             type: "column",
//             name: "Max Power",
//             data: formattedPowerData,
//             yAxis: 1,
//             color: {
//               linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
//               stops: [
//                 [0, "#006400"],
//                 [1, "#A8E6CF"],
//               ],
//             },
//             dataLabels: {
//               enabled: true,
//               format: "{point.custom.originalPower:.1f} kW",
//               style: {
//                 color: "#fff",
//                 fontSize: "9px",
//                 fontWeight: "bold",
//                 textOutline: "1px contrast",
//               },
//               verticalAlign: "top",
//               y: -10,
//             },
//             pointPlacement: 0.1,
//           },
//         ],
//         plotOptions: {
//           series: {
//             animation: false,
//           },
//           column: {
//             borderRadiusTopLeft: 6,
//             borderRadiusTopRight: 6,
//             borderWidth: 0,
//             pointWidth: barWidth + 24,
//             pointPadding: 0.05,
//             groupPadding: 0.4,
//             grouping: true,
//           },
//         },
//         credits: { enabled: false },
//         legend: {
//           enabled: true,
//           align: "center",
//           verticalAlign: "top",
//           itemStyle: {
//             color: "#fff",
//             fontSize: fontSize,
//           },
//         },
//         scrollbar: {
//           enabled: true,
//           height: 12,
//           margin: 0,
//           barBackgroundColor: "rgba(255,255,255,0.2)",
//           buttonBackgroundColor: "rgba(255,255,255,0.3)",
//         },
//         responsive: {
//           rules: [
//             {
//               condition: {
//                 maxWidth: 500,
//               },
//               chartOptions: {
//                 chart: { height: 220 },
//                 yAxis: [{ labels: { x: -15 } }, { labels: { x: 10 } }],
//                 xAxis: { labels: { rotation: -45, y: 30, distance: 15 } },
//               },
//             },
//           ],
//         },
//       };

//       setChartOptions(options);
//     } else {
//       setChartOptions(null);
//     }
//   }, [data, screenWidth, shotData]);

//   return (
//     <div className="bg-[#000000] rounded-lg p-4 md:p-6 shadow-2xl border border-[#FFFFFF] w-[540px] sm:w-[690px]  h-auto sm:h-[452px] relative">
//       <div className="flex items-center justify-center mb-4 md:mb-6">
//         <h1 className="text-white text-[16px] sm:text-[20px] font-semibold">
//           Power Peak vs Production Count (Hourly, 9:00 AM - 6:00 PM)
//         </h1>
//       </div>

//       <div className="relative w-full px-2 md:px-4" style={{ height: "357px" }}>
//         {error ? (
//           <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-white sm:text-base">
//             {error}
//           </div>
//         ) : !data || data.length === 0 ? (
//           <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-white sm:text-base">
//             No data available for the selected date between 9:00 AM and 6:00 PM
//           </div>
//         ) : chartOptions ? (
//           <HighchartsReact
//             highcharts={Highcharts}
//             options={chartOptions}
//             ref={chartRef}
//           />
//         ) : null}
//       </div>
//     </div>
//   );
// };

// export default PeakPowerGraph;
