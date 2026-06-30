// import { useEffect, useRef, useState } from "react";
// import { io } from "socket.io-client";
// import { BASE_URL } from "../api/Client";
// import { getSensorData } from "../api/Service";

// export const useSensorSocket = (tableName, selectedDate) => {
//   const socketRef = useRef(null);

//   const [graphData, setGraphData] = useState([]);
//   const [rawData, setRawData] = useState([]);
//   const [minThreshold, setMinThreshold] = useState(null);
//   const [maxThreshold, setMaxThreshold] = useState(null);

//   useEffect(() => {
//     if (!tableName || !selectedDate) return;

//     const loadHistory = async () => {
//       try {
//         const response = await getSensorData(tableName, selectedDate);

//         setMinThreshold(response?.min_threshold);
//         setMaxThreshold(response?.max_threshold);

//         const rows = response?.data || [];

//         // Store original API data
//         setRawData(rows);

//         // Graph formatted data
//         const formatted = rows.map((item) => ({
//           x: new Date(item.timestamp).getTime(),
//           y: Number(item.current || 0),
//           timestamp: item.timestamp,
//         }));

//         setGraphData(formatted);
//       } catch (err) {
//         console.error(err);
//       }
//     };

//     loadHistory();

//     const socket = io(BASE_URL, {
//       transports: ["websocket", "polling"],
//     });

//     socketRef.current = socket;

//     socket.on("connect", () => {
//       console.log("Connected:", socket.id);

//       socket.emit("subscribe", tableName);
//     });

//     socket.on("sensor-data", (data) => {
//       console.log("Live Data:", data);

//       // Update raw data
//       setRawData((prev) => [...prev, data]);

//       // Update graph data
//       setGraphData((prev) => [
//         ...prev,
//         {
//           x: new Date(data.timestamp).getTime(),
//           y: Number(data.current || 0),
//           timestamp: data.timestamp,
//         },
//       ]);
//     });

//     return () => {
//       socket.emit("unsubscribe", tableName);
//       socket.disconnect();
//     };
//   }, [tableName, selectedDate]);

//   return {
//     graphData,
//     rawData,
//     minThreshold,
//     maxThreshold,
//   };
// };

import { useCallback, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { BASE_URL } from "../api/Client";
import { getSensorData, getClientAlerts } from "../api/Service";

export const useSensorSocket = (tableName, selectedDate, clientId) => {
  const socketRef = useRef(null);
  const pageRef = useRef(1);

  const [connected, setConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [graphData, setGraphData] = useState([]);
  const [rawData, setRawData] = useState([]);
  const [alerts, setAlerts] = useState([]);

  const [minThreshold, setMinThreshold] = useState(null);
  const [maxThreshold, setMaxThreshold] = useState(null);

  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    pageRef.current = page;
  }, [page]);

  const loadAlerts = useCallback(
    async (pageNo = 1) => {
      if (!clientId) return;

      try {
        const response = await getClientAlerts(clientId, pageNo, limit);

        if (response.success) {
          const history = (response.alerts || []).map((a) => ({
            ...a,
            historical: true,
          }));

          const unique = history.filter(
            (alert, index, self) =>
              index === self.findIndex((a) => a.alert_id === alert.alert_id),
          );

          setAlerts(unique);
          setPage(response.page ?? pageNo);
          setTotalPages(response.totalPages ?? 1);
        }
      } catch (err) {
        console.error("Load Alerts Error:", err);
      }
    },
    [clientId, limit],
  );

  useEffect(() => {
    if (!tableName && !clientId) return;

    setGraphData([]);
    setRawData([]);
    setIsLoading(!!tableName);

    const loadHistory = async () => {
      if (!tableName) return;

      setIsLoading(true);
      try {
        const response = await getSensorData(tableName, selectedDate);

        const rows = response?.data || [];

        setMinThreshold(response?.min_threshold);
        setMaxThreshold(response?.max_threshold);

        setRawData(rows);

        setGraphData(
          rows.map((item) => ({
            x: new Date(item.timestamp).getTime(),
            y: Number(item.current || 0),
            timestamp: item.timestamp,
            current: item.current,
            power: item.power,
            adc: item.adc,
            is_shot: item.is_shot,
            historical: true,
          })),
        );
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    loadHistory();
    loadAlerts(1);

    const socket = io(BASE_URL, {
      transports: ["websocket", "polling"],
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setConnected(true);

      if (tableName) {
        socket.emit("subscribe", tableName);
      }

      if (clientId) {
        socket.emit("subscribe-alerts", clientId);
      }
    });

    socket.on("disconnect", () => {
      setConnected(false);
    });

    socket.on("connect_error", (err) => {
      console.error(err.message);
    });

    socket.on("sensor-data", (data) => {
      setRawData((prev) => [...prev, data].slice(-100));

      setGraphData((prev) =>
        [
          ...prev,
          {
            x: new Date(data.timestamp).getTime(),
            y: Number(data.current || 0),
            timestamp: data.timestamp,
            current: data.current,
            power: data.power,
            adc: data.adc,
            is_shot: data.is_shot,
          },
        ].slice(-100),
      );
    });

    socket.on("alert", () => {
      console.log("🚨 Alert received, refreshing history...");

      // Reload whichever page the user is currently viewing.
      loadAlerts(pageRef.current);
    });

    return () => {
      if (tableName) {
        socket.emit("unsubscribe", tableName);
      }

      if (clientId) {
        socket.emit("unsubscribe-alerts", clientId);
      }

      socket.disconnect();
    };
  }, [tableName, selectedDate, clientId, loadAlerts]);

  const nextPage = () => {
    if (page < totalPages) {
      loadAlerts(page + 1);
    }
  };

  const previousPage = () => {
    if (page > 1) {
      loadAlerts(page - 1);
    }
  };

  const refreshAlerts = () => {
    loadAlerts(page);
  };

  return {
    connected,
    isLoading,
    graphData,
    rawData,
    alerts,
    minThreshold,
    maxThreshold,

    page,
    totalPages,

    nextPage,
    previousPage,
    refreshAlerts,
  };
};
