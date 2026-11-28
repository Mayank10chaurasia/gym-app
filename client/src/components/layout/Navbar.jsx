import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const navLinks = [
    { to: "/", label: "Home" },
    { to: "/about", label: "About Us" },
    { to: "/login", label: "Login" },
  ];

  const linkStyle = ({ isActive }) =>
    `font-body text-base font-semibold tracking-wide transition-colors duration-200 ${
      isActive ? "text-[#F97316]" : "text-gray-300 hover:text-[#F97316]"
    }`;

  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-black/20 backdrop-blur-sm border-b border-white/10">
      <div className="w-full px-6 sm:px-8 lg:px-10">
        <div className="flex items-center justify-between h-20">
          {/* Logo and Brand */}
          <Link
            to="/"
            className="flex items-center gap-3 shrink-0"
            onClick={() => setOpen(false)}
          >
            <img
              src="/images/favicon.png"
              alt="IRON HOUSE logo"
              className="h-14 w-14 sm:h-16 sm:w-16 object-contain"
            />

            <span className="font-heading text-xl sm:text-2xl font-bold tracking-wide whitespace-nowrap">
              <span className="text-white">IRON </span>
              <span className="text-[#F97316]">HOUSE</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === "/"}
                className={linkStyle}
              >
                {link.label}
              </NavLink>
            ))}

            {/* Register Button */}
            <Link
              to="/register"
              className="font-body text-base font-semibold bg-[#F97316] text-white px-7 py-2.5 rounded-md border border-[#FB923C]/40 shadow-sm shadow-orange-500/10 hover:bg-[#EA580C] hover:shadow-md hover:shadow-orange-500/20 hover:-translate-y-0.5 transition-all duration-200"
            >
              Register
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            className="md:hidden text-white p-2"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {open && (
        <div className="md:hidden bg-[#171717] border-t border-[#333333] px-6 py-4 space-y-4">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={linkStyle}
              onClick={() => setOpen(false)}
            >
              <span className="block py-2">{link.label}</span>
            </NavLink>
          ))}

          {/* Mobile Register Button */}
          <Link
            to="/register"
            onClick={() => setOpen(false)}
            className="block text-center font-body text-base font-semibold bg-[#F97316] text-white py-3 rounded-md border border-[#FB923C]/40 hover:bg-[#EA580C] transition-all duration-200"
          >
            Register
          </Link>
        </div>
      )}
    </nav>
  );
}
