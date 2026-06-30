import { Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast"; // Replace ToastContainer with Toaster
import LoginPage from "./Components/LoginPage";
import AdminUserDashboard from "./Components/AdminUserDashboard";
import Register from "./Components/Register";
import ForgetPassword from "./Components/ForgetPassword";
import Navbar from "./Components/Navbar";
import DataVisualisationPage from "./Components/DataVisualisationPage";
import ErrorBoundary from "./Components/ErrorBoundary";
import AddMachineModal from "./Components/AddMachinePopup";
import OnbardOrgnaisationForm from "./Components/OnbardOrgnaisationForm";
import ResetPassword from "./Components/ResetPassword";
import SuperAdminDashboard from "./Components/SuperAdminDashboard";
import ShowClientsPage from "./Components/ShowAllClientData";
import OrgnaisationPage from "./OrgnaisationPage";
import OrganizationDetails from "./Components/OrganizationDetails";
import { useSensorSocket } from "./socket/useSensorSocket";
import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { ALERT_CONFIG } from "./data/staticNotifications";

function App() {
  const clientId = sessionStorage.getItem("clientId");

  const { alerts } = useSensorSocket(null, null, clientId);
  const role = sessionStorage.getItem("role");
  const lastAlertRef = useRef(null);

  useEffect(() => {
    // Don't show popup notifications for managers
    if (role === "manager") return;

    if (!alerts.length) return;

    const latest = alerts[0];

    const id = `${latest.machine_id}-${latest.timestamp}`;

    if (lastAlertRef.current === id) return;

    lastAlertRef.current = id;

    const config = ALERT_CONFIG[latest.alert_type] || ALERT_CONFIG.DEFAULT;

    toast.custom(
      () => (
        <div className="w-[360px] rounded-xl bg-[#EAF7F6] shadow-2xl overflow-hidden border border-[#D7E8E8]">
          <div className="flex items-start gap-3 p-4">
            <div
              className="w-12 h-12 rounded-full flex items-center justify-center text-[22px]"
              style={{
                background: config.bg,
                color: config.color,
                border: `1px solid ${config.border}`,
              }}
            >
              {config.icon}
            </div>

            <div className="flex-1">
              <h3 className="text-[22px] font-bold text-[#111] leading-6">
                {config.label}
              </h3>

              <p className="text-[15px] text-[#333] mt-1">{latest.message}</p>

              <p className="text-[13px] text-gray-500 mt-2">
                {latest.machine_name}
              </p>
            </div>
          </div>
        </div>
      ),
      {
        duration: 3000,
      },
    );
  }, [alerts, role]);

  return (
    <div className="scroll-container">
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/adminDashboard" element={<AdminUserDashboard />} />
        <Route path="/superAdminDashboard" element={<SuperAdminDashboard />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgetPassword" element={<ForgetPassword />} />
        <Route path="/resetPassword" element={<ResetPassword />} />
        <Route path="/navbar" element={<Navbar />} />
        <Route
          path="/dataVisualisationPage/:machineId"
          element={<DataVisualisationPage />}
        />
        <Route path="/addMachineModal" element={<AddMachineModal />} />
        <Route
          path="/orgnaisationPage/:clientId"
          element={<OrgnaisationPage />}
        />
        <Route
          path="/OnbardOrgnaisationForm"
          element={<OnbardOrgnaisationForm />}
        />
        <Route path="/ShowClients" element={<ShowClientsPage />} />
        <Route
          path="/organization-details/:clientId"
          element={<OrganizationDetails />}
        />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>

      <Toaster
        position="top-right"
        gutter={12}
        containerStyle={{
          top: "7vh",
          right: "9vw",
        }}
        toastOptions={{
          duration: 3000,
        }}
      />
    </div>
  );
}

export default App;
