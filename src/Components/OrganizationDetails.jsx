import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import NavbarPage from "./Navbar";
import { getAllClients } from "../api/Service";
import { FaLocationDot } from "react-icons/fa6";
import { MdEmail } from "react-icons/md";
import { FaPhoneAlt, FaBuilding } from "react-icons/fa";
import LoadingSpinner from "./common/LoadingSpinner";
import { StatsSkeletonGrid } from "./common/LoadingSkeleton";

function OrganizationDetails() {
  const { clientId } = useParams();

  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrganization();
  }, []);

  const fetchOrganization = async () => {
    try {
      const response = await getAllClients(clientId);

      if (response?.success) {
        setOrganization(response.data);
      }
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen bg-[#060D1A] text-white flex flex-col overflow-hidden">
        <NavbarPage />
        <div className="flex-1 flex flex-col gap-4 px-4 md:px-6 lg:px-[4.5vw] py-4 lg:py-[1vw]">
          <StatsSkeletonGrid count={3} />
          <LoadingSpinner
            size="lg"
            message="Loading organization details..."
            fullScreen
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#132D3A80] text-white flex flex-col overflow-hidden">
      <NavbarPage />

      <div
        className="
        flex-1
        min-h-0
        px-4
        md:px-6
        lg:px-[4.5vw]
        py-4
        lg:py-[1vw]

        flex
        flex-col
        gap-3
        lg:gap-[0.8vh]

        overflow-y-auto
        lg:overflow-hidden
      "
      >
        {/* Header */}
        <div
          className="
          shrink-0
          rounded-[0.6vw]
          border
          border-[#387A92]
          p-[1vw]
          bg-[#132D3A80]
        "
        >
          <div className="flex items-center justify-between ">
            <div className="flex items-center gap-[1vw] ">
              <div
                className="
                w-[3.5vw]
                h-[3.5vw]
                min-w-[55px]
                min-h-[55px]
                rounded-full
                border
                border-[#10C2BD]
                flex
                items-center
                justify-center
                text-[1.5vw]
                font-bold
                bg-[#132D3A80]
              "
              >
                {organization?.client_id}
              </div>

              <div>
                <h1 className="text-[1.6vw] font-bold">
                  {organization?.organization_name}
                </h1>

                <p className="text-[1vw] text-white/80">
                  {organization?.organization_type}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-[0.5vw]">
  <span className="relative flex items-center justify-center">
    <span
      className={`absolute inline-flex h-[0.9vw] w-[0.9vw] rounded-full opacity-75 animate-ping ${
        organization?.verified ? "bg-green-400" : "bg-red-400"
      }`}
    />

    <span
      className={`relative inline-flex h-[0.9vw] w-[0.9vw] rounded-full ${
        organization?.verified ? "bg-green-400" : "bg-red-400"
      }`}
    />
  </span>

  <span
    className={`text-[1.2vw] font-medium ${
      organization?.verified
        ? "text-green-400"
        : "text-red-400"
    }`}
  >
    {organization?.verified ? "Verified" : "Not Verified"}
  </span>
</div>
          </div>
        </div>

        {/* Stats */}
        <div
          className="
          shrink-0
          grid
          grid-cols-1
          sm:grid-cols-3
          gap-3
          lg:gap-[0.5vw]
        "
        >
          {[
            {
              title: "Total Machines",
              value: organization?.total_machines,
            },
            {
              title: "Active Machines",
              value: organization?.active_machines,
            },
            {
              title: "Inactive Machines",
              value: organization?.inactive_machines,
            },
          ].map((item) => (
            <div
              key={item.title}
              className="
              rounded-[0.6vw]
              border
              border-[#387A92]
              p-[1vw]
            "
              style={{
                background:
                  "linear-gradient(90deg, rgba(44,76,92,0.2) 0%, rgba(93,160,194,0.2) 100%)",
              }}
            >
              <p className="text-[1.3vw] text-white/70">{item.title}</p>

              <h2 className="text-[1.6vw] font-bold mt-[0.5vh]">
                {item.value}
              </h2>
            </div>
          ))}
        </div>

        {/* Middle Section */}
        <div
          className="
          flex-1
          min-h-0
          flex
          flex-col
          lg:flex-row
          gap-3
          lg:gap-[0.4vw]
        "
        >
          {/* Organization Info */}
          <div
            className="
            flex-1
            min-h-0

            rounded-[0.6vw]
            border
            border-[#387A92]

            p-[1vw]

            flex
            flex-col

            overflow-y-auto
            bg-[#132D3A80]
          "
          >
            <h2 className="text-[1.3vw] font-semibold mb-[2vh]">
              Organization Information
            </h2>

            <div className="space-y-[1.5vh]">
              <div>
                <p className="text-[1vw] text-white/60">Organization Name</p>
                <p>{organization?.organization_name}</p>
              </div>

              <div>
                <p className="text-[1vw] text-white/60">Organization Type</p>
                <p>{organization?.organization_type}</p>
              </div>

              <div>
                <p className="text-[1vw] text-white/60">GST Number</p>
                <p>{organization?.gst_no}</p>
              </div>

              <div>
                <p className="text-[1vw] text-white/60">Address</p>

                <p className="flex items-center gap-[0.5vw]">
                  <FaLocationDot />
                  {organization?.address}
                </p>
              </div>
            </div>
          </div>

          {/* Admin Info */}
          <div
            className="
            flex-1
            min-h-0

            rounded-[0.6vw]
            border
            border-[#387A92]

            p-[1vw]

            flex
            flex-col

            overflow-y-auto
            bg-[#132D3A80]
          "
          >
            <h2 className="text-[1.3vw] font-semibold mb-[2vh]">
              Admin Information
            </h2>

            <div className="space-y-[1.5vh]">
              <div>
                <p className="text-[1vw] text-white/60">Admin Name</p>
                <p>{organization?.admin_name}</p>
              </div>

              <div>
                <p className="text-[1vw] text-white/60">Email</p>

                <p className="flex items-center gap-[0.5vw]">
                  <MdEmail />
                  {organization?.email}
                </p>
              </div>

              <div>
                <p className="text-[1vw] text-white/60">Phone Number</p>

                <p className="flex items-center gap-[0.5vw]">
                  <FaPhoneAlt />
                  {organization?.phone_no}
                </p>
              </div>

              <div>
                <p className="text-[1vw] text-white/60">Aadhar Number</p>
                <p>{organization?.aadhar_no || "N/A"}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div
          className="
          shrink-0

          rounded-[0.6vw]
          border
          border-[#387A92]

          p-[1vw]
          bg-[#132D3A80]
        "
        >
          <h2 className="text-[1.3vw] font-semibold mb-[1vh]">
            Activity Information
          </h2>

          <div className="grid grid-cols-2 gap-[1vw]">
            <div>
              <p className="text-[1vw] text-white/60">Created At</p>

              <p>{new Date(organization?.createdAt).toLocaleString()}</p>
            </div>

            <div>
              <p className="text-[1vw] text-white/60">Last Machine Update</p>

              <p>
                {organization?.last_updated_at
                  ? new Date(organization.last_updated_at).toLocaleString()
                  : "No updates"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OrganizationDetails;
