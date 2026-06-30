import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../api/Service";
import { Link } from "react-router-dom";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { jwtDecode } from "jwt-decode";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const LoginPage = () => {
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  // Cleanup toast on unmount
  useEffect(() => {
    return () => {
      toast.dismiss();
    };
  }, []);

  // Load saved emailOrPhone and handle redirect if token is found
  useEffect(() => {
    const savedValue = localStorage.getItem("savedEmailOrPhone");
    if (savedValue) {
      setEmailOrPhone(savedValue);
      setRememberMe(true);
    }

    const token =
      localStorage.getItem("token") || sessionStorage.getItem("token");
    if (token) {
      try {
        const decodedToken = jwtDecode(token);
        const role = decodedToken.role;
        if (role === "admin") {
          navigate("/adminDashboard");
          return;
        } else if (role === "manager") {
          navigate("/superAdminDashboard");
          // navigate("/orgnaisationPage");
          return;
        }
      } catch (err) {
        localStorage.removeItem("token");
        sessionStorage.removeItem("token");
      }
    }
  }, [navigate]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await loginUser({ emailOrPhone, password });

      if (response.success === true && response.token) {
        const decodedToken = jwtDecode(response.token);
        const userId = decodedToken.id || decodedToken.userId;
        const role = decodedToken.role;

        const userID = response.user.user_id;
        const clientId = response.user.client_id;

        sessionStorage.setItem("userId", userId);
        sessionStorage.setItem("role", role);
        sessionStorage.setItem("userID", userID);
        sessionStorage.setItem("clientId", clientId);

        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem("token", response.token);
        storage.setItem("userId", userId);
        storage.setItem("role", role);

        if (rememberMe) {
          localStorage.setItem("savedEmailOrPhone", emailOrPhone);
        } else {
          localStorage.removeItem("savedEmailOrPhone");
        }

        toast.dismiss();
        toast.success("Login successful!", {
          position: "top-right",
          autoClose: 2000,
        });

        if (role === "admin") {
          navigate("/adminDashboard");
        } else if (role === "manager") {
          navigate("/superAdminDashboard");
          // navigate("/orgnaisationPage");
        } else {
          toast.error("Unknown role!", {
            position: "top-right",
            autoClose: 3000,
          });
        }
      } else {
        toast.dismiss();
        toast.error(response.error || "Login failed. Please try again.", {
          position: "top-right",
          autoClose: 3000,
        });
      }
    } catch (error) {
      const apiError = error.response?.data?.error;
      toast.dismiss();
      toast.error(apiError || "An unexpected error occurred.", {
        position: "top-right",
        autoClose: 3000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  //   return (
  //     <div
  //       className="
  //     relative z-10

  //     w-[92vw]
  //     sm:w-[80vw]
  //     md:w-[60vw]
  //     lg:w-[35%]
  //     xl:w-[35%]
  //     2xl:w-[35%]

  //     flex flex-col

  //     border border-[#ABABAB]

  //     rounded-[20px]
  //     lg:rounded-[1vw]

  //     px-[6vw]
  //     sm:px-[5vw]
  //     md:px-[4vw]
  //     lg:px-[3.5vw]

  //     py-[3vh]
  //   "
  //       style={{
  //         background:
  //           "linear-gradient(120deg, #050C1A 13.46%, rgba(15, 22, 36, 0.8) 26.44%, rgba(18, 28, 48, 1) 68.27%, #050C1A 91.35%)",
  //       }}
  //     >
  //       <ToastContainer />

  //       <div
  //         className="
  //         relative z-10
  //         w-[35%]
  //         2xl:w-[35%]
  //         xl:w-[35%]
  //         lg:w-[35%]
  //         md:w-[35%]
  //         sm:w-[35%]

  //         flex flex-col
  //         rounded-[1vw]
  //         border border-[#ABABAB]
  //         px-[3.5vw]
  //         py-[3vh]
  //       "
  //         style={{
  //           background:
  //             "linear-gradient(120deg, #050C1A 13.46%, rgba(15, 22, 36, 0.8) 26.44%, rgba(18, 28, 48, 1) 68.27%, #050C1A 91.35%)",
  //         }}
  //       >
  //         {/* Logo Section */}
  //         <div className="flex flex-col items-center">
  //           <img
  //             src="/psLogo.png"
  //             alt="Power Sense"
  //             className="
  //     w-[70px]
  //     h-[70px]
  //     sm:w-[80px]
  //     sm:h-[80px]
  //     lg:w-[4.5vw]
  //     lg:h-[4.5vw]
  //     object-contain
  //   "
  //           />

  //           <h1
  //   className="
  //     text-white
  //     font-bold
  //     leading-none
  //     mt-[1vh]

  //     text-[38px]
  //     sm:text-[44px]
  //     md:text-[48px]
  //     lg:text-[2.8vw]
  //   "
  // >
  //   Power <span className="text-[#00D1D1]">SENSE</span>
  // </h1>

  //           <h2
  //   className="
  //     text-white
  //     font-bold
  //     mt-[4vh]

  //     text-[30px]
  //     sm:text-[34px]
  //     md:text-[38px]
  //     lg:text-[2vw]
  //   "
  // >
  //   Welcome
  // </h2>

  //           <p
  //   className="
  //     text-white/80
  //     mt-[1vh]

  //     text-[15px]
  //     sm:text-[16px]
  //     md:text-[18px]
  //     lg:text-[1.2vw]

  //     text-center
  //   "
  // >
  //   Login your account as an admin
  // </p>
  //         </div>

  //         {/* Form */}
  //         <form
  //           onSubmit={handleLogin}
  //           className="mt-[4vh] flex flex-col gap-[2vh]"
  //         >
  //           {/* Email */}
  //           <div>
  //             <label
  //               className="
  //               block
  //               text-white
  //               mb-[0.8vh]
  //               text-[1vw]
  //               md:text-[1vw]
  //               sm:text-[1vw]
  //             "
  //             >
  //               Email Address
  //             </label>

  //             <input
  //               type="text"
  //               placeholder="Enter your email id"
  //               value={emailOrPhone}
  //               onChange={(e) => setEmailOrPhone(e.target.value)}
  //               disabled={isLoading}
  //               className="
  //               w-full
  //               h-[5.5vh]
  //               rounded-[0.5vw]
  //               border border-white/30
  //               bg-transparent
  //               px-[1vw]
  //               text-white
  //               text-[0.85vw]
  //               placeholder:text-white/50
  //               focus:outline-none
  //               focus:border-[#00D1D1]
  //             "
  //             />
  //           </div>

  //           {/* Password */}
  //           <div>
  //             <label
  //               className="
  //               block
  //               text-white
  //               mb-[0.8vh]
  //               text-[1vw]
  //               md:text-[1vw]
  //               sm:text-[1vw]
  //             "
  //             >
  //               Password
  //             </label>

  //             <div className="relative">
  //               <input
  //                 type={showPassword ? "text" : "password"}
  //                 placeholder="Enter your password"
  //                 value={password}
  //                 onChange={(e) => setPassword(e.target.value)}
  //                 disabled={isLoading}
  //                 className="
  //                 w-full
  //                 h-[5.5vh]
  //                 rounded-[0.5vw]
  //                 border border-white/30
  //                 bg-transparent
  //                 px-[1vw]
  //                 pr-[3vw]
  //                 text-white
  //                 text-[0.85vw]
  //                 placeholder:text-white/50
  //                 focus:outline-none
  //                 focus:border-[#00D1D1]
  //               "
  //               />

  //               <button
  //                 type="button"
  //                 onClick={() => setShowPassword(!showPassword)}
  //                 className="
  //                 absolute
  //                 right-[1vw]
  //                 top-1/2
  //                 -translate-y-1/2
  //                 text-white/70
  //               "
  //               >
  //                 {showPassword ? <FaEyeSlash /> : <FaEye />}
  //               </button>
  //             </div>
  //           </div>

  //           {/* Remember Me */}
  //           <div className="flex items-center justify-between mt-[1vh]">
  //             <label
  //               className="
  //               flex items-center
  //               text-white
  //               text-[0.8vw]
  //               md:text-[1vw]
  //               sm:text-[1vw]
  //               cursor-pointer
  //             "
  //             >
  //               <input
  //                 type="checkbox"
  //                 checked={rememberMe}
  //                 onChange={(e) => setRememberMe(e.target.checked)}
  //                 className="mr-[0.5vw] accent-cyan-400"
  //               />
  //               Remember Me
  //             </label>

  //             <Link
  //               to="/forgetPassword"
  //               className="
  //               text-[#00D1D1]
  //               text-[0.8vw]
  //               md:text-[1vw]
  //               sm:text-[1vw]
  //               hover:underline
  //             "
  //             >
  //               Forgot Password?
  //             </Link>
  //           </div>

  //           {/* Login Button */}
  //           <button
  //             type="submit"
  //             disabled={isLoading}
  //             className="
  //             w-full
  //             h-[5.8vh]
  //             rounded-[0.5vw]
  //             font-semibold
  //             text-black
  //             text-[0.9vw]
  //             md:text-[1.3vw]
  //             sm:text-[2vw]
  //             bg-gradient-to-r
  //             from-[#40D4D0]
  //             to-[#10C2BD]
  //             hover:opacity-90
  //             transition-all
  //             mt-[1vh]
  //           "
  //           >
  //             {isLoading ? "Logging in..." : "Login"}
  //           </button>

  //           {/* Sign Up */}
  //           <p
  //             className="
  //             text-white
  //             text-start
  //             mt-[1vh]
  //             text-[0.8vw]
  //             md:text-[1vw]
  //             sm:text-[1vw]
  //           "
  //           >
  //             Don't have an account?{" "}
  //             <Link
  //               to="/register"
  //               className="text-[#00D1D1] font-semibold hover:underline"
  //             >
  //               Sign Up
  //             </Link>
  //           </p>
  //         </form>
  //       </div>
  //     </div>
  //   );

  return (
    <div
      className="
      w-screen
      min-h-screen
      flex
      items-center
      justify-center
      lg:justify-end
      px-[5vw]
      lg:px-[3vw]
      bg-cover
      bg-center
      bg-no-repeat
    "
      style={{
        backgroundImage: "url('/loginImg.png')",
      }}
    >
      <ToastContainer />

      <div
        className="
        relative z-10

        w-[92vw]
        sm:w-[80vw]
        md:w-[60vw]
        lg:w-[35%]

        flex flex-col

        border border-[#ABABAB]

        rounded-[20px]
        lg:rounded-[1vw]

        px-[6vw]
        sm:px-[5vw]
        md:px-[4vw]
        lg:px-[3.5vw]

        py-[3vh]
      "
        style={{
          background:
            "linear-gradient(120deg, #050C1A 13.46%, rgba(15, 22, 36, 0.8) 26.44%, rgba(18, 28, 48, 1) 68.27%, #050C1A 91.35%)",
        }}
      >
        {/* Logo */}
        <div className="flex flex-col items-center">
          <img
            src="/psLogo.png"
            alt="Power Sense"
            className="
            w-[70px]
            h-[70px]
            sm:w-[80px]
            sm:h-[80px]
            lg:w-[4.5vw]
            lg:h-[4.5vw]
            object-contain
          "
          />

          <h1
            className="
            text-white
            font-bold
            leading-none
            mt-[1vh]

            text-[38px]
            sm:text-[44px]
            md:text-[48px]
            lg:text-[2.8vw]
          "
          >
            Power <span className="text-[#00D1D1]">SENSE</span>
          </h1>

          <h2
            className="
            text-white
            font-bold
            mt-[4vh]

            text-[30px]
            sm:text-[34px]
            md:text-[38px]
            lg:text-[2vw]
          "
          >
            Welcome
          </h2>

          <p
            className="
            text-white/80
            mt-[1vh]

            text-[15px]
            sm:text-[16px]
            md:text-[18px]
            lg:text-[1.2vw]

            text-center
          "
          >
            Login your account as an admin
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleLogin}
          className="mt-[4vh] flex flex-col gap-[2vh]"
        >
          {/* Email */}
          <div>
            <label
              className="
              block
              text-white
              mb-[0.8vh]

              text-[14px]
              sm:text-[15px]
              md:text-[16px]
              lg:text-[1vw]
            "
            >
              Email Address
            </label>

            <input
              type="text"
              placeholder="Enter your email id"
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              disabled={isLoading}
              className="
              w-full

              h-[52px]
              sm:h-[54px]
              lg:h-[5.5vh]

              rounded-[12px]
              lg:rounded-[0.5vw]

              border border-white/30
              bg-transparent

              px-[12px]
              sm:px-[14px]
              lg:px-[1vw]

              text-white

              text-[14px]
              sm:text-[15px]
              md:text-[16px]
              lg:text-[1vw]

              placeholder:text-white/50

              focus:outline-none
              focus:border-[#00D1D1]
            "
            />
          </div>

          {/* Password */}
          <div>
            <label
              className="
              block
              text-white
              mb-[1vh]

              text-[14px]
              sm:text-[15px]
              md:text-[16px]
              lg:text-[1vw]
            "
            >
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="
                w-full

                h-[52px]
                sm:h-[54px]
                lg:h-[5.5vh]

                rounded-[12px]
                lg:rounded-[0.5vw]

                border border-white/30
                bg-transparent

                px-[12px]
                sm:px-[14px]
                lg:px-[1vw]

                pr-[45px]
                lg:pr-[3vw]

                text-white

                text-[14px]
                sm:text-[15px]
                md:text-[16px]
                lg:text-[1vw]

                placeholder:text-white/50

                focus:outline-none
                focus:border-[#00D1D1]
              "
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="
                absolute
                right-[14px]
                lg:right-[1vw]
                top-1/2
                -translate-y-1/2
                text-white/70
              "
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {/* Remember Me */}
          <div className="flex items-center justify-between mt-[1vh]">
            <label
              className="
              flex items-center
              text-white

              text-[13px]
              sm:text-[14px]
              md:text-[15px]
              lg:text-[1vw]

              cursor-pointer
            "
            >
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="mr-2 accent-cyan-400"
              />
              Remember Me
            </label>

            <Link
              to="/forgetPassword"
              className="
              text-[#00D1D1]

              text-[13px]
              sm:text-[14px]
              md:text-[15px]
              lg:text-[1vw]

              hover:underline
            "
            >
              Forgot Password?
            </Link>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="
            w-full

            h-[54px]
            sm:h-[56px]
            lg:h-[5.8vh]

            rounded-[12px]
            lg:rounded-[0.5vw]

            text-[15px]
            sm:text-[16px]
            lg:text-[1.1vw]

            font-semibold
            text-black

            bg-gradient-to-r
            from-[#40D4D0]
            to-[#10C2BD]

            hover:opacity-90
            transition-all

            mt-[1vh]
          "
          >
            {isLoading ? "Logging in..." : "Login"}
          </button>

          {/* Footer */}
          <p
            className="
            text-white
            mt-[1vh]

            text-center
            lg:text-start

            text-[14px]
            sm:text-[15px]
            lg:text-[1vw]
          "
          >
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-[#00D1D1] font-semibold hover:underline"
            >
              Sign Up
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;

// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { loginUser } from "../api/Service";
// import { Link } from "react-router-dom";
// import { FaEye, FaEyeSlash } from "react-icons/fa";
// import { jwtDecode } from "jwt-decode";
// import { ToastContainer, toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// const LoginPage = () => {
//   const [emailOrPhone, setEmailOrPhone] = useState("");
//   const [password, setPassword] = useState("");
//   const [rememberMe, setRememberMe] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [showPassword, setShowPassword] = useState(false);
//   const navigate = useNavigate();

//   // Cleanup toast on unmount
//   useEffect(() => {
//     return () => {
//       toast.dismiss();
//     };
//   }, []);

//   // Load saved emailOrPhone and handle redirect if token is found
//   useEffect(() => {
//     const savedValue = localStorage.getItem("savedEmailOrPhone");
//     if (savedValue) {
//       setEmailOrPhone(savedValue);
//       setRememberMe(true);
//     }

//     const token =
//       localStorage.getItem("token") || sessionStorage.getItem("token");
//     if (token) {
//       try {
//         const decodedToken = jwtDecode(token);
//         const role = decodedToken.role;
//         if (role === "admin") {
//           navigate("/adminDashboard");
//           return;
//         } else if (role === "manager") {
//           navigate("/superAdminDashboard");
//           return;
//         }
//       } catch (err) {
//         localStorage.removeItem("token");
//         sessionStorage.removeItem("token");
//       }
//     }
//   }, [navigate]);

//   const handleLogin = async (e) => {
//     e.preventDefault();
//     setIsLoading(true);

//     try {
//       const response = await loginUser({ emailOrPhone, password });

//       if (response.success === true && response.token) {
//         const decodedToken = jwtDecode(response.token);
//         const userId = decodedToken.id || decodedToken.userId;
//         const role = decodedToken.role;

//         const userID = response.user.user_id;
//         const clientId = response.user.client_id;

//         sessionStorage.setItem("userId", userId);
//         sessionStorage.setItem("role", role);
//         sessionStorage.setItem("userID", userID);
//         sessionStorage.setItem("clientId", clientId);

//         const storage = rememberMe ? localStorage : sessionStorage;
//         storage.setItem("token", response.token);
//         storage.setItem("userId", userId);
//         storage.setItem("role", role);

//         if (rememberMe) {
//           localStorage.setItem("savedEmailOrPhone", emailOrPhone);
//         } else {
//           localStorage.removeItem("savedEmailOrPhone");
//         }

//         toast.dismiss();
//         toast.success("Login successful!", {
//           position: "top-right",
//           autoClose: 2000,
//         });

//         if (role === "admin") {
//           navigate("/adminDashboard");
//         } else if (role === "manager") {
//           navigate("/superAdminDashboard");
//         } else {
//           toast.error("Unknown role!", {
//             position: "top-right",
//             autoClose: 3000,
//           });
//         }
//       } else {
//         toast.dismiss();
//         toast.error(response.error || "Login failed. Please try again.", {
//           position: "top-right",
//           autoClose: 3000,
//         });
//       }
//     } catch (error) {
//       const apiError = error.response?.data?.error;
//       toast.dismiss();
//       toast.error(apiError || "An unexpected error occurred.", {
//         position: "top-right",
//         autoClose: 3000,
//       });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   return (
//     <div className="flex flex-col w-screen h-screen overflow-hidden sm:flex-row">
//       <ToastContainer />
//       <div className="w-full sm:w-1/2 h-screen bg-[#393939] flex flex-col justify-center items-start sm:items-center text-white px-4 sm:px-0">
//         <div className="flex flex-col w-full sm:w-80">
//           <img
//             src="/psLogo.png"
//             alt="Power Sense Logo"
//             className="mb-0 w-[86px] h-[86px]"
//           />
//           <h1 className="text-[32px] sm:text-[48px] font-bold mb-6 text-white">
//             Power <span className="text-[#00D1D1]">Sense</span>
//           </h1>
//           <h1 className="text-[24px] sm:text-[32px] font-bold mb-1 text-white">
//             Login your account
//           </h1>
//           <p className="text-[16px] sm:text-[20px] mb-6">
//             Login your account as an admin
//           </p>

//           <form onSubmit={handleLogin}>
//             <input
//               type="text"
//               placeholder="Enter your email or phone number"
//               value={emailOrPhone}
//               onChange={(e) => setEmailOrPhone(e.target.value)}
//               className="w-full p-3 mb-4 rounded bg-transparent text-white placeholder-gray-400 border border-white focus:ring-2 focus:ring-[#00D1D1]"
//               required
//               disabled={isLoading}
//             />

//             <div className="relative w-full mb-4">
//               <input
//                 type={showPassword ? "text" : "password"}
//                 placeholder="Enter your password"
//                 value={password}
//                 onChange={(e) => setPassword(e.target.value)}
//                 className="w-full p-3 pr-10 rounded bg-transparent text-white placeholder-gray-400 border border-white focus:ring-2 focus:ring-[#00D1D1] focus:outline-none"
//                 required
//                 disabled={isLoading}
//               />
//               <div
//                 onClick={() => setShowPassword((prev) => !prev)}
//                 className="absolute inset-y-0 right-3 flex items-center cursor-pointer text-gray-400 hover:text-[#00D1D1]"
//               >
//                 {showPassword ? <FaEyeSlash /> : <FaEye />}
//               </div>
//             </div>

//             <div className="flex flex-row items-center justify-between w-full mb-4">
//               <label className="flex items-center">
//                 <input
//                   type="checkbox"
//                   className="mr-2"
//                   checked={rememberMe}
//                   onChange={(e) => setRememberMe(e.target.checked)}
//                 />
//                 <span>Remember Me</span>
//               </label>
//               <Link
//                 to="forgetPassword"
//                 className="text-[#00D1D1] hover:underline text-sm"
//               >
//                 Forgot Password?
//               </Link>
//             </div>

//             <button
//               type="submit"
//               className="w-full p-3 bg-[#00D1D1] text-[#000000] font-semibold rounded hover:bg-cyan-500"
//               disabled={isLoading}
//             >
//               {isLoading ? "Logging in..." : "Login"}
//             </button>
//           </form>

//           <p className="mt-4">
//             Don't have an account?{" "}
//             <Link to="/register" className="text-[#00D1D1] hover:underline">
//               Sign Up
//             </Link>
//           </p>
//         </div>
//       </div>

//       <div className="hidden w-1/2 h-screen sm:block">
//         <img
//           src="/image-ps.jpg"
//           alt="Graph"
//           className="object-cover w-full h-full"
//         />
//       </div>
//     </div>
//   );
// };

// export default LoginPage;
