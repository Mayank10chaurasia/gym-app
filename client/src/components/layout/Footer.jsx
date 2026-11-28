import React from "react";
import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="w-full bg-[#111111] border-t border-[#333333] text-white">
      <div className="w-full px-6 sm:px-8 lg:px-10 py-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Logo and Brand Name */}
          <Link
            to="/"
            className="flex items-center gap-2 transition-opacity duration-200 hover:opacity-90"
          >
            <img
              src="/images/favicon.png"
              alt="IRON HOUSE logo"
              className="h-10 w-10 sm:h-12 sm:w-12 object-contain"
            />

            <span className="font-heading text-lg sm:text-xl font-bold tracking-wide whitespace-nowrap">
              <span className="text-white">IRON </span>
              <span className="text-[#F97316]">HOUSE</span>
            </span>
          </Link>

          {/* Tagline */}
          <p className="font-body text-xs sm:text-sm text-gray-400">
            Train hard. Stay disciplined.
          </p>

          {/* Copyright */}
          <p className="font-body text-xs text-gray-500">
            © {new Date().getFullYear()} IRON HOUSE. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
