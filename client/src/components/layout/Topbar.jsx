import {useNotificationCount} from "../../hooks/useNotificationCount";
import {useApprovalAlerts} from "../../hooks/useApprovalAlerts";
import React, { useContext, useEffect, useRef, useState } from "react";
import { AuthContext } from "../../context/AuthContext";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Bell,
  ChevronDown,
  BarChart2,
  LogOut,
  Settings,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

const PAGE_TITLES = {
  "/admin/dashboard": "Dashboard",
  "/admin/members": "Members",
  "/admin/trainers": "Trainers",
  "/admin/approvals": "Approvals",
  "/admin/membership-plans": "Membership Plans",
  "/admin/workouts": "Workouts",
  "/admin/diet-plans": "Diet Plans",
  "/admin/attendance": "Attendance",
  "/admin/salaries": "Trainer Salaries",
  "/admin/payments": "Payments",
  "/admin/reports": "Reports",
  "/admin/notifications": "Notifications",
  "/admin/enquiries": "Enquiries",
  "/admin/settings": "Settings",
  "/admin/memberships": "Memberships",
  "/trainer/members": "My Members",
  "/trainer/workouts": "Workouts",
  "/trainer/diet-plans": "Diet Plans",
  "/trainer/attendance": "Attendance",
  "/trainer/progress": "Progress",
  "/trainer/salary": "My Salary",
  "/admin/profile": "My Profile",
  "/trainer/my-attendance": "My Attendance",
  "/trainer/calculators": "Fitness Calculators",
  "/member/calculators": "Fitness Calculators",
  "/trainer/messages": "Messages",
  "/member/messages": "Messages",
  "/trainer/profile": "My Profile",
  "/member/trainer": "My Trainer",
  "/member/workouts": "My Workouts",
  "/member/diet-plans": "My Diet Plan",
  "/member/attendance": "Attendance",
  "/member/progress": "Progress",
  "/member/memberships": "My Membership",
  "/member/profile": "My Profile",
  "/trainer/dashboard": "Dashboard",
  "/member/dashboard": "Dashboard",
  "/member/payments": "Payments",
  "/member/enquiries": "Enquiries & Support",
  "/trainer/enquiries": "Enquiries & Support",
  "/member/settings": "Account Settings",
  "/trainer/settings": "Account Settings",
  "/member/notifications": "Notifications",
  "/trainer/notifications": "Notifications",
};

const ROLE_LABELS = {
  ADMIN: "Administrator",
  TRAINER: "Trainer",
  MEMBER: "Member",
};

const ROLE_PATHS = {
  ADMIN: "/admin",
  TRAINER: "/trainer",
  MEMBER: "/member",
};

function getInitials(name) {
  const words = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (!words.length) return "U";

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return `${words[0][0]}${words[words.length - 1][0]}`.toUpperCase();
}

