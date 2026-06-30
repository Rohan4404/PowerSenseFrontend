import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import { apiURL3 } from "../api/Client"; // ✅ Correct base URL
import toast from "react-hot-toast";
import { FaEye, FaEyeSlash } from "react-icons/fa";
const ResetPassword = () => {
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axios.post(`${apiURL3}/reset-password`, {
        email,
        otp,
        newPassword,
      });

      if (response.data.success || response.data.message) {
        toast.success("Password has been reset successfully.");
        navigate("/"); // Redirect to login
      } else {
        toast.error("Failed to reset password.");
      }
    } catch (error) {
      console.error("Reset error:", error);
      toast.error(
        error.response?.data?.message ||
          "Something went wrong while resetting your password.",
      );
    } finally {
      setIsLoading(false);
    }
  };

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
      <div
        className="
        relative z-10

        w-[92vw]
        sm:w-[80vw]
        md:w-[60vw]
        lg:w-[35%]
        xl:w-[35%]

        border
        border-[#ABABAB]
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
            "linear-gradient(120deg,#050C1A 13.46%,rgba(15,22,36,.8) 26.44%,rgba(18,28,48,1) 68.27%,#050C1A 91.35%)",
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
            Reset Password
          </h2>

          <p
            className="
            text-white/80
            mt-[1vh]
            text-center

            text-[15px]
            sm:text-[16px]
            md:text-[18px]
            lg:text-[1.1vw]
          "
          >
            Enter your email, OTP and new password
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleResetPassword}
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
              lg:text-[1.1vw]
            "
            >
              Email Address
            </label>

            <input
              type="email"
              placeholder="Enter your email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              required
              className="
              w-full
              h-[52px]
              sm:h-[54px]
              lg:h-[5.5vh]

              rounded-[12px]
              lg:rounded-[0.5vw]

              border border-white/30
              bg-transparent

              px-[14px]
              lg:px-[1vw]

              text-white
              placeholder:text-white/50

              text-[14px]
              sm:text-[15px]
              md:text-[16px]
              lg:text-[1vw]

              focus:outline-none
              focus:border-[#00D1D1]
            "
            />
          </div>

          {/* OTP */}
          <div>
            <label
              className="
              block
              text-white
              mb-[0.8vh]

              text-[14px]
              sm:text-[15px]
              md:text-[16px]
              lg:text-[1.1vw]
            "
            >
              OTP
            </label>

            <input
              type="text"
              placeholder="Enter OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              disabled={isLoading}
              required
              className="
              w-full
              h-[52px]
              sm:h-[54px]
              lg:h-[5.5vh]

              rounded-[12px]
              lg:rounded-[0.5vw]

              border border-white/30
              bg-transparent

              px-[14px]
              lg:px-[1vw]

              text-white
              placeholder:text-white/50

              text-[14px]
              sm:text-[15px]
              md:text-[16px]
              lg:text-[1vw]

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
              mb-[0.8vh]

              text-[14px]
              sm:text-[15px]
              md:text-[16px]
              lg:text-[1.1vw]
            "
            >
              New Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                disabled={isLoading}
                required
                className="
                w-full
                h-[52px]
                sm:h-[54px]
                lg:h-[5.5vh]

                rounded-[12px]
                lg:rounded-[0.5vw]

                border border-white/30
                bg-transparent

                px-[14px]
                pr-[50px]
                lg:px-[1vw]

                text-white
                placeholder:text-white/50

                text-[14px]
                sm:text-[15px]
                md:text-[16px]
                lg:text-[1vw]

                focus:outline-none
                focus:border-[#00D1D1]
              "
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="
                absolute
                right-4
                top-1/2
                -translate-y-1/2

                text-white/60
                hover:text-[#00D1D1]
              "
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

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
            {isLoading ? "Resetting..." : "Reset Password"}
          </button>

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
            Remember your password?{" "}
            <Link
              to="/"
              className="text-[#00D1D1] font-semibold hover:underline"
            >
              Back to Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default ResetPassword;
