import React from "react";

export default function GlobalLoading() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="min-h-screen liquid-mesh-bg px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="h-10 w-64 rounded-2xl skeleton-shimmer" />
        <div className="h-5 w-96 max-w-full rounded-xl skeleton-shimmer" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          <div className="h-56 rounded-3xl skeleton-shimmer" />
          <div className="h-56 rounded-3xl skeleton-shimmer" />
          <div className="h-56 rounded-3xl skeleton-shimmer" />
        </div>
      </div>
    </div>
  );
}
