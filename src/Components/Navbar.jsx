import React, { useState } from "react";
import {
  FaHome,
  FaCog,
  FaBars,
  FaArrowLeft,
  FaChevronLeft,
} from "react-icons/fa";
import { FaBell } from "react-icons/fa";
import { IoMdLogOut } from "react-icons/io";
import { useNavigate, useLocation } from "react-router-dom";
import { staticNotifications } from "../data/staticNotifications";
import NotificationSidebar from "./common/NotificationSidebar";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { FaChevronDown } from "react-icons/fa";

const NavbarPage = ({ selectedDate, setSelectedDate }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const role = sessionStorage.getItem("role");

  const activeAlertCount = staticNotifications.filter(
    (n) => n.status === "ACTIVE",
  ).length;

  const handleHomeClick = () => {
    if (role === "admin") {
      navigate("/adminDashboard");
      navigate("/userDashboard");
    } else {
      navigate("/");
    }
  };

  const handleNotificationClick = () => {
    setIsNotificationOpen(true);
  };

  const handleCloseNotifications = () => {
    setIsNotificationOpen(false);
  };

  const handleBack = () => {
    navigate(-1); // Goes back one step in the history stack
  };

  const handleLogoutClick = () => {
    // Clear all auth/session/local storage data
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("userId");
    sessionStorage.removeItem("role");

    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("role");
    navigate("/");
  };

  return (
    <>
      {/* Navbar */}
      <nav
        className="
        w-full
       

        bg-transparent
        text-white

        px-[1.5vw]
        lg:px-[1.5vw]

        py-[1.5vh]

        flex
        justify-between
        items-center

        relative

        border-b
        border-[#ABABAB]
      "
      >
        <div className="z-10 flex items-center gap-[1vw]">
          {/* Back Button Desktop */}
          <button
            onClick={handleBack}
            className="
            hidden
            lg:flex

            w-[35px]
            h-[35px]

            xl:w-[2.4vw]
            xl:h-[2.4vw]

            border
            border-white

            bg-[#276C8580]

            rounded-full

            items-center
            justify-center

            hover:bg-[#00D1D1]
            transition
          "
          >
            <FaChevronLeft className="text-[1.5vw]" />
          </button>

          {/* Hamburger Mobile */}
          <button
            className="
            lg:hidden

            w-[40px]
            h-[40px]

            border
            border-white

            bg-[#276C8580]

            rounded-full

            flex
            items-center
            justify-center

            hover:bg-[#00D1D1]
            transition
          "
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          >
            <FaBars className="text-xl" />
          </button>
        </div>

        {/* Center Title */}
        <div
          className="
          absolute
          left-1/2
          -translate-x-1/2

          font-bold

          text-base
          sm:text-lg
          lg:text-[1.5vw]

          whitespace-nowrap
        "
        >
          Power Sense
        </div>

        {/* Right Side — desktop only; mobile uses sidebar */}
        <div className="z-10 hidden lg:flex items-center gap-[0.8vw]">
          {role === "admin" && (
            <button
              onClick={handleNotificationClick}
              className="
      relative
      w-[40px]
      h-[40px]
      lg:w-[35px]
      lg:h-[35px]
      xl:w-[2.4vw]
      xl:h-[2.4vw]
      border
      border-white
      bg-[#276C8580]
      rounded-full
      flex
      items-center
      justify-center
      hover:bg-[#00D1D1]
      transition
    "
            >
              <FaBell className="text-base xl:text-[1.5vw]" />

              {activeAlertCount > 0 && (
                <span
                  className="
          absolute -top-[3px] -right-[4px]
          min-w-[0.9vw] h-[0.9vw]
          px-[4px]
          flex items-center justify-center
          rounded-full
          bg-[#FF4D4D]
          text-white text-[10px] font-bold
          border border-[#060D1A]
        "
                >
                  {/* {activeAlertCount} */}
                </span>
              )}
            </button>
          )}
          {/* Home */}
          <button
            onClick={handleHomeClick}
            className="
            w-[40px]
            h-[40px]

            lg:w-[35px]
            lg:h-[35px]

            
            xl:w-[2.4vw]
            xl:h-[2.4vw]
            border
            border-white

            bg-[#276C8580]

            rounded-full

            flex
            items-center
            justify-center

            hover:bg-[#00D1D1]
            transition
          "
          >
            <FaHome className="text-[1.5vw]" />
          </button>

          {/* Logout */}
          <button
            onClick={handleLogoutClick}
            className="
            w-[40px]
            h-[40px]

            lg:w-[35px]
            lg:h-[35px]

            xl:w-[2.4vw]
            xl:h-[2.4vw]

            border
            border-white

            bg-[#276C8580]

            rounded-full

            flex
            items-center
            justify-center

            hover:bg-[#00D1D1]
            transition
          "
          >
            <IoMdLogOut className="text-[1.5vw]" />
          </button>
        </div>
      </nav>

      {/* Mobile Sidebar */}
      {isSidebarOpen && (
        <>
          {/* Overlay */}
          <div
            className="fixed inset-0 bg-black/50 z-40 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />

          {/* Sidebar */}
          <div
            className="
            fixed
            top-0
            left-0

            w-[75vw]
            max-w-[280px]
            h-screen

            bg-[#06112D]

            border-r
            border-[#ABABAB]

            text-white

            shadow-xl

            z-50

            p-[4vw]

            flex
            flex-col
            gap-[2vh]
          "
          >
            {/* Close Button */}
            <button
              className="
              self-end
              text-[24px]
              font-bold
              hover:text-red-500
            "
              onClick={() => setIsSidebarOpen(false)}
            >
              ×
            </button>

            {/* Back — mobile */}
            <button
              onClick={() => {
                handleBack();
                setIsSidebarOpen(false);
              }}
              className="
              flex
              items-center
              gap-3
              p-3
              rounded-lg
              text-base
              font-medium
              hover:bg-[#00D1D133]
              transition
            "
            >
              <FaChevronLeft className="text-lg shrink-0" />
              <span>Back</span>
            </button>

            {/* Home */}
            <button
              onClick={() => {
                handleHomeClick();
                setIsSidebarOpen(false);
              }}
              className="
              flex
              items-center
              gap-3

              p-3

              rounded-lg

              text-base
              font-medium

              hover:bg-[#00D1D133]

              transition
            "
            >
              <FaHome className="text-lg shrink-0" />
              <span>Home</span>
            </button>

            {/* Notifications — admin only */}
            {role === "admin" && (
              <button
                onClick={() => {
                  handleNotificationClick();
                  setIsSidebarOpen(false);
                }}
                className="
              flex
              items-center
              gap-3
              p-3
              rounded-lg
              text-base
              font-medium
              hover:bg-[#00D1D133]
              transition
              w-full
            "
              >
                <FaBell className="text-lg shrink-0" />
                <span>Notifications</span>
                {activeAlertCount > 0 && (
                  <span className="ml-auto min-w-[20px] h-[20px] px-[6px] flex items-center justify-center rounded-full bg-[#FF4D4D] text-[11px] font-bold">
                    {activeAlertCount}
                  </span>
                )}
              </button>
            )}

            {/* Settings */}
            <button
              className="
              flex
              items-center
              gap-3

              p-3

              rounded-lg

              text-base
              font-medium

              hover:bg-[#00D1D133]

              transition
            "
            >
              <FaCog className="text-lg shrink-0" />
              <span>Settings</span>
            </button>

            {/* Logout */}
            <button
              onClick={() => {
                handleLogoutClick();
                setIsSidebarOpen(false);
              }}
              className="
              flex
              items-center
              gap-3

              p-3

              rounded-lg

              text-base
              font-medium

              hover:bg-[#00D1D133]

              transition
            "
            >
              <IoMdLogOut className="text-lg shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </>
      )}

      <NotificationSidebar
        isOpen={isNotificationOpen}
        onClose={handleCloseNotifications}
      />
    </>
  );
};

export default NavbarPage;

// import React, { useState } from "react";
// import {
//   FaHome,
//   FaCog,
//   FaBars,
//   FaArrowLeft,
//   FaChevronLeft,
// } from "react-icons/fa";

// import { IoMdLogOut } from "react-icons/io";
// import { useNavigate, useLocation } from "react-router-dom";
// import DatePicker from "react-datepicker";
// import "react-datepicker/dist/react-datepicker.css";
// import { FaChevronDown } from "react-icons/fa";

// const NavbarPage = ({ selectedDate, setSelectedDate }) => {
//   const [isSidebarOpen, setIsSidebarOpen] = useState(false);
//   const navigate = useNavigate();
//   const location = useLocation();

//   const handleHomeClick = () => {
//     const role = sessionStorage.getItem("role");

//     if (role === "admin") {
//       navigate("/adminDashboard");
//     } else if (role === "user") {
//       navigate("/userDashboard");
//     } else {
//       // fallback if role is not recognized or not set
//       navigate("/");
//     }
//   };

//   const handleBack = () => {
//     navigate(-1); // Goes back one step in the history stack
//   };

//   const handleLogoutClick = () => {
//     // Clear all auth/session/local storage data
//     sessionStorage.removeItem("token");
//     sessionStorage.removeItem("userId");
//     sessionStorage.removeItem("role");

//     localStorage.removeItem("token");
//     localStorage.removeItem("userId");
//     localStorage.removeItem("role");
//     navigate("/");
//   };

//   return (
//     <>
//       {/* Navbar */}
//       <nav
//         className="
//         w-full

//         bg-transparent
//         text-white

//         px-[1.5vw]
//         lg:px-[1.5vw]

//         py-[1.5vh]

//         flex
//         justify-between
//         items-center

//         relative

//         border-b
//         border-[#ABABAB]
//       "
//       >
//         {/* Left Side */}
//         <div className="z-10 flex items-center gap-[1vw]">
//           {/* Back Button Desktop */}
//           <button
//             onClick={handleBack}
//             className="
//             hidden
//             lg:flex

//             w-[35px]
//             h-[35px]

//             xl:w-[2.4vw]
//             xl:h-[2.4vw]

//             border
//             border-white

//             bg-[#276C8580]

//             rounded-full

//             items-center
//             justify-center

//             hover:bg-[#00D1D1]
//             transition
//           "
//           >
//             <FaChevronLeft className="text-[1.5vw]" />
//           </button>

//           {/* Hamburger Mobile */}
//           <button
//             className="
//             lg:hidden

//             w-[40px]
//             h-[40px]

//             border
//             border-white

//             bg-[#276C8580]

//             rounded-full

//             flex
//             items-center
//             justify-center

//             hover:bg-[#00D1D1]
//             transition
//           "
//             onClick={() => setIsSidebarOpen(!isSidebarOpen)}
//           >
//             <FaBars className="text-[1.5vw]" />
//           </button>
//         </div>

//         {/* Center Title */}
//         <div
//           className="
//           absolute
//           left-1/2
//           -translate-x-1/2

//           font-bold

//           text-[14px]
//           sm:text-[16px]
//           md:text-[18px]
//           lg:text-[1.5vw]

//           whitespace-nowrap
//         "
//         >
//           Current & Power Monitoring
//         </div>

//         {/* Right Side */}
//         <div className="z-10 flex items-center gap-[0.8vw]">
//           {/* Home */}
//           <button
//             onClick={handleHomeClick}
//             className="
//             w-[40px]
//             h-[40px]

//             lg:w-[35px]
//             lg:h-[35px]

//             xl:w-[2.4vw]
//             xl:h-[2.4vw]
//             border
//             border-white

//             bg-[#276C8580]

//             rounded-full

//             flex
//             items-center
//             justify-center

//             hover:bg-[#00D1D1]
//             transition
//           "
//           >
//             <FaHome className="text-[1.5vw]" />
//           </button>

//           {/* Logout */}
//           <button
//             onClick={handleLogoutClick}
//             className="
//             w-[40px]
//             h-[40px]

//             lg:w-[35px]
//             lg:h-[35px]

//             xl:w-[2.4vw]
//             xl:h-[2.4vw]

//             border
//             border-white

//             bg-[#276C8580]

//             rounded-full

//             flex
//             items-center
//             justify-center

//             hover:bg-[#00D1D1]
//             transition
//           "
//           >
//             <IoMdLogOut className="text-[1.5vw]" />
//           </button>
//         </div>
//       </nav>

//       {/* Mobile Sidebar */}
//       {isSidebarOpen && (
//         <>
//           {/* Overlay */}
//           <div
//             className="fixed inset-0 bg-black/50 z-40 lg:hidden"
//             onClick={() => setIsSidebarOpen(false)}
//           />

//           {/* Sidebar */}
//           <div
//             className="
//             fixed
//             top-0
//             left-0

//             w-[75vw]
//             max-w-[280px]
//             h-screen

//             bg-[#06112D]

//             border-r
//             border-[#ABABAB]

//             text-white

//             shadow-xl

//             z-50

//             p-[4vw]

//             flex
//             flex-col
//             gap-[2vh]
//           "
//           >
//             {/* Close Button */}
//             <button
//               className="
//               self-end
//               text-[24px]
//               font-bold
//               hover:text-red-500
//             "
//               onClick={() => setIsSidebarOpen(false)}
//             >
//               ×
//             </button>

//             {/* Home */}
//             <button
//               onClick={() => {
//                 handleHomeClick();
//                 setIsSidebarOpen(false);
//               }}
//               className="
//               flex
//               items-center
//               gap-3

//               p-3

//               rounded-lg

//               text-base
// font-medium

//               hover:bg-[#00D1D133]

//               transition
//             "
//             >
//               <FaHome />
//               <span>Home</span>
//             </button>

//             {/* Settings */}
//             <button
//               className="
//               flex
//               items-center
//               gap-3

//               p-3

//               rounded-lg

//               // text-base


//               hover:bg-[#00D1D133]

//               transition
//             "
//             >
//               <FaCog />
//               <span>Settings</span>
//             </button>

//             {/* Logout */}
//             <button
//               onClick={() => {
//                 handleLogoutClick();
//                 setIsSidebarOpen(false);
//               }}
//               className="
//               flex
//               items-center
//               gap-3

//               p-3

//               rounded-lg

//               text-base
// font - medium;

//               hover:bg-[#00D1D133]

//               transition
//             "
//             >
//               <IoMdLogOut />
//               <span>Logout</span>
//             </button>
//           </div>
//         </>
//       )}
//     </>
//   );
// };

// export default NavbarPage;
