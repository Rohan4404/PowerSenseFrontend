import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { forgotPassword } from "../api/Service"; // Make sure the path is correct
import toast from "react-hot-toast";

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await forgotPassword(email); // Using your export function
      if (response.success || response.message) {
        toast.success("Reset otp sent to your email.");
        setEmail(""); // Clear the input
        navigate("/resetPassword");
      } else {
        toast.error("Failed to send reset link.");
      }
    } catch (error) {
      console.error("Error:", error.message);
      alert(error.message || "Something went wrong. Please try again.");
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
            "linear-gradient(120deg, #050C1A 13.46%, rgba(15,22,36,0.8) 26.44%, rgba(18,28,48,1) 68.27%, #050C1A 91.35%)",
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
            Forgot Password
          </h2>

          <p
            className="
            text-white/80
            mt-[1vh]

            text-[15px]
            sm:text-[16px]
            md:text-[18px]
            lg:text-[1.1vw]

            text-center
          "
          >
            Enter your registered email to receive OTP
          </p>
        </div>

        {/* Form */}
        <form
          onSubmit={handleForgotPassword}
          className="mt-[4vh] flex flex-col gap-[2vh]"
        >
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
            {isLoading ? "Sending..." : "Send OTP"}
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

export default ForgotPasswordPage;
