import React, { useEffect, useState } from "react";
import Highcharts from "highcharts/highstock";
import HighchartsReact from "highcharts-react-official";
import { getSensorData } from "../../api/Service";
import { useSensorSocket } from "../../socket/useSensorSocket";

function CurrentGraph({ tableName, selectedDate }) {

  const { graphData, minThreshold, maxThreshold } = useSensorSocket(
    tableName,
    selectedDate,
  );

 

  const data = graphData;

  if (!graphData.length) {
    return (
      <div className="w-full h-full flex items-center justify-center text-white/70">
        No Data Available
      </div>
    );
  }

  const options = {
    chart: {
      backgroundColor: "transparent",
      spacing: [0, 0, 0, 0],
      margin: [15, 15, 30, 80],
      style: {
        overflow: "visible",
      },
    },
    time: {
      useUTC: false,
    },

    credits: {
      enabled: false,
    },

    rangeSelector: {
      enabled: false,
    },

    navigator: {
      enabled: true,
      outlineColor: "#4B5563",
      maskFill: "rgba(59,130,246,0.2)",
    },

    scrollbar: {
      enabled: true,
    },

    title: {
      text: "",
    },

    xAxis: {
      lineColor: "#94A3B8",
      crosshair: false,
      labels: {
        style: {
          color: "#E5E7EB",
        },
      },
    },

    yAxis: [
      {
        opposite: false,
        showLastLabel: true,
        title: {
          text: "Current (A)",
          style: {
            color: "#E5E7EB",
          },
        },

        gridLineColor: "rgba(255,255,255,0.25)",

        labels: {
          style: {
            color: "#E5E7EB",
          },
        },

        plotLines: [
          ...(minThreshold > 0
            ? [
                {
                  value: minThreshold,
                  color: "#FACC15",
                  dashStyle: "Dash",
                  width: 2,
                  zIndex: 5,
                  label: {
                    text: `Min (${minThreshold}A)`,
                    align: "left",
                    x: 0,
                    y: 0,
                    crop: false,
                    overflow: "allow",
                    style: {
                      color: "#FACC15",
                      fontWeight: "bold",
                      fontSize: "11px",
                    },
                  },
                },
              ]
            : []),

          ...(maxThreshold > 0
            ? [
                {
                  value: maxThreshold,
                  color: "#EF4444",
                  dashStyle: "Dash",
                  width: 2,
                  zIndex: 5,
                  label: {
                    text: `Max (${maxThreshold}A)`,
                    align: "right",
                    x: 0,
                    y: 0,
                    crop: false,
                    overflow: "allow",
                    style: {
                      color: "#EF4444",
                      fontWeight: "bold",
                      fontSize: "11px",
                    },
                  },
                },
              ]
            : []),
        ],
      },
    ],
    scrollbar: { enabled: true },
    tooltip: {
      tooltip: {
        outside: true,
        shared: false,
        useHTML: true,
        zIndex: 9999,

        backgroundColor: "#111827",
        borderColor: "#374151",

        style: {
          color: "#fff",
        },

        formatter() {
          return `
      <div style="padding:4px">
        <div style="margin-bottom:6px;font-weight:bold">
          ${this.point.timestamp || ""}
        </div>

        <div style="color:#22ff55">
          Current:
          <b>${Number(this.y).toFixed(2)} A</b>
        </div>
      </div>
    `;
        },
      },
      shared: false,
      useHTML: true,
      backgroundColor: "#111827",
      borderColor: "#374151",
      style: {
        color: "#fff",
      },

      formatter() {
        return `
      <div style="padding:4px">
        <div style="margin-bottom:6px;font-weight:bold">
          ${this.point.custom?.timestamp || this.point.timestamp || ""}
        </div>

        <div style="color:#22ff55">
          Current:
          <b>${Number(this.y).toFixed(2)} A</b>
        </div>
      </div>
    `;
      },
    },

    legend: {
      enabled: false,
    },
    navigator: {
      enabled: true,
      height: 25,
      margin: 0,
    },

    series: [
      {
        name: "Current",
        type: "line",
        data: graphData,
        color: "#22ff55",
        lineWidth: 2,

        marker: {
          enabled: false,

          states: {
            hover: {
              enabled: true,
              radius: 5,
            },
          },
        },

        stickyTracking: true,
      },
    ],
  };
  if (!graphData) {
    return (
      <div className="w-full h-full flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  return (
    <>
      <HighchartsReact
        highcharts={Highcharts}
        constructorType={"stockChart"}
        options={options}
        containerProps={{
          style: { height: "99%", width: "100%" },
        }}
      />
    </>
  );
}

export default CurrentGraph;

// import React, { useEffect, useState } from "react";
// import Highcharts from "highcharts/highstock";
// import HighchartsReact from "highcharts-react-official";
// import { getSensorData } from "../../api/Service";

// function CurrentGraph({ tableName, selectedDate }) {
//   const [graphData, setGraphData] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [minThreshold, setMinThreshold] = useState(null);
//   const [maxThreshold, setMaxThreshold] = useState(null);

//   const fetchGraphData = async () => {
//     try {
//       if (!tableName || !selectedDate) return;

//       const response = await getSensorData(tableName, selectedDate);

//       setMinThreshold(response?.min_threshold);
//       setMaxThreshold(response?.max_threshold);

//       if (response?.success && response?.data?.length) {
//         const formattedData = response.data.map((item) => ({
//           x: new Date(item.timestamp).getTime(),
//           y: Number(item.current || 0),
//           timestamp: item.timestamp,
//         }));

//         setGraphData(formattedData);
//       } else {
//         setGraphData([]);
//       }
//     } catch (error) {
//       console.error("Graph fetch error:", error);
//       setGraphData([]);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchGraphData();
//   }, [tableName, selectedDate]);

//   const data = graphData;

//   if (loading) {
//     return (
//       <div className="w-full h-full flex items-center justify-center text-white">
//         Loading...
//       </div>
//     );
//   }

//   if (!graphData.length) {
//     return (
//       <div className="w-full h-full flex items-center justify-center text-white/70">
//         No Data Available
//       </div>
//     );
//   }

//   const options = {
//     chart: {
//       backgroundColor: "transparent",
//       spacing: [0, 0, 0, 0],
//       margin: [15, 15, 30, 80],
//       style: {
//         overflow: "visible",
//       },
//     },
//     time: {
//       useUTC: false,
//     },

//     credits: {
//       enabled: false,
//     },

//     rangeSelector: {
//       enabled: false,
//     },

//     navigator: {
//       enabled: true,
//       outlineColor: "#4B5563",
//       maskFill: "rgba(59,130,246,0.2)",
//     },

//     scrollbar: {
//       enabled: true,
//     },

//     title: {
//       text: "",
//     },

//     xAxis: {
//       lineColor: "#94A3B8",
//       crosshair: false,
//       labels: {
//         style: {
//           color: "#E5E7EB",
//         },
//       },
//     },

//     yAxis: [
//       {
//         opposite: false,
//         showLastLabel: true,
//         title: {
//           text: "Current (A)",
//           style: {
//             color: "#E5E7EB",
//           },
//         },

//         gridLineColor: "rgba(255,255,255,0.25)",

//         labels: {
//           style: {
//             color: "#E5E7EB",
//           },
//         },

//         plotLines: [
//           ...(minThreshold > 0
//             ? [
//                 {
//                   value: minThreshold,
//                   color: "#FACC15",
//                   dashStyle: "Dash",
//                   width: 2,
//                   zIndex: 5,
//                   label: {
//                     text: `Min (${minThreshold}A)`,
//                     align: "left",
//                     x: 0,
//                     y: 0,
//                     crop: false,
//                     overflow: "allow",
//                     style: {
//                       color: "#FACC15",
//                       fontWeight: "bold",
//                       fontSize: "11px",
//                     },
//                   },
//                 },
//               ]
//             : []),

//           ...(maxThreshold > 0
//             ? [
//                 {
//                   value: maxThreshold,
//                   color: "#EF4444",
//                   dashStyle: "Dash",
//                   width: 2,
//                   zIndex: 5,
//                   label: {
//                     text: `Max (${maxThreshold}A)`,
//                     align: "right",
//                     x: 0,
//                     y: 0,
//                     crop: false,
//                     overflow: "allow",
//                     style: {
//                       color: "#EF4444",
//                       fontWeight: "bold",
//                       fontSize: "11px",
//                     },
//                   },
//                 },
//               ]
//             : []),
//         ],
//       },
//     ],
//     scrollbar: { enabled: true },
//     tooltip: {
//       tooltip: {
//         outside: true,
//         shared: false,
//         useHTML: true,
//         zIndex: 9999,

//         backgroundColor: "#111827",
//         borderColor: "#374151",

//         style: {
//           color: "#fff",
//         },

//         formatter() {
//           return `
//       <div style="padding:4px">
//         <div style="margin-bottom:6px;font-weight:bold">
//           ${this.point.timestamp || ""}
//         </div>

//         <div style="color:#22ff55">
//           Current:
//           <b>${Number(this.y).toFixed(2)} A</b>
//         </div>
//       </div>
//     `;
//         },
//       },
//       shared: false,
//       useHTML: true,
//       backgroundColor: "#111827",
//       borderColor: "#374151",
//       style: {
//         color: "#fff",
//       },

//       formatter() {
//         return `
//       <div style="padding:4px">
//         <div style="margin-bottom:6px;font-weight:bold">
//           ${this.point.custom?.timestamp || this.point.timestamp || ""}
//         </div>

//         <div style="color:#22ff55">
//           Current:
//           <b>${Number(this.y).toFixed(2)} A</b>
//         </div>
//       </div>
//     `;
//       },
//     },

//     legend: {
//       enabled: false,
//     },
//     navigator: {
//       enabled: true,
//       height: 25,
//       margin: 0,
//     },

//     series: [
//       {
//         name: "Current",
//         type: "line",
//         data: graphData,
//         color: "#22ff55",
//         lineWidth: 2,

//         marker: {
//           enabled: false,

//           states: {
//             hover: {
//               enabled: true,
//               radius: 5,
//             },
//           },
//         },

//         stickyTracking: true,
//       },
//     ],
//   };

//   return (
//     <>
//       <HighchartsReact
//         highcharts={Highcharts}
//         constructorType={"stockChart"}
//         options={options}
//         containerProps={{
//           style: { height: "99%", width: "100%" },
//         }}
//       />
//     </>
//   );
// }

// export default CurrentGraph;

// // show data from 9:00 am to 6:00 pm
// import React, { useState, useEffect, useRef } from "react";
// import Highcharts from "highcharts";
// import HighchartsReact from "highcharts-react-official";
// import { ArrowUpRight } from "lucide-react";

// Highcharts.setOptions({
//   chart: {
//     style: {
//       fontFamily: "Inter, sans-serif",
//       fontWeight: "bold",
//     },
//   },
//   time: {
//     useUTC: false,
//   },
// });

// const HVACCurrentDashboard = ({
//   data,
//   fullData,
//   error,
//   idleThreshold = 30,
//   openModalWithFullData,
// }) => {
//   const chartRef = useRef(null);
//   const [chartOptions, setChartOptions] = useState(null);

//   useEffect(() => {
//     if (data && Array.isArray(data) && data.length > 0) {
//       const powerValues = data.map((point) => point.y);
//       const minPower = Math.min(0, ...powerValues);
//       const maxPower = Math.max(...powerValues);

//       let tickInterval = 20;
//       if (maxPower > 100) tickInterval = 30;
//       if (maxPower > 200) tickInterval = 50;

//       const padding = (maxPower - minPower || 1) * 0.1;
//       const minY = Math.max(
//         0,
//         Math.floor((minPower - padding) / tickInterval) * tickInterval,
//       );
//       const maxY =
//         Math.ceil((maxPower + padding) / tickInterval) * tickInterval;

//       const options = {
//         chart: {
//           type: "spline",
//           zoomType: "x",
//           scrollablePlotArea: {
//             minWidth: Math.max(1000, data.length * 3),
//             scrollPositionX: 1,
//           },
//           backgroundColor: "transparent",
//           height: "357px",
//           spacingBottom: 30,
//           spacingTop: 20,
//           spacingRight: 20,
//           spacingLeft: 10,
//           marginRight: 30,
//           marginBottom: 60,
//         },
//         title: {
//           text: `Idle Threshold: ${idleThreshold}A`,
//           floating: true,
//           align: "right",
//           verticalAlign: "top",
//           x: -10,
//           y: 30,
//           style: {
//             color: "#ff0000",
//             fontWeight: "bold",
//             fontSize: "12px",
//           },
//         },
//         xAxis: {
//           type: "datetime",
//           min: data[0]?.x,
//           max: data[data.length - 1]?.x,
//           labels: {
//             format: "{value:%H:%M}",
//             style: {
//               color: "#ffffff",
//               fontSize: "12px",
//               fontWeight: "bold",
//               textShadow: "0 0 2px #00f0ff",
//             },
//             y: 30,
//           },
//           gridLineColor: "rgba(255,255,255,0.1)",
//           gridLineWidth: 1,
//           tickLength: 5,
//           tickColor: "rgba(255,255,255,0.3)",
//           tickWidth: 1,
//           lineColor: "rgba(255,255,255,0.3)",
//         },
//         yAxis: {
//           title: { text: "" },
//           labels: {
//             style: {
//               color: "#ffffff",
//               fontSize: "11px",
//               fontWeight: "bold",
//               textShadow: "0 0 2px #00f0ff",
//             },
//             formatter: function () {
//               return this.value % 1 === 0 ? this.value : this.value.toFixed(1);
//             },
//             x: -5,
//           },
//           gridLineColor: "rgba(255,255,255,0.15)",
//           min: minY,
//           max: maxY,
//           tickInterval: tickInterval,
//           showLastLabel: true,
//           startOnTick: true,
//           endOnTick: true,
//           plotLines: [
//             {
//               value: idleThreshold,
//               color: "#ff0000",
//               width: 2,
//               dashStyle: "Dash",
//               zIndex: 5,
//               label: {
//                 align: "right",
//                 style: {
//                   color: "#ff0000",
//                   fontWeight: "bold",
//                 },
//               },
//             },
//           ],
//         },
//         legend: { enabled: false },
//         tooltip: {
//           formatter: function () {
//             return `<b>${Highcharts.dateFormat(
//               "%Y-%m-%d %H:%M:%S",
//               this.x,
//             )}</b><br/>Current: <b>${this.y.toFixed(2)} A</b>`;
//           },
//           style: {
//             fontSize: "13px",
//             color: "#000000",
//             fontWeight: "bold",
//           },
//           backgroundColor: "#ffffff",
//           borderColor: "#00f0ff",
//           borderRadius: 6,
//           borderWidth: 1,
//           shadow: true,
//           useHTML: true,
//         },
//         plotOptions: {
//           areaspline: {
//             fillColor: {
//               linearGradient: { x1: 0, y1: 1, x2: 0, y2: 0 },
//               stops: [
//                 [0, "rgba(0, 102, 204, 0.5)"], // Deep electric blue (low current, stable)
//                 [0.5, "rgba(255, 215, 0, 0.6)"], // Golden yellow (optimal load)
//                 [1, "rgba(220, 20, 60, 0.85)"], // Crimson red (overload warning)
//               ],
//             },
//             lineColor: "#00ffff",
//             lineWidth: 2.5,
//             marker: {
//               enabled: true,
//               radius: 4,
//               fillColor: "#00ffff",
//               lineColor: "#ffffff",
//               lineWidth: 1.5,
//               states: {
//                 hover: {
//                   radius: 5.5,
//                 },
//               },
//             },
//             states: {
//               hover: {
//                 lineWidth: 3,
//               },
//             },
//             threshold: null,
//           },
//           series: {
//             animation: true,
//             turboThreshold: 0,
//             point: {
//               events: {
//                 mouseOver: function () {
//                   this.series.chart.tooltip.refresh(this);
//                 },
//               },
//             },
//           },
//         },
//         series: [
//           {
//             name: "Current (A)",
//             type: "areaspline",
//             data: data,
//             color: "#00ffff",
//             lineWidth: 2.5,
//           },
//         ],
//         credits: { enabled: false },
//         navigator: {
//           enabled: true,
//           height: 15,
//           margin: 10,
//           maskFill: "rgba(255,255,255,0.1)",
//           handles: {
//             backgroundColor: "#00ffff",
//             borderColor: "#ffffff",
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
//                 chart: { height: "220px" },
//                 yAxis: { labels: { x: -10 } },
//               },
//             },
//           ],
//         },
//       };

//       setChartOptions(options);
//     } else {
//       setChartOptions(null);
//     }
//   }, [data, idleThreshold]);

//   const maxCurrentPoint =
//     data && data.length > 0
//       ? data.reduce((max, point) => (point.y > max.y ? point : max), data[0])
//       : null;

//   const maxCurrent = maxCurrentPoint
//     ? {
//         value: maxCurrentPoint.y.toFixed(2),
//         timestamp: new Date(maxCurrentPoint.timestamp).toLocaleTimeString([], {
//           hour: "2-digit",
//           minute: "2-digit",
//         }),
//       }
//     : { value: "N/A", timestamp: "N/A" };

//   return (
//     <div className="bg-[#000000] rounded-lg p-4 md:p-6 shadow-2xl border border-[#FFFFFF] w-[540px] sm:w-[690px] h-auto sm:h-[452px] relative">
//       <div className="flex items-center justify-between mb-4 md:mb-6">
//         <h1 className="text-white text-[16px] sm:text-[20px] font-semibold ml-[130px]">
//           Current Consumption Per Minute
//         </h1>
//         <div className="flex items-center space-x-2">
//           <ArrowUpRight
//             className="w-5 h-5 text-white cursor-pointer hover:text-gray-300"
//             onClick={openModalWithFullData}
//           />
//         </div>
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

// export default HVACCurrentDashboard;
