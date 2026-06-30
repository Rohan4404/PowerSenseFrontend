/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,html}", // adjust based on your folder structure
  ],
  theme: {
    extend: {
      keyframes: {
        notificationSlideIn: {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
        notificationFadeIn: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        "notification-slide-in": "notificationSlideIn 0.3s ease-out forwards",
        "notification-fade-in": "notificationFadeIn 0.3s ease-out forwards",
      },
    },
  },
  plugins: [],
};
