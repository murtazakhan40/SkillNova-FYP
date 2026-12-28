import React from "react";

export default function CoursesLoading() {
  return (
    <div
      role="status"
      aria-label="Loading courses"
      className="min-h-screen liquid-mesh-bg px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="h-28 rounded-3xl skeleton-shimmer" />
        <div className="h-14 rounded-2xl skeleton-shimmer" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="glass-card p-3 space-y-3">
              <div className="aspect-video rounded-2xl skeleton-shimmer" />
              <div className="h-4 w-3/4 rounded-lg skeleton-shimmer" />
              <div className="h-3 w-full rounded-lg skeleton-shimmer" />
              <div className="h-8 w-1/3 rounded-xl skeleton-shimmer ml-auto" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
