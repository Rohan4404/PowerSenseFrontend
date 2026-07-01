import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { verifyOtp, signup } from "../api/Service";
import { Link } from "react-router-dom";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const RegisterPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpVisible, setOtpVisible] = useState(false);
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleVerify = async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      toast.error("Please enter your email address.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await signup(trimmedEmail);
      if (response.success) {
        toast.success("OTP sent successfully");
        setEmail(trimmedEmail);
        setOtpVisible(true);
      } else {
        toast.error(response?.error || "Failed to send OTP");
      }
    } catch (error) {
      toast.error(
        `Error sending OTP: ${error.message || "Something went wrong"}`,
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!otpVisible) {
      toast.error("Please verify your email/phone first.");
      return;
    }

    if (!otp) {
      toast.error("Please enter the OTP.");
      return;
    }

    if (!password || !password.trim()) {
      toast.error("Please enter a password.");
      return;
    }

    setIsLoading(true);
    try {
      const response = await verifyOtp({
        emailOrPhone: email.trim(),
        otp: otp.trim(),
        password: password.trim(),
      });

      if (response.success) {
        toast.success("Signup successful!");
        navigate("/");
      } else {
        toast.error(response?.error || "Signup failed");
      }
    } catch (error) {
      toast.error(`Signup error: ${error.message || "Something went wrong"}`);
    } finally {
      setIsLoading(false);
    }
  };

  // return (
  //   <div className="flex flex-col w-screen h-screen overflow-hidden sm:flex-row">
  //     <ToastContainer />
  //     <div className="w-full sm:w-1/2 h-screen bg-[#393939] flex flex-col justify-center items-start sm:items-center text-white px-4 sm:px-0">
  //       <div className="flex flex-col w-full sm:w-80">
  //         <img
  //           src="/psLogo.png"
  //           alt="Power Sense Logo"
  //           className="mb-0 w-[86px] h-[86px]"
  //         />
  //         <h1 className="text-[32px] sm:text-[48px] font-bold mb-6">
  //           Power <span className="text-[#00D1D1]">Sense</span>
  //         </h1>
  //         <h1 className="text-[24px] sm:text-[32px] font-bold mb-1">
  //           Create account
  //         </h1>
  //         <p className="text-[16px] sm:text-[20px] mb-6">
  //           Sign up a new account
  //         </p>

  //         <form onSubmit={handleRegister}>
  //           <div className="relative mb-4">
  //             <input
  //               type="text"
  //               placeholder="Email or phone of organization"
  //               value={email}
  //               onChange={(e) => setEmail(e.target.value)}
  //               className="w-full p-3 rounded bg-transparent text-white placeholder-gray-400 border border-white focus:ring-2 focus:ring-[#00D1D1] focus:outline-none"
  //               required
  //               disabled={isLoading || otpVisible}
  //             />
  //             {email && !otpVisible && (
  //               <button
  //                 type="button"
  //                 onClick={handleVerify}
  //                 className="absolute right-2 top-1/2 transform -translate-y-1/2 px-3 py-1 text-sm bg-[#00D1D1] text-black font-semibold hover:bg-cyan-500 rounded"
  //                 disabled={isLoading}
  //               >
  //                 Verify
  //               </button>
  //             )}
  //           </div>

  //           {otpVisible && (
  //             <input
  //               type="text"
  //               placeholder="Enter OTP"
  //               value={otp}
  //               onChange={(e) => setOtp(e.target.value)}
  //               className="w-full p-3 mb-4 rounded bg-transparent text-white placeholder-gray-400 border border-white focus:ring-2 focus:ring-[#00D1D1] focus:outline-none"
  //               required
  //             />
  //           )}

  //           <input
  //             type="password"
  //             placeholder="Password"
  //             value={password}
  //             onChange={(e) => setPassword(e.target.value)}
  //             className="w-full p-3 mb-4 rounded bg-transparent text-white placeholder-gray-400 border border-white focus:ring-2 focus:ring-[#00D1D1] focus:outline-none"
  //             required
  //             disabled={isLoading}
  //           />

  //           <button
  //             type="submit"
  //             className="w-full p-3 bg-[#00D1D1] text-black font-semibold rounded hover:bg-cyan-500"
  //             disabled={isLoading}
  //           >
  //             {isLoading ? "Signing up..." : "Sign Up"}
  //           </button>
  //         </form>

  //         <p className="mt-4">
  //           Already have an account?{" "}
  //           <Link to="/" className="text-[#00D1D1] hover:underline">
  //             Login
  //           </Link>
  //         </p>
  //       </div>
  //     </div>

  //     <div className="hidden w-1/2 h-screen sm:block">
  //       <img
  //         src="/image-ps.jpg"
  //         alt="Graph"
  //         className="object-cover w-full h-full"
  //       />
  //     </div>
  //   </div>
  // );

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
xl:w-[35%]
2xl:w-[35%]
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
        {/* Logo Section */}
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
            className="text-white font-bold leading-none mt-[1vh] text-[38px]
