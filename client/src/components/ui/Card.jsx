import React from "react";

export default function Card({ title, children, className = "" }) {
  return (
    <div className={`p-4 bg-[#1C1F24] rounded shadow border border-[#30343B] ${className}`}>
      {title && (
        <h3 className="text-lg font-semibold text-[#F5F5F5] mb-2">{title}</h3>
      )}
      {children}
    </div>
  );
}
