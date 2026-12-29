"use client";

import React from "react";

export function HeroHeadline() {
  return (
    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.12] text-white">
      <span className="inline-block">Learn Today.</span>{" "}
      <span className="inline-block mt-1 sm:mt-0 text-transparent bg-clip-text bg-gradient-to-r from-[#5EEAD4] via-[#FF6B5E] to-[#FFFFFF] font-black">
        Lead Tomorrow.
      </span>
    </h1>
  );
}
