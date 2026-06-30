import React from "react";

const sizeMap = {
  sm: "w-6 h-6 border-2",
  md: "w-10 h-10 border-[3px]",
  lg: "w-12 h-12 border-4 lg:w-16 lg:h-16",
};

const LoadingSpinner = ({
  size = "md",
  message,
  className = "",
  fullScreen = false,
}) => {
  const content = (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div
        className={`${sizeMap[size]} border-[#19D3F3] border-t-transparent rounded-full animate-spin`}
      />
      {message && (
        <span className="mt-3 text-sm font-medium text-white/80 lg:text-base">
          {message}
        </span>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex flex-1 items-center justify-center min-h-[200px]">
        {content}
      </div>
    );
  }

  return content;
};

export default LoadingSpinner;
