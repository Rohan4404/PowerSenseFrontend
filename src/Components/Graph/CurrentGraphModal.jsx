// till 04/08/2025

import React, { useEffect, useState } from "react";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";
import { X } from "lucide-react";

Highcharts.setOptions({
  chart: {
    style: {
      fontFamily: "Inter, sans-serif",
      fontWeight: "bold",
    },
  },
  time: {
    useUTC: false,
  },
});

const CurrentGraphModal = ({
  isOpen,
  onClose,
  data,
  idleThreshold = 30,
  isLoading,
  selectedDate,
}) => {
  const [chartOptions, setChartOptions] = useState(null);
  const [localLoading, setLocalLoading] = useState(true);

  useEffect(() => {
    if (!isOpen) {
      setChartOptions(null);
      setLocalLoading(true);
      return;
    }

    if (data && Array.isArray(data)) {
      if (data.length > 0) {
        // Filter data to only include points from the selected date
        const filteredData = data.filter((point) => {
          const pointDate = new Date(point.timestamp);
          const selectedDateObj = new Date(selectedDate);
          return (
            pointDate.getFullYear() === selectedDateObj.getFullYear() &&
            pointDate.getMonth() === selectedDateObj.getMonth() &&
            pointDate.getDate() === selectedDateObj.getDate()
          );
        });

        if (filteredData.length === 0) {
          setChartOptions(null);
          setLocalLoading(false);
          return;
        }

        const powerValues = filteredData.map((point) => point.y);
        const minPower = Math.min(0, ...powerValues);
        const maxPower = Math.max(...powerValues);

        let tickInterval = 20;
        if (maxPower > 100) tickInterval = 30;
        if (maxPower > 200) tickInterval = 50;

        const padding = (maxPower - minPower || 1) * 0.1;
        const minY = Math.max(
          0,
          Math.floor((minPower - padding) / tickInterval) * tickInterval
        );
        const maxY =
          Math.ceil((maxPower + padding) / tickInterval) * tickInterval;

        const options = {
          chart: {
            type: "spline",
            zoomType: "x",
            scrollablePlotArea: {
              minWidth: Math.max(600, filteredData.length * 2), // Reduced minWidth for smaller screens
              scrollPositionX: 1,
            },
            backgroundColor: "transparent",
            height: window.innerWidth < 575 ? "335px" : "505px", // Responsive height
            spacingBottom: window.innerWidth < 640 ? 50 : 30, // Increased bottom spacing for small screens
            spacingTop: 20,
            spacingRight: 10, // Reduced right spacing
            spacingLeft: 10,
            marginRight: 10, // Reduced right margin
            marginBottom: window.innerWidth < 640 ? 80 : 60, // Increased bottom margin for labels
          },
          title: {
            text: `Current Consumption (Full Data) - Idle Threshold: ${idleThreshold}A`,
            floating: true,
            align: "center",
            verticalAlign: "top",
            style: {
              color: "#ffffff",
              fontWeight: "bold",
              fontSize: window.innerWidth < 640 ? "14px" : "16px", // Responsive font size
            },
          },
          xAxis: {
            type: "datetime",
            min: filteredData[0]?.x,
            max: filteredData[filteredData.length - 1]?.x,
            labels: {
              format: "{value:%H:%M}",
              style: {
                color: "#ffffff",
                fontSize: window.innerWidth < 640 ? "10px" : "12px", // Responsive font size
                fontWeight: "bold",
                textShadow: "0 0 2px #00f0ff",
              },
              y: window.innerWidth < 640 ? 40 : 30, // Adjusted y position for labels
              overflow: "none", // Prevent labels from overflowing
              rotation: window.innerWidth < 640 ? -45 : 0, // Rotate labels on small screens
            },
            gridLineColor: "rgba(255,255,255,0.1)",
            gridLineWidth: 1,
            tickLength: 5,
            tickColor: "rgba(255,255,255,0.3)",
            tickWidth: 1,
            lineColor: "rgba(255,255,255,0.3)",
          },
          yAxis: {
            title: { text: "" },
            labels: {
              style: {
                color: "#ffffff",
                fontSize: window.innerWidth < 640 ? "9px" : "11px", // Responsive font size
                fontWeight: "bold",
                textShadow: "0 0 2px #00f0ff",
              },
              formatter: function () {
                return this.value % 1 === 0
                  ? this.value
                  : this.value.toFixed(1);
              },
              x: -5,
            },
            gridLineColor: "rgba(255,255,255,0.15)",
            min: minY,
            max: maxY,
            tickInterval: tickInterval,
            showLastLabel: true,
            startOnTick: true,
            endOnTick: true,
            plotLines: [
              {
                value: idleThreshold,
                color: "#ff0000",
                width: 2,
                dashStyle: "Dash",
                zIndex: 5,
                label: {
                  align: "right",
                  style: {
                    color: "#ff0000",
                    fontWeight: "bold",
                  },
                },
              },
            ],
          },
          legend: { enabled: false },
          tooltip: {
            enabled: true,
            formatter: function () {
              return `<b>${Highcharts.dateFormat(
                "%Y-%m-%d %H:%M:%S",
                this.x
              )}</b><br/>Current: <b>${this.y.toFixed(2)} A</b>`;
            },
            style: {
              fontSize: window.innerWidth < 640 ? "11px" : "13px", // Responsive font size
              color: "#000000",
              fontWeight: "bold",
              zIndex: 1000,
            },
            backgroundColor: "#ffffff",
            borderColor: "#00f0ff",
            borderRadius: 6,
            borderWidth: 1,
            shadow: true,
            useHTML: true,
          },
          plotOptions: {
            areaspline: {
              fillColor: {
                linearGradient: { x1: 0, y1: 1, x2: 0, y2: 0 },
                stops: [
                  [0, "rgba(0, 102, 204, 0.5)"], // Deep electric blue (low current, stable)
                  [0.5, "rgba(255, 215, 0, 0.6)"], // Golden yellow (optimal load)
                  [1, "rgba(220, 20, 60, 0.85)"], // Crimson red (overload warning)
                ],
              },
              lineColor: "#00ffff",
              lineWidth: 2.5,
              marker: {
                enabled: true,
                radius: 4,
                fillColor: "#00ffff",
                lineColor: "#ffffff",
                lineWidth: 1.5,
                states: {
                  hover: {
                    radius: 5.5,
                  },
                },
              },
              states: {
                hover: {
                  lineWidth: 3,
                },
              },
              threshold: null,
            },
            series: {
              animation: true,
              turboThreshold: 0,
            },
          },
          series: [
            {
              name: "Current (A)",
              type: "areaspline",
              data: filteredData,
              color: "#00ffff",
              lineWidth: 2.5,
            },
          ],
          credits: { enabled: false },
          navigator: {
            enabled: true,
            height: 15,
            margin: 10,
            maskFill: "rgba(255,255,255,0.1)",
            handles: {
              backgroundColor: "#00ffff",
              borderColor: "#ffffff",
            },
          },
          scrollbar: {
            enabled: true,
            height: 12,
            margin: 0,
            barBackgroundColor: "rgba(255,255,255,0.2)",
            buttonBackgroundColor: "rgba(255,255,255,0.3)",
          },
        };

        setChartOptions(options);
        setLocalLoading(false);
      } else {
        setChartOptions(null);
        setLocalLoading(false);
      }
    }
  }, [data, idleThreshold, isOpen, selectedDate]);

  const filteredData =
    data && Array.isArray(data)
      ? data.filter((point) => {
          const pointDate = new Date(point.timestamp);
          const selectedDateObj = new Date(selectedDate);
          return (
            pointDate.getFullYear() === selectedDateObj.getFullYear() &&
            pointDate.getMonth() === selectedDateObj.getMonth() &&
            pointDate.getDate() === selectedDateObj.getDate()
          );
        })
      : [];

  const maxCurrentPoint =
    filteredData.length > 0
      ? filteredData.reduce(
          (max, point) => (point.y > max.y ? point : max),
          filteredData[0]
        )
      : null;

  const maxCurrent = maxCurrentPoint
    ? {
        value: maxCurrentPoint.y.toFixed(2),
        timestamp: new Date(maxCurrentPoint.timestamp).toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        }),
      }
    : { value: "N/A", timestamp: "N/A" };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm ">
      <div className="relative w-[95vw] sm:w-[90vw] md:w-[85vw] lg:w-[80vw] max-w-6xl p-4 sm:p-6 bg-[#000000] rounded-lg shadow-2xl border border-[#00ffff] mx-2 sm:mx-4 overflow-hidden">
        <div className="flex flex-col items-center justify-between gap-2 mb-4 sm:flex-row">
          <h2 className="text-lg font-semibold text-center text-white sm:text-xl sm:text-left">
            Current Consumption (Full Data) -{" "}
            {selectedDate.toLocaleDateString()} (9:00 AM - 6:00 PM)
          </h2>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="px-2 py-1 text-xs font-semibold text-black bg-white border border-white rounded-md sm:px-3 sm:text-sm">
              Max: {maxCurrent.value} A at {maxCurrent.timestamp}
            </div>
            <button
              onClick={onClose}
              className="p-2 bg-white rounded-full shadow-md hover:bg-[#00ffff] transition"
              aria-label="Close modal"
            >
              <X className="w-5 h-5 text-black" />
            </button>
          </div>
        </div>

        <div
          className="relative w-full"
          style={{ height: window.innerWidth < 640 ? "50vh" : "70vh" }}
        >
          {isLoading || localLoading ? (
            <div className="absolute inset-0 flex items-center justify-center text-white">
              <div className="flex flex-col items-center">
                <div className="w-12 h-12 border-4 border-white rounded-full sm:w-16 sm:h-16 border-t-transparent animate-spin"></div>
                <span className="mt-4 text-sm font-semibold text-white sm:text-base">
                  Data is loading...
                </span>
              </div>
            </div>
          ) : filteredData.length === 0 ? (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-white sm:text-base">
              No data available for selected date
            </div>
          ) : chartOptions ? (
            <HighchartsReact highcharts={Highcharts} options={chartOptions} />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-white sm:text-base">
              No data available
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CurrentGraphModal;
