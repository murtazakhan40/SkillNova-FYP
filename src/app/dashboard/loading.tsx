import React from "react";

export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="min-h-screen liquid-mesh-bg p-4 sm:p-6 lg:p-8"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-20 rounded-2xl skeleton-shimmer" />
          <div className="h-20 rounded-2xl skeleton-shimmer" />
          <div className="h-20 rounded-2xl skeleton-shimmer" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-48 rounded-3xl skeleton-shimmer" />
          <div className="h-48 rounded-3xl skeleton-shimmer" />
        </div>
        <div className="h-72 rounded-3xl skeleton-shimmer" />
      </div>
    </div>
  );
}
