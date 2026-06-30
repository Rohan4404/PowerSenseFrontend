import React, { useState, useEffect, useRef } from "react";
import Highcharts from "highcharts";
import HighchartsReact from "highcharts-react-official";

// Highcharts font setup
Highcharts.setOptions({
  chart: {
    style: {
      fontFamily: "Inter, sans-serif",
      fontWeight: "bold",
    },
  },
});
Highcharts.setOptions({
  time: {
    useUTC: false,
  },
});

const EfficiencyGraph = ({ data, error }) => {
  const chartRef = useRef(null);
  const [chartOptions, setChartOptions] = useState(null);

  useEffect(() => {
    if (data && Array.isArray(data) && data.length > 0) {
      const powerValues = data.map((point) => point.y);
      const minPower = Math.min(...powerValues);
      const maxPower = Math.max(...powerValues);
      const padding =
        powerValues.length > 0 ? (maxPower - minPower || 1) * 0.1 : 0;

      const options = {
        chart: {
          type: "spline",
          zoomType: "x",
          scrollablePlotArea: {
            minWidth: Math.max(1000, data.length * 15),
            scrollPositionX: 1,
          },
          backgroundColor: "transparent",
          height: "280px",
          spacingBottom: 30,
          spacingTop: 20,
          spacingRight: 20,
          marginRight: 30,
        },
        title: { text: "" },
        xAxis: {
          type: "datetime",
          min: data[0]?.x,
          max: data[data.length - 1]?.x,
          labels: {
            format: "{value:%H:%M}",
            style: {
              color: "rgba(255,255,255,0.9)",
              fontSize: "12px",
              fontWeight: "bold",
            },
            y: 25,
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
              color: "rgba(255,255,255,0.9)",
              fontSize: "11px",
              fontWeight: "bold",
            },
            formatter: function () {
              return this.value % 1 === 0 ? this.value : this.value.toFixed(1);
            },
          },
          gridLineColor: "rgba(255,255,255,0.15)",
          min: Math.floor((minPower - padding) / 10) * 10,
          max: Math.ceil((maxPower + padding) / 10) * 10,
          tickAmount: 8,
          showLastLabel: true,
        },
        legend: { enabled: false },
        tooltip: {
          formatter: function () {
            return `<b>${Highcharts.dateFormat(
              "%Y-%m-%d %H:%M:%S",
              this.x
            )}</b><br/>Current: ${this.y.toFixed(2)} A`;
          },
          style: {
            fontSize: "12px",
            color: "#000",
            fontWeight: "bold",
          },
          backgroundColor: "#fff",
          borderColor: "#00d4d4",
          borderRadius: 4,
          borderWidth: 1,
          shadow: true,
          useHTML: true,
        },
        plotOptions: {
          areaspline: {
            fillColor: {
              linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
              stops: [
                [0, "rgba(43, 255, 255, 0.6)"],
                [1, "rgba(0, 157, 157, 0.6)"],
              ],
            },
            lineColor: "#00d4d4",
            lineWidth: 1.5,
            marker: {
              enabled: true,
              radius: 2.5,
              fillColor: "#00d4d4",
              lineColor: "#fff",
              lineWidth: 1,
              states: {
                hover: {
                  radius: 4,
                },
              },
            },
            states: {
              hover: {
                lineWidth: 2,
              },
            },
            threshold: null,
          },
          series: {
            animation: true,
            turboThreshold: 0,
            point: {
              events: {
                mouseOver: function () {
                  this.series.chart.tooltip.refresh(this);
                },
              },
            },
          },
        },
        series: [
          {
            name: "Current (A)",
            type: "areaspline",
            data: data,
            color: "#00d4d4",
            lineWidth: 2,
          },
        ],
        credits: { enabled: false },
        navigator: {
          enabled: true,
          height: 15,
          margin: 10,
          maskFill: "rgba(255,255,255,0.1)",
          handles: {
            backgroundColor: "#00d4d4",
            borderColor: "#fff",
          },
        },
        scrollbar: {
          enabled: true,
          height: 12,
          margin: 5,
          barBackgroundColor: "rgba(255,255,255,0.2)",
          buttonBackgroundColor: "rgba(255,255,255,0.3)",
        },
        responsive: {
          rules: [
            {
              condition: {
                maxWidth: 500,
              },
              chartOptions: {
                chart: { height: "220px" },
                yAxis: { labels: { x: -10 } },
              },
            },
          ],
        },
      };

      setChartOptions(options);
    } else {
      setChartOptions(null);
    }
  }, [data]);

  const latestCurrent =
    data && data.length > 0
      ? {
          value: data[data.length - 1].y.toFixed(2),
          timestamp: data[data.length - 1].timestamp,
        }
      : { value: "N/A", timestamp: "N/A" };

  const maxCurrentPoint =
    data && data.length > 0
      ? data.reduce((max, point) => (point.y > max.y ? point : max), data[0])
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

  return (
    <div className="bg-gradient-to-br from-[#3e9f9f95] to-[#000000] rounded-lg p-4 md:p-6 shadow-2xl border border-[#FFFFFF] w-full sm:w-[629px] h-auto sm:h-[452px] relative">
      <div className="flex items-center justify-between mb-4 md:mb-6">
        <h1 className="text-white text-[16px] sm:text-[20px] font-semibold ml-2">
          EFFICIENCY CONSUMPTION
        </h1>
      </div>

      <div className="relative w-full px-2 md:px-4" style={{ height: "262px" }}>
        {error ? (
          <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-white sm:text-base">
            {error}
          </div>
        ) : !data || data.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-white sm:text-base">
            No data available for the selected date
          </div>
        ) : chartOptions ? (
          <HighchartsReact
            highcharts={Highcharts}
            options={chartOptions}
            ref={chartRef}
          />
        ) : null}
      </div>

      <div className="text-sm font-medium text-center text-white mt-7 sm:text-base">
        Current: {latestCurrent.value} A
      </div>

      <div className="mt-1 text-sm font-semibold text-center text-white/90 sm:text-base">
        Max current <span>{maxCurrent.value} A</span> at {maxCurrent.timestamp}
      </div>
    </div>
  );
};

export default EfficiencyGraph;
