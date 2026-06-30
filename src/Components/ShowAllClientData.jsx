import React, { useEffect, useState } from "react";
import NavbarPage from "./Navbar";
import { getOnboardClient } from "../api/Service";
import LoadingSpinner from "./common/LoadingSpinner";

function ShowAllClientData() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await getOnboardClient();
        console.log(response, "response of show all is");

        let clientData = [];
        if (Array.isArray(response)) {
          clientData = response;
        } else if (response?.data) {
          clientData = response.data;
        }
        const sortedClients = clientData.sort((a, b) => {
          return new Date(b.createdAt) - new Date(a.createdAt);
        });

        setClients(sortedClients);
      } catch (error) {
        console.error("Failed to fetch clients:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchClients();
  }, []);

  return (
    <div className="min-h-screen bg-[#060D1A] text-white">
      <NavbarPage />

      <div className="mt-4 max-w-7xl mx-auto bg-[#D9D9D91A] rounded-xl p-4 mx-4">
        <h2 className="mb-4 text-xl font-semibold text-white">
          List of Clients
        </h2>
        <div className="overflow-x-auto max-h-[300px] overflow-y-auto custom-scrollbar">
          <table className="min-w-full text-sm text-left text-white">
            <thead className="sticky top-0 text-gray-300 bg-gray-600">
              <tr>
                <th className="px-4 py-3 font-semibold text-center">
                  Client ID
                </th>
                <th className="px-4 py-3 font-semibold text-center">
                  Organization Name
                </th>
                <th className="px-4 py-3 font-semibold text-center">
                  Organization Type
                </th>
                <th className="px-4 py-3 font-semibold text-center">
                  Admin Name
                </th>
                <th className="px-4 py-3 font-semibold text-center">Email</th>
                <th className="px-4 py-3 font-semibold text-center">
                  Phone No
                </th>
                <th className="px-4 py-3 font-semibold text-center">Address</th>
                <th className="px-4 py-3 font-semibold text-center">GST No</th>
                <th className="px-4 py-3 font-semibold text-center">
                  Verified
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" className="px-4 py-8">
                    <LoadingSpinner
                      message="Loading clients..."
                      className="py-4"
                    />
                  </td>
                </tr>
              ) : clients.length === 0 ? (
                <tr>
                  <td colSpan="9" className="px-4 py-3 text-center">
                    No clients found
                  </td>
                </tr>
              ) : (
                clients.map((client) => (
                  <tr
                    key={client.client_id}
                    className="border-t border-gray-600"
                  >
                    <td className="px-4 py-3 text-center">
                      {client.client_id}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {client.organization_name || "N/A"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {client.organization_type || "N/A"}
                    </td>
                    <td className="px-4 py-3 text-center">
                      {client.admin_name || "N/A"}
                    </td>
                    <td className="px-4 py-3 text-center">{client.email}</td>
                    <td className="px-4 py-3 text-center">{client.phone_no}</td>
                    <td className="px-4 py-3 text-center">{client.address}</td>
                    <td className="px-4 py-3 text-center">{client.gst_no}</td>
                    <td className="px-4 py-3 text-center">
                      {client.verified ? "Yes" : "No"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default ShowAllClientData;
