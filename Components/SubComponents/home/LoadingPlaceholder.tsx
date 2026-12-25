"use client";
import React from "react";

interface LoadingCardPlaceholderProps {
  type?: "solution" | "blog";
  height?: number | string;
  className?: string;
  style?: React.CSSProperties;
}

const LoadingCardPlaceholder: React.FC<LoadingCardPlaceholderProps> = ({
  type = "solution",
  height,
  className = "",
  style = {},
}) => {
  if (type === "blog") {
    return (
      <div
        className={`bg-soft rounded-xl overflow-hidden flex flex-col animate-pulse-slow ${className}`}
        style={{ height: height || 400, ...style }}
      >
        {/* Placeholder Image */}
        <div className="h-48 bg-soft shrink-0"></div>

        {/* Placeholder Text */}
        <div className="p-6 grow space-y-4">
          <div className="h-4 bg-neutral-700 w-1/3 rounded"></div>
          <div className="h-6 bg-neutral-600 w-full rounded"></div>
          <div className="h-6 bg-neutral-600 w-5/6 rounded"></div>
          <div className="h-4 bg-neutral-700 w-full rounded"></div>
          <div className="h-4 bg-neutral-700 w-4/5 rounded"></div>
          <div className="h-4 bg-neutral-700 w-1/2 rounded"></div>
        </div>
      </div>
    );
  }

  // Default: solution placeholder
  return (
    <div
      className={`bg-soft border border-soft rounded-xl p-8 md:p-10 flex flex-col animate-pulse ${className}`}
      style={{ height: height || 310, ...style }}
    >
      {/* Title Placeholder */}
      <div className="h-7 bg-soft w-3/4 rounded mb-5"></div>

      {/* Bullet/Description Placeholder */}
      <div className="space-y-3">
        <div className="h-4 bg-soft w-full rounded"></div>
        <div className="h-4 bg-soft w-11/12 rounded"></div>
        <div className="h-4 bg-soft w-4/5 rounded"></div>
      </div>
    </div>
  );
};

export default LoadingCardPlaceholder;