sm:text-[44px]
md:text-[48px]
lg:text-[2.8vw]"
          >
            Power <span className="text-[#00D1D1]">SENSE</span>
          </h1>

          <h2
            className="text-white font-bold mt-[4vh] text-[30px]
sm:text-[34px]
md:text-[38px]
lg:text-[2vw]"
          >
            Create Account
          </h2>

          <p
            className="text-white/80 mt-[1vh] text-[15px]
sm:text-[16px]
md:text-[18px]
lg:text-[1.2vw]
text-center"
          >
            Sign up a new account
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleRegister}
          className="mt-[4vh] flex flex-col gap-[2vh]"
        >
          {/* Email — step 1 only */}
          {!otpVisible && (
          <div>
            <label
              className="block text-white mb-[0.8vh] text-[14px]
sm:text-[15px]
md:text-[16px]
lg:text-[1vw]"
            >
              Email Address
            </label>

            <div className="relative">
              <input
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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

    pr-[90px]
    lg:pr-[7vw]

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

              {email.trim() && (
                <button
                  type="button"
                  onClick={handleVerify}
                  disabled={isLoading}
                  className="
                  absolute
                  right-[0.5vw]
                  top-1/2
                  -translate-y-1/2
                  h-[4vh]
                  px-[1vw]
                  rounded-[0.4vw]
                  bg-gradient-to-r
                  from-[#40D4D0]
                  to-[#10C2BD]
                  text-black
                  font-semibold
           text-[12px]
sm:text-[13px]
lg:text-[0.8vw]
                  hover:opacity-90
                "
                >
                  {isLoading ? "Sending..." : "Verify"}
                </button>
              )}
            </div>
          </div>
          )}

          {/* OTP + Password — step 2 after OTP sent */}
          {otpVisible && (
            <>
          <div>
            <label
              className="block text-white mb-[0.8vh] text-[14px]
sm:text-[15px]
md:text-[16px]
lg:text-[1vw]"
            >
              OTP
            </label>

              <input
                type="text"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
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
                required
              />
          </div>

          <div>
            <label
              className="block text-white mb-[0.8vh] text-[14px]
sm:text-[15px]
md:text-[16px]
lg:text-[1vw]"
            >
              Password
            </label>

            <input
              type="password"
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

    text-white

    text-[14px]
    sm:text-[15px]
    md:text-[16px]
    lg:text-[1vw]

    placeholder:text-white/50

    focus:outline-none
    focus:border-[#00D1D1]
  "
              required
            />
          </div>
            </>
          )}

          {/* Sign Up Button — step 2 only */}
          {otpVisible && (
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
            {isLoading ? "Signing up..." : "Sign Up"}
          </button>
          )}

          {otpVisible && (
            <button
              type="button"
              onClick={() => {
                setOtpVisible(false);
                setOtp("");
                setPassword("");
              }}
              disabled={isLoading}
              className="text-[#00D1D1] text-sm hover:underline text-center lg:text-start"
            >
              Change email
            </button>
          )}

          {/* Login Link */}
          <p
            className="text-white  mt-[1vh]
            text-center
lg:text-start

text-[14px]
sm:text-[15px]
lg:text-[1vw]"
          >
            Already have an account?{" "}
            <Link
              to="/"
              className="text-[#00D1D1] font-semibold hover:underline"
            >
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
