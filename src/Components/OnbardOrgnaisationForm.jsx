import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { toast, ToastContainer } from "react-toastify";
import { IoClose, IoChevronDown } from "react-icons/io5";
import { onboard } from "../api/Service"; // Make sure this is the correct path to your onboard API function

const RegisterModal = ({ onClose, setApiCall }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();
  const [isLoading, setIsLoading] = useState(false);

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const response = await onboard(data);

      if (response && response.success) {
        toast.success(response.message || "Registered successfully", {
          position: "top-right",
          autoClose: 3000,
          theme: "dark",
          style: {
            background: "#009D9D",
            color: "#FFFFFF",
            border: "1px solid #2BFFFF",
          },
        });

        localStorage.setItem("userId", response.user?.id);
        setTimeout(() => onClose(), 3000);
      } else {
        toast.error(response?.error || "Registration failed", {
          position: "top-right",
          autoClose: 3000,
          theme: "dark",
          style: {
            background: "#000000",
            color: "#FFFFFF",
            border: "1px solid #FF5555",
          },
        });
      }
    } catch (error) {
      toast.error(`Error: ${error.message}`, {
        position: "top-right",
        autoClose: 3000,
        theme: "dark",
        style: {
          background: "#000000",
          color: "#FFFFFF",
          border: "1px solid #FF5555",
        },
      });
    } finally {
      setIsLoading(false);
      setApiCall((prev) => !prev);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px]">
      <div
        className="
        relative
        w-[30%]
     
        rounded-[0.6vw]
        border
        border-[#A7B7C0]
        px-[1vw]
        py-[1.2vh]
        shadow-2xl
      "
        style={{
          background: "linear-gradient(180deg, #2C4C5C 21.63%, #172932 77.88%)",
        }}
      >
        <ToastContainer />

       
        <button
          type="button"
          onClick={onClose}
          className="
          absolute
          top-[1vh]
          right-[0.8vw]

          flex
          items-center
          justify-center

          w-[1.8vw]
          h-[1.8vw]

          min-w-[30px]
          min-h-[30px]

          text-white
          text-[1.2vw]

          hover:text-red-400
          transition-all
        "
        >
          <IoClose />
        </button>

        <h2 className="mb-[1vh] text-[1.5vw] font-semibold text-white">
          Onboarding A New Organization
        </h2>

        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col gap-[1vh]"
        >
          {/* Organization Details */}
          <h3 className="text-[1vw] font-semibold text-white">
            Organization Details <span className="text-red-500">*</span>
          </h3>

          {[
            {
              name: "organization_name",
              placeholder: "Enter organization name",
              label: "Organization Name",
            },
            {
              name: "gst_no",
              placeholder: "Enter GST number",
              label: "GST No",
            },
            {
              name: "address",
              placeholder: "Enter address",
              label: "Address",
            },
            {
              name: "organization_type",
              label: "Organization Type",
              type: "select",
              options: [
                "Manufacturing",
                "Trading",
                "Hardware",
                "Software",
                "Agriculture",
                "Construction",
                "Retail",
                "Healthcare",
                "Education",
                "Monopoly",
              ],
            },
          ].map(
            ({
              name,
              placeholder,
              label,
              type = "text",
              maxLength,
              options,
            }) => (
              <div key={name} className="w-full">
                {type === "select" ? (
                  <div className="relative">
                    <select
                      className="
                      w-full
                      h-[6vh]

                      rounded-[0.35vw]

                      border
                      border-[#B5C0C7]

                      bg-transparent

                      px-[0.8vw]

                      text-[1vw]
                      text-white

                      appearance-none

                      focus:outline-none
                    "
                      {...register(name, {
                        required: `${label} is required`,
                      })}
                    >
                      <option value="" className="text-black">
                        Select organization type
                      </option>

                      {options.map((opt) => (
                        <option key={opt} value={opt} className="text-black">
                          {opt}
                        </option>
                      ))}
                    </select>

                    <IoChevronDown className="absolute right-[1vw] top-1/2 -translate-y-1/2 text-white pointer-events-none" />
                  </div>
                ) : (
                  <input
                    type={type}
                    maxLength={maxLength}
                    placeholder={placeholder}
                    className="
                    w-full
                    h-[6vh]

                    rounded-[0.35vw]

                    border
                    border-[#B5C0C7]

                    bg-transparent

                    px-[0.8vw]

                    text-[1vw]
                    text-white

                    placeholder:text-[#BFC8CC]

                    focus:outline-none
                  "
                    {...register(name, {
                      required: `${label} is required`,
                    })}
                  />
                )}

                {errors[name] && (
                  <p className="mt-[0.3vh] text-[0.65vw] text-red-400">
                    {errors[name].message}
                  </p>
                )}
              </div>
            ),
          )}

          {/* Contact Details */}
          <h3 className="pt-[0.5vh] text-[1vw] font-semibold text-white">
            Contact Details <span className="text-red-500">*</span>
          </h3>

          {[
            {
              name: "admin_name",
              placeholder: "Enter admin name",
              label: "Admin Name",
            },
            {
              name: "email",
              placeholder: "Enter email",
              label: "Email",
              type: "email",
            },
            {
              name: "phone_no",
              placeholder: "Enter phone number",
              label: "Phone Number",
              type: "tel",
            },
          ].map(({ name, placeholder, label, type = "text", maxLength }) => (
            <div key={name} className="w-full">
              <input
                type={type}
                maxLength={maxLength}
                placeholder={placeholder}
                className="
                  w-full
                  h-[6vh]

                  rounded-[0.35vw]

                  border
                  border-[#B5C0C7]

                  bg-transparent

                  px-[0.8vw]

                  text-[1vw]
                  text-white

                  placeholder:text-[#BFC8CC]

                  focus:outline-none
                "
                {...register(name, {
                  required: `${label} is required`,
                })}
              />

              {errors[name] && (
                <p className="mt-[0.3vh] text-[0.65vw] text-red-400">
                  {errors[name].message}
                </p>
              )}
            </div>
          ))}

          {/* Footer Buttons */}
          <div className="grid grid-cols-2 gap-[0.6vw] mt-[1vh]">
            <button
              type="button"
              onClick={onClose}
              className="
              h-[6vh]

              rounded-[0.3vw]

              bg-[#1C6B8A]

              border
              border-[#00D1D1]

              text-white
              text-[1vw]
              font-semibold
            "
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isLoading}
              className="
              h-[6vh]

              rounded-[0.3vw]

              bg-[#1C6B8A]

              border
              border-[#00D1D1]

              text-white
              text-[1vw]
              font-semibold
            "
            >
              {isLoading ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterModal;

// import React, { useState } from "react";
// import { useForm } from "react-hook-form";
// import { toast, ToastContainer } from "react-toastify";
// import { IoClose, IoChevronDown } from "react-icons/io5";
// import { onboard } from "../api/Service"; // Make sure this is the correct path to your onboard API function
// const OnbardOrgnaisationForm = ({ onClose, setApiCall }) => {
//   const {
//     register,
//     handleSubmit,
//     formState: { errors },
//   } = useForm();
//   const [isLoading, setIsLoading] = useState(false);
//   const onSubmit = async (data) => {
//     setIsLoading(true);
//     try {
//       const response = await onboard(data);
//       if (response && response.success) {
//         toast.success(response.message || "Registered successfully", {
//           position: "top-right",
//           autoClose: 3000,
//           theme: "dark",
//           style: {
//             background: "#009D9D",
//             color: "#FFFFFF",
//             border: "1px solid #2BFFFF",
//           },
//         });
//         localStorage.setItem("userId", response.user?.id);
//         setTimeout(() => onClose(), 3000);
//       } else {
//         toast.error(response?.error || "Registration failed", {
//           position: "top-right",
//           autoClose: 3000,
//           theme: "dark",
//           style: {
//             background: "#000000",
//             color: "#FFFFFF",
//             border: "1px solid #FF5555",
//           },
//         });
//       }
//     } catch (error) {
//       toast.error(`Error: ${error.message}`, {
//         position: "top-right",
//         autoClose: 3000,
//         theme: "dark",
//         style: {
//           background: "#000000",
//           color: "#FFFFFF",
//           border: "1px solid #FF5555",
//         },
//       });
//     } finally {
//       setIsLoading(false);
//       setApiCall((prev) => !prev);
//     }
//   };
//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-[#37373766] bg-opacity-50">
//       <div
//         className="relative w-full max-w-[22rem] min-h-[50vh] rounded-xl border-2 border-[#2BFFFF] p-6 shadow-2xl"
//         style={{
//           background: `radial-gradient(50% 50% at 50% 50%, #009D9D 0%, #000000 100%)`,
//         }}
//       >
//         <ToastContainer />
//         <button
//           onClick={onClose}
//           className="absolute text-2xl text-white top-4 right-4 hover:text-gray-300"
//         >
//           <IoClose />
//         </button>
//         <h2 className="mb-2 text-[21px] font-bold text-center text-white">
//           Onboard a new organization
//         </h2>
//         <form
//           onSubmit={handleSubmit(onSubmit)}
//           className="flex flex-col items-center space-y-4"
//         >
//           <h3 className="w-full text-left text-[15px]  text-white font-semibold">
//             Organization Details <span className="text-red-500">*</span>
//           </h3>
//           {[
//             {
//               name: "organization_name",
//               placeholder: "Enter organization name",
//               label: "Organization Name",
//             },
//             {
//               name: "gst_no",
//               placeholder: "Enter GST number",
//               label: "GST No",
//             },
//             {
//               name: "address",
//               placeholder: "Enter address",
//               label: "Address",
//             },
//             {
//               name: "organization_type",
//               label: "Organization Type",
//               type: "select",
//               options: [
//                 "Manufacturing",
//                 "Trading",
//                 "Hardware",
//                 "Software",
//                 "Agriculture",
//                 "Construction",
//                 "Retail",
//                 "Healthcare",
//                 "Education",
//                 "Monopoly",
//               ],
//             },
//           ].map(
//             ({
//               name,
//               placeholder,
//               label,
//               type = "text",
//               maxLength,
//               options,
//             }) => (
//               <div key={name} className="w-full max-w-[600px]">
//                 {type === "select" ? (
//                   <div className="relative w-full">
//                     <select
//                       className="w-full pr-10 pl-3 py-2 rounded-xl text-white placeholder-gray-300 bg-transparent border border-white focus:outline-none text-base appearance-none"
//                       {...register(name, {
//                         required: `${label} is required`,
//                       })}
//                     >
//                       <option value="" className="text-black">
//                         Select {label}
//                       </option>
//                       {options.map((opt) => (
//                         <option key={opt} value={opt} className="text-black">
//                           {opt}
//                         </option>
//                       ))}
//                     </select>
//                     <IoChevronDown className="absolute text-white transform -translate-y-1/2 pointer-events-none right-6 top-1/2" />
//                   </div>
//                 ) : (
//                   <input
//                     type={type}
//                     maxLength={maxLength}
//                     placeholder={placeholder}
//                     className="w-full px-3 py-2 rounded-xl text-white placeholder-gray-300 bg-transparent border border-white focus:outline-none text-base"
//                     {...register(name, { required: `${label} is required` })}
//                   />
//                 )}
//                 {errors[name] && (
//                   <p className="text-xs text-red-500 mt-1">
//                     {errors[name].message}
//                   </p>
//                 )}
//               </div>
//             ),
//           )}
//           <h3 className="w-full text-left text-[15px] text-white font-semibold pt-1">
//             Contact Details <span className="text-red-500">*</span>
//           </h3>
//           {[
//             {
//               name: "admin_name",
//               placeholder: "Enter admin name",
//               label: "Admin Name",
//             },
//             {
//               name: "email",
//               placeholder: "Enter email",
//               label: "Email",
//               type: "email",
//             },
//             {
//               name: "phone_no",
//               placeholder: "Enter phone number",
//               label: "Phone Number",
//               type: "tel",
//             },
//           ].map(({ name, placeholder, label, type = "text", maxLength }) => (
//             <div key={name} className="w-full max-w-[600px]">
//               <input
//                 type={type}
//                 maxLength={maxLength}
//                 placeholder={placeholder}
//                 className="w-full px-3 py-2 rounded-xl text-white placeholder-gray-300 bg-transparent border border-white focus:outline-none text-base"
//                 {...register(name, { required: `${label} is required` })}
//               />
//               {errors[name] && (
//                 <p className="text-xs text-red-500 mt-1">
//                   {errors[name].message}
//                 </p>
//               )}
//             </div>
//           ))}
//           <button
//             type="submit"
//             disabled={isLoading}
//             className={`w-full max-w-[600px] py-3 text-xl font-bold rounded-xl flex items-center justify-center transition ${
//               isLoading
//                 ? "bg-gray-500 cursor-not-allowed"
//                 : "bg-[#00D1D1] hover:bg-cyan"
//             }`}
//           >
//             {isLoading ? "Submitting..." : "Submit"}
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// };
// export default OnbardOrgnaisationForm;
