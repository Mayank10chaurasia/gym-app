import React from "react";

export default function Button({
  children,
  onClick,
  type = "button",
  className = "",
  ...props
}) {
  return (
    <button
      {...props}
      type={type}
      onClick={onClick}
      className={`min-h-[42px] px-4 py-2.5 ${/\bbg-/.test(className) ? "" : "bg-primaryAccent hover:bg-primaryAccentDark"} text-white rounded transition ${className}`}
    >
      {children}
    </button>
  );
}
