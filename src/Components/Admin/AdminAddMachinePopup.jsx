import React, { useEffect, useState } from "react";
import { IoClose, IoChevronDown } from "react-icons/io5";
import { addMachine, getAllClients } from "../../api/Service";
import toast from "react-hot-toast";

const AddMachineModal = ({ onClose, setApiCall }) => {
  const role = sessionStorage.getItem("role");
  console.log("role is", role);
  const clientId = sessionStorage.getItem("clientId");

  const [clients, setClients] = useState([]);

  const [formData, setFormData] = useState({
    clientId: role === "manager" ? "" : clientId,
    machine_name: "",
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (role !== "manager") return;

    const fetchClients = async () => {
      try {
        const response = await getAllClients();

        if (response?.success) {
          setClients(response.data || []);
        }
      } catch (error) {
        console.log(error);
      }
    };

    fetchClients();
  }, [role]);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));

    setErrors((prev) => ({
      ...prev,
      [e.target.name]: "",
    }));
  };

  const validate = () => {
    const newErrors = {};

    if (role === "manager" && !formData.clientId) {
      newErrors.clientId = "Client is required";
    }

    if (!formData.machine_name?.trim()) {
      newErrors.machine_name = "Machine Name is required";
    }

    return newErrors;
  };

  const handleSubmit = async () => {
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        client_id: role === "manager" ? formData.clientId : clientId,
        machine_name: formData.machine_name,
      };

      const response = await addMachine(payload);

      if (response?.success) {
        toast.success(response?.message || "Machine added successfully!");

        setApiCall((prev) => !prev);
        onClose();
      } else {
        toast.error(response?.message || "Failed to add machine");
      }
    } catch (error) {
      console.error(error);

      toast.error(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to add machine",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const buttonStyle = {
    background:
      "linear-gradient(360deg, #276C85 100%, #10C2BD 100%), linear-gradient(90deg, #205B78, #205B78)",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px]">
      <div
        className="
          relative
          w-[32vw]
          min-w-[600px]
          rounded-[0.6vw]
          border
          border-[#A7B7C0]
          px-[1vw]
          py-[1vh]
        "
        style={{
          background: "linear-gradient(180deg, #2C4C5C 21.63%, #172932 77.88%)",
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          className="
            absolute
            right-[0.8vw]
            top-[0.8vw]
            text-white
            text-[1.2vw]
            hover:text-red-400
          "
        >
          <IoClose />
        </button>

        <h2 className="text-[1.4vw] font-bold text-white mb-[2vh]">
          Add New Machine
        </h2>

        {/* Client Dropdown - Only Super Admin */}
        {role === "manager" && (
          <div className="mb-[2vh] relative">
            <select
              name="clientId"
              value={formData.clientId}
              onChange={handleChange}
              className="
                w-full
                h-[5.5vh]
                px-[0.8vw]
                rounded-[0.4vw]
                border
                border-[#D4DCE0]
                bg-transparent
                text-white
                text-[0.9vw]
                appearance-none
                focus:outline-none
              "
            >
              <option value="" className="text-black">
                Select Client
              </option>

              {clients.map((client) => (
                <option
                  key={client.client_id}
                  value={client.client_id}
                  className="text-black"
                >
                  {client.organization_name}
                </option>
              ))}
            </select>

            <IoChevronDown
              className="
                absolute
                right-[1vw]
                top-1/2
                -translate-y-1/2
                text-white
                pointer-events-none
              "
            />

            {errors.clientId && (
              <p className="text-red-400 text-[0.7vw] mt-[0.5vh]">
                {errors.clientId}
              </p>
            )}
          </div>
        )}

        {/* Machine Name */}
        <div className="mb-[2vh]">
          <input
            name="machine_name"
            type="text"
            value={formData.machine_name}
            onChange={handleChange}
            placeholder="Enter Machine Name"
            className="
              w-full
              h-[5.5vh]
              px-[0.8vw]
              rounded-[0.4vw]
              border
              border-[#D4DCE0]
              bg-transparent
              text-white
              text-[0.9vw]
              placeholder:text-[#BFC8CC]
              focus:outline-none
            "
          />

          {errors.machine_name && (
            <p className="text-red-400 text-[0.7vw] mt-[0.5vh]">
              {errors.machine_name}
            </p>
          )}
        </div>

        {/* Buttons */}
        <div className="grid grid-cols-2 gap-[0.8vw] mt-[3vh]">
          <button
            type="button"
            onClick={onClose}
            className="
              h-[5vh]
              rounded-[0.3vw]
              border
              border-[#10C2BD]
              text-white
              font-semibold
            "
            style={buttonStyle}
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="
              h-[5vh]
              rounded-[0.3vw]
              border
              border-[#10C2BD]
              text-white
              font-semibold
              disabled:opacity-50
            "
            style={buttonStyle}
          >
            {isSubmitting ? "Adding..." : "Add Machine"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddMachineModal;
