import React from "react";

const pulse = "animate-pulse bg-white/10 rounded";

export const StatsSkeleton = ({ count = 2 }) => (
  <div className="flex flex-col sm:flex-row gap-2 lg:gap-[0.5vw]">
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className={`flex-1 ${pulse} h-14 lg:h-auto lg:rounded-[0.5vw] lg:px-[1vw] lg:py-[1vh]`}
      />
    ))}
  </div>
);

export const StatsSkeletonGrid = ({ count = 3 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className={`${pulse} h-16 lg:h-20 rounded-lg`} />
    ))}
  </div>
);

export const CardGridSkeleton = ({ count = 6, cols = "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" }) => (
  <div className={`grid ${cols} gap-3 lg:gap-[0.8vw]`}>
    {Array.from({ length: count }).map((_, i) => (
      <div
        key={i}
        className={`${pulse} h-20 lg:h-[9vh] lg:rounded-[0.4vw]`}
      />
    ))}
  </div>
);

export const OrgCardSkeleton = ({ count = 8 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
    {Array.from({ length: count }).map((_, i) => (
      <div key={i} className={`${pulse} h-44 rounded-xl`} />
    ))}
  </div>
);

export const TableSkeleton = ({ rows = 5, cols = 2 }) => (
  <div className="space-y-2">
    <div className={`${pulse} h-10 w-full`} />
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className={`${pulse} h-12 w-full`} />
    ))}
  </div>
);

export const PageContentSkeleton = ({ variant = "dashboard" }) => {
  if (variant === "org") {
    return (
      <div className="flex flex-col gap-4 lg:gap-[2vh] animate-pulse">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 lg:w-[3vw] lg:h-[3vw] rounded-full bg-white/10" />
            <div className="space-y-2">
              <div className="h-5 w-40 bg-white/10 rounded" />
              <div className="h-4 w-28 bg-white/10 rounded" />
            </div>
          </div>
          <div className="flex gap-3 sm:ml-auto">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 w-24 lg:w-[10vw] bg-white/10 rounded" />
            ))}
          </div>
        </div>
        <div className="flex-1 bg-white/5 rounded-xl p-4">
          <CardGridSkeleton count={6} cols="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 lg:gap-[2vh]">
      <StatsSkeleton />
      <div className="flex-[0.4] bg-white/5 rounded-xl p-3 lg:p-[1vh] lg:rounded-[0.6vw]">
        <CardGridSkeleton />
      </div>
      <div className="flex-[0.6] bg-white/5 rounded-xl p-3 lg:p-[1vh] lg:rounded-[0.6vw]">
        <TableSkeleton />
      </div>
    </div>
  );
};

export default PageContentSkeleton;
