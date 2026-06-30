import React, { useEffect, useState } from "react";
import { IoClose, IoChevronDown } from "react-icons/io5";
import { getAllClients, addMachine } from "../api/Service";
import { toast } from "react-toastify";

const AddMachineModal = ({ onClose, setApiCall }) => {
  const role = sessionStorage.getItem("role");
  const userID = sessionStorage.getItem("userID");

  console.log("Role:", role);
  console.log("UserID:", userID);

  const [clients, setClients] = useState([]);
  const [formData, setFormData] = useState({
    clientId: "",
    machine_name: "",
    address: "",
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        const response = await getAllClients();
        console.log("Clients response:", response);
        if (response.success && Array.isArray(response.data)) {
          setClients(response.data);
        } else {
          console.error(
            "Failed to fetch clients:",
            response?.message || "Invalid response",
          );
          // toast.error("Failed to fetch clients");
        }
      } catch (error) {
        console.error("Error fetching clients:", error);
        // toast.error("Error fetching clients");
      }
    };

    fetchClients();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: "" });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.clientId) newErrors.clientId = "Client is required";
    if (!formData.machine_name)
      newErrors.machine_name = "Machine Name is required";
    if (!formData.address) newErrors.address = "Address is required";
    return newErrors;
  };

  const getLatLonFromAddress = async (address) => {
    if (!address || address.trim() === "") {
      console.log("Empty or invalid address provided");
      return null;
    }

    const tryGeocode = async (query) => {
      try {
        const encodedQuery = encodeURIComponent(query.trim());
        const apiKey = "0f0aa12257e14be49e9881b766eaad96"; // Replace with a valid OpenCage API key
        const url = `https://api.opencagedata.com/geocode/v1/json?q=${encodedQuery}&key=${apiKey}&limit=1&no_annotations=1`;
        console.log(`Fetching geocode for query: ${query}, URL: ${url}`);
        const response = await fetch(url, {
          method: "GET",
          headers: {
            Accept: "application/json",
            "User-Agent": "AddMachineApp/1.0 (your-email@example.com)", // Optional, for OpenCage
          },
        });
        if (!response.ok) {
          console.error(
            `OpenCage API error: ${response.status} ${response.statusText}`,
          );
          const errorText = await response.text();
          console.error(`Error response: ${errorText}`);
          return null;
        }
        const data = await response.json();
        console.log(`OpenCage API Response for "${query}":`, data);
        if (data.status.code !== 200) {
          console.error(`OpenCage API status error: ${data.status.message}`);
          return null;
        }
        if (data.results.length > 0) {
          const { lat, lng } = data.results[0].geometry;
          return { lat: parseFloat(lat), lon: parseFloat(lng) };
        } else {
          console.log(`No results found for query: ${query}`);
          return null;
        }
      } catch (error) {
        console.error(`Error fetching geolocation for "${query}":`, error);
        if (
          error.name === "TypeError" &&
          error.message.includes("Failed to fetch")
        ) {
          // console.error(
          //   "CORS or network issue. Check Network tab for details."
          // );
        }
        return null;
      }
    };

    // Try the full address first
    let geoData = await tryGeocode(address);
    if (geoData) {
      console.log(`Geocoded full address:`, geoData);
      return geoData;
    }

    // Fallback 1: Remove plot numbers, house numbers, and postal codes
    const simplifiedAddress = address
      .replace(/Khasra-\d+,?\s*/, "")
      .replace(/^\d+,\s*/, "")
      .replace(/,\s*\d{6}/, "");
    console.log(`Trying simplified address: ${simplifiedAddress}`);
    geoData = await tryGeocode(simplifiedAddress);
    if (geoData) {
      console.log(`Geocoded simplified address:`, geoData);
      return geoData;
    }

    // Fallback 2: Extract city and state dynamically
    const addressParts = address.split(",").map((part) => part.trim());
    const postalCodeRegex = /\d{6}$/;
    let city = null;
    let state = null;

    if (postalCodeRegex.test(addressParts[addressParts.length - 1])) {
      if (addressParts.length >= 3) {
        state = addressParts[addressParts.length - 2];
        city = addressParts[addressParts.length - 3];
      } else if (addressParts.length === 2) {
        city = addressParts[0];
      }
    } else {
      if (addressParts.length >= 2) {
        state = addressParts[addressParts.length - 1];
        city = addressParts[addressParts.length - 2];
      } else if (addressParts.length === 1) {
        city = addressParts[0];
      }
    }

    if (city && state) {
      console.log(`Trying city and state: ${city}, ${state}`);
      geoData = await tryGeocode(`${city}, ${state}`);
      if (geoData) {
        console.log(`Geocoded city and state:`, geoData);
        return geoData;
      }
    }
    if (city) {
      console.log(`Trying city only: ${city}`);
      geoData = await tryGeocode(city);
      if (geoData) {
        console.log(`Geocoded city:`, geoData);
        return geoData;
      }
    }

    console.log("All geocoding attempts failed");
    return null;
  };

 
  const handleSubmit = async () => {
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const geoData = await getLatLonFromAddress(formData.address);
      if (!geoData) {
        // toast.error(
        //   "Unable to geocode address. Please ensure the address is valid (e.g., Hapur, Uttar Pradesh, India) and check API key or network."
        // );
        setIsSubmitting(false);
        return;
      }

      const payload = {
        client_id: formData.clientId,
        machine_name: formData.machine_name,
        lat: geoData.lat,
        lon: geoData.lon,
      };

      console.log("Submitting payload:", payload);
      const response = await addMachine(payload);
      console.log("addMachine response:", response);
      if (response.success) {
        toast.success("Machine added successfully!");
        setApiCall((prev) => !prev);
        onClose();
      } else {
        toast.error(response.message || "Failed to add machine");
      }
    } catch (error) {
      console.error("Submit error:", error);
      if (
        error.name === "TypeError" &&
        error.message.includes("Failed to fetch")
      ) {
        console.error(
          "CORS issue with addMachine API. Check backend CORS headers.",
        );
      }
      toast.error("An error occurred while adding the machine");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-[#37373766] bg-opacity-40 sm:px-6">
      <div
        className="relative w-full max-w-[90vw] sm:max-w-[80vw] md:max-w-[40rem] lg:max-w-[33rem] lg:max-h-[24rem] min-h-[50vh] sm:min-h-[22rem] rounded-xl border-2 border-[#2BFFFF] p-4 sm:p-6 md:p-8 shadow-2xl"
        style={{
          background: `radial-gradient(50% 50% at 50% 50%, #009D9D 0%, #000000 100%)`,
        }}
      >
        <button
          onClick={onClose}
          className="absolute text-xl text-white sm:text-2xl top-3 right-3 sm:top-4 sm:right-4 hover:text-gray-300"
        >
          <IoClose />
        </button>

        <h2 className="mb-4 text-xl font-bold text-center text-white sm:mb-6 sm:text-2xl md:text-3xl">
          Add Machine
        </h2>

        <div className="space-y-3 sm:space-y-4">
          <div className="relative w-full max-w-[95%] sm:max-w-[80%] mx-auto">
            <select
              name="clientId"
              value={formData.clientId}
              onChange={handleChange}
              className={`appearance-none w-full block px-3 sm:px-4 py-3 sm:py-4 rounded-xl text-white placeholder-gray-300 bg-transparent border ${
                errors.clientId ? "border-red-500" : "border-white"
              } focus:outline-none text-sm sm:text-base [&>option]:text-black`}
              style={{
                maxHeight: "56px",
                overflowY: "auto",
              }}
            >
              <option value="" disabled>
                Select Client
              </option>
              {clients.length === 0 ? (
                <option value="" disabled>
                  No clients available
                </option>
              ) : (
                clients.map((client) => (
                  <option key={client.client_id} value={client.client_id}>
                    {client.organization_name || "Unnamed Client"}
                  </option>
                ))
              )}
            </select>

            <IoChevronDown className="absolute text-white transform -translate-y-1/2 pointer-events-none right-6 top-1/2" />

            {errors.clientId && (
              <span className="text-xs text-red-400 absolute bottom-[-18px] left-2 max-h-[20px] overflow-auto">
                {errors.clientId}
              </span>
            )}
          </div>

          <div className="relative w-full max-w-[95%] sm:max-w-[80%] mx-auto">
            <input
              name="machine_name"
              type="text"
              value={formData.machine_name}
              onChange={handleChange}
              placeholder="Enter the Machine Name"
              className={`w-full md:max-h-[56px] px-3 sm:px-4 py-3 sm:py-3 rounded-xl text-white placeholder-gray-300 bg-transparent border ${
                errors.machine_name ? "border-red-500" : "border-white"
              } focus:outline-none text-sm sm:text-base`}
            />
            {errors.machine_name && (
              <span className="text-xs text-red-400 absolute bottom-[-18px] left-2">
                {errors.machine_name}
              </span>
            )}
          </div>

          <div className="relative w-full max-w-[95%] sm:max-w-[80%] mx-auto">
            <input
              name="address"
              type="text"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter Address (e.g., Hapur, Uttar Pradesh, India)"
              className={`w-full md:max-h-[56px] px-3 sm:px-4 py-3 sm:py-3 rounded-xl text-white placeholder-gray-300 bg-transparent border ${
                errors.address ? "border-red-500" : "border-white"
              } focus:outline-none text-sm sm:text-base`}
            />
            {errors.address && (
              <span className="text-xs text-red-400 absolute bottom-[-18px] left-2">
                {errors.address}
              </span>
            )}
          </div>
        </div>

        <div className="mt-6">
          <button
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="w-full max-w-[95%] sm:max-w-[80%] md:max-h-[56px] mx-auto block py-3 sm:py-3 font-bold text-black transition rounded-xl hover:bg-cyan-300 text-xl bg-[#00D1D1] disabled:opacity-60"
          >
            {isSubmitting ? "Submitting..." : "Submit"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddMachineModal;