export default function Topbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const [profileOpen, setProfileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const profileRef = useRef(null);

  const role = String(user?.role || "MEMBER").toUpperCase();
  const approvalAlerts=useApprovalAlerts(role==="ADMIN"&&!!user);
  const approvalCount=approvalAlerts.data?.count||0;
  const unreadCount=useNotificationCount(user?._id||user?.id);
  const totalCount=approvalCount+unreadCount;
  const roleLabel = ROLE_LABELS[role] || "Member";
  const roleBase = ROLE_PATHS[role] || "/member";

  const displayName =
    user?.name?.trim() ||
    user?.fullName?.trim() ||
    user?.username?.trim() ||
    user?.email?.split("@")[0] ||
    "Account";

  const initials = getInitials(displayName);

  const pageTitle =
    PAGE_TITLES[location.pathname] ||
    location.pathname
      .split("/")
      .filter(Boolean)
      .pop()
      ?.replace(/-/g, " ")
      ?.replace(/\b\w/g, (char) => char.toUpperCase()) ||
    "Dashboard";

  const navigateTo = (path) => {
    setProfileOpen(false);
    navigate(path);
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);
    setProfileOpen(false);

    try {
      await logout();
      navigate("/", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  useEffect(() => {
    setProfileOpen(false);
  }, [location.pathname]);

  return (
    <header className="relative z-40 flex min-h-[76px] items-center justify-between gap-4 border-b border-[#30343B] bg-[#15171B] px-4 py-3 text-white sm:px-6">
      {/* PAGE TITLE */}
      <div className="min-w-0">
        <h2 className="truncate font-heading text-xl font-semibold tracking-tight text-white sm:text-[22px]">
          {pageTitle}
        </h2>
      </div>

      {/* RIGHT SIDE */}
      <div className="flex shrink-0 items-center gap-4 sm:gap-5">
        {/* NOTIFICATION BUTTON */}
        <button
          type="button"
          onClick={() => navigateTo(`${roleBase}/notifications`)}
          title={totalCount?totalCount+" notifications":"Notifications"}
          aria-label={totalCount?"Notifications, "+totalCount+" unread items":"Notifications"}
          className="relative flex h-10 w-10 items-center justify-center rounded-lg text-[#D4D4D8] transition-colors duration-200 hover:bg-white/5 hover:text-[#FF7417] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF7417]"
        >
          <Bell size={21} strokeWidth={1.8} />
          {totalCount>0&&<span className="absolute -right-1 -top-1 flex min-w-5 items-center justify-center rounded-full bg-[#FF7417] px-1 text-[10px] font-bold leading-5 text-white">{totalCount>99?"99+":totalCount}</span>}
        </button>

        {/* SEPARATOR */}
        <div className="h-8 w-px bg-[#30343B]" />

        {/* PROFILE */}
        {user && (
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => setProfileOpen((prev) => !prev)}
              aria-expanded={profileOpen}
              aria-haspopup="menu"
              aria-label="Account menu"
              className="group flex items-center gap-3 rounded-lg px-1 py-1 text-left outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-[#FF7417]"
            >
              {/* AVATAR */}
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FF7417] font-heading text-[13px] font-bold tracking-wide text-white">
                {initials}
              </div>

              {/* USER INFO */}
              <div className="hidden min-w-0 sm:block">
                <p className="max-w-[150px] truncate font-heading text-[14px] font-semibold leading-5 text-white">
                  {displayName}
                </p>

                <p className="mt-0.5 text-[12px] font-normal leading-4 text-[#A1A1AA]">
                  {roleLabel}
                </p>
              </div>

              <ChevronDown
                size={16}
                strokeWidth={1.8}
                className={`hidden text-[#A1A1AA] transition-transform duration-200 sm:block ${
                  profileOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {/* DROPDOWN */}
            <AnimatePresence>
              {profileOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  role="menu"
                  aria-label="Account options"
                  className="absolute right-0 top-[calc(100%+14px)] z-50 w-[270px] overflow-hidden rounded-xl border border-[#30343B] bg-[#1C1F24] shadow-[0_16px_40px_rgba(0,0,0,0.4)]"
                >
                  {/* ACCOUNT INFORMATION */}
                  <div className="border-b border-[#30343B] px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#FF7417] font-heading text-sm font-bold text-white">
                        {initials}
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold text-white">
                          {displayName}
                        </p>

                        <p className="mt-0.5 truncate text-[12px] text-[#A1A1AA]">
                          {user.email || ""}
                        </p>
                      </div>
                    </div>

                    {/* PLAIN ROLE TEXT - NO BADGE */}
                    <p className="mt-3 text-[12px] font-medium text-[#A1A1AA]">
                      {roleLabel}
                    </p>
                  </div>

                  {/* NAVIGATION */}
                  <div className="p-2">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => navigateTo(`${roleBase}/dashboard`)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium text-[#E4E4E7] transition-colors hover:bg-white/5 hover:text-white"
                    >
                      <BarChart2
                        size={18}
                        strokeWidth={1.8}
                        className="text-[#A1A1AA]"
                      />
                      Dashboard
                    </button>

                    <button type="button" role="menuitem" onClick={()=>navigateTo(`${roleBase}/profile`)} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium text-[#E4E4E7] hover:bg-white/5"><span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FF7417] text-white">{initials[0]}</span>My Profile</button>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => navigateTo(`${roleBase}/settings`)}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium text-[#E4E4E7] transition-colors hover:bg-white/5 hover:text-white"
                    >
                      <Settings
                        size={18}
                        strokeWidth={1.8}
                        className="text-[#A1A1AA]"
                      />
                      Settings
                    </button>
                  </div>

                  {/* LOGOUT */}
                  <div className="border-t border-[#30343B] p-2">
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[13px] font-medium text-[#F87171] transition-colors hover:bg-white/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <LogOut size={18} strokeWidth={1.8} aria-hidden="true" />
                      {loggingOut ? "Logging out..." : "Log Out"}
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </header>
  );
}
