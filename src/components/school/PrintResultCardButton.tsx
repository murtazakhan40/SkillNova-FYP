"use client";

import React from "react";
import { Printer } from "lucide-react";

export function PrintResultCardButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="no-print btn-primary"
    >
      <Printer className="w-4 h-4" />
      <span>Print Result Card</span>
    </button>
  );
}
