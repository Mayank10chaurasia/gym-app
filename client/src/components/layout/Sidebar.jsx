import {useMessageCount} from '../../hooks/useMessageCount';
import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  BarChart2,
  Users,
  UserCheck,
  UserX,
  Settings,
  CreditCard,
  FileText,
  Stethoscope,
  CalendarCheck,
  List,
  Clipboard,
  Bell,
  MessageSquare,
  Menu,
  Dumbbell, Utensils, TrendingUp, Wallet, UserCircle, Calculator, MessageCircle,
} from "lucide-react";

export default function Sidebar({ role }) {
  const messageCount=useMessageCount(role);
  const [collapsed, setCollapsed] = useState(() => typeof window !== "undefined" && window.innerWidth < 768);

  const toggleCollapse = () => {
    setCollapsed((prev) => !prev);
  };

  const logoPath = "/images/favicon.png";

  const navItems =
    {
      TRAINER: [
        {to:"/trainer/dashboard",label:"Dashboard",icon:BarChart2},
        {to:"/trainer/members",label:"My Members",icon:Users},
        {to:"/trainer/workouts",label:"Workouts",icon:Dumbbell},
        {to:"/trainer/diet-plans",label:"Diet Plans",icon:Utensils},
        {to:"/trainer/attendance",label:"Member Attendance",icon:CalendarCheck},
        {to:"/trainer/my-attendance",label:"My Attendance",icon:CalendarCheck},
        {to:"/trainer/calculators",label:"Fitness Calculators",icon:Calculator},
        {to:"/trainer/messages",label:"Messages",icon:MessageCircle},
        {to:"/trainer/progress",label:"Progress",icon:TrendingUp},
        {to:"/trainer/salary",label:"My Salary",icon:Wallet},
        {to:"/trainer/notifications",label:"Notifications",icon:Bell},
        {to:"/trainer/enquiries",label:"Enquiries & Support",icon:MessageSquare},
        {to:"/trainer/profile",label:"My Profile",icon:UserCircle},
        {to:"/trainer/settings",label:"Settings",icon:Settings},
      ],
      MEMBER: [
        {to:"/member/dashboard",label:"Dashboard",icon:BarChart2},
        {to:"/member/trainer",label:"My Trainer",icon:UserCheck},
        {to:"/member/workouts",label:"My Workouts",icon:Dumbbell},
        {to:"/member/diet-plans",label:"My Diet Plan",icon:Utensils},
        {to:"/member/attendance",label:"Attendance",icon:CalendarCheck},
        {to:"/member/progress",label:"Progress",icon:TrendingUp},
        {to:"/member/calculators",label:"Fitness Calculators",icon:Calculator},
        {to:"/member/messages",label:"Messages",icon:MessageCircle},
        {to:"/member/memberships",label:"My Membership",icon:CreditCard},
        {to:"/member/payments",label:"Payments",icon:Wallet},
        {to:"/member/notifications",label:"Notifications",icon:Bell},
        {to:"/member/enquiries",label:"Enquiries & Support",icon:MessageSquare},
        {to:"/member/profile",label:"My Profile",icon:UserCircle},
        {to:"/member/settings",label:"Settings",icon:Settings},
      ],
      ADMIN: [
        {
          to: "/admin/dashboard",
          label: "Dashboard",
          icon: BarChart2,
        },
        {
          to: "/admin/members",
          label: "Members",
          icon: Users,
        },
        {
          to: "/admin/trainers",
          label: "Trainers",
          icon: UserCheck,
        },
        {
          to: "/admin/approvals",
          label: "Approvals",
          icon: UserX,
        },
        {
          to: "/admin/membership-plans",
          label: "Membership Plans",
          icon: CreditCard,
        },
        {
          to: "/admin/memberships", label: "Memberships", icon: CalendarCheck,
        },
        {
          to: "/admin/workouts",
          label: "Workouts",
          icon: FileText,
        },
        {
          to: "/admin/diet-plans",
          label: "Diet Plans",
          icon: Stethoscope,
        },
        {
          to: "/admin/salaries", label: "Trainer Salaries", icon: CreditCard,
        },
        {
          to: "/admin/attendance",
          label: "Attendance",
          icon: CalendarCheck,
        },
        {
          to: "/admin/payments",
          label: "Payments",
          icon: List,
        },
        {
          to: "/admin/reports",
          label: "Reports",
          icon: Clipboard,
        },
        {
          to: "/admin/notifications",
          label: "Notifications",
          icon: Bell,
        },
        {
          to: "/admin/messages", label: "Messages", icon: MessageCircle,
        },
        {
          to: "/admin/enquiries",
          label: "Enquiries",
          icon: MessageSquare,
        },
        {
          to: "/admin/settings",
          label: "Settings",
          icon: Settings,
        },
      ],
    }[role] || [];

  return (
    <nav
      aria-label="Dashboard navigation"
      className={`
        flex h-screen shrink-0 flex-col
        border-r border-[#30343B]
        bg-[#15171B] text-[#F5F5F5]
        transition-[width] duration-300 ease-in-out
        ${collapsed ? "w-20" : "w-64"}
      `}
    >
      {/* BRANDING + HAMBURGER BUTTON */}
      <div
        className={`
          flex h-[84px] shrink-0 items-center
          border-b border-[#30343B]
          ${collapsed ? "justify-center px-2" : "justify-between gap-1 px-3"}
        `}
      >
        {!collapsed && (
          <NavLink
            to={`/${role.toLowerCase()}/dashboard`}
            className="flex min-w-0 items-center gap-2"
            aria-label="IRON HOUSE Home"
          >
            {/* SLIGHTLY LARGER FAVICON */}
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#24272D] p-1">
              <img
                src={logoPath}
                alt="IRON HOUSE"
                className="h-full w-full object-contain"
              />
            </div>

            {/* BRIGHTER AND LARGER BRAND NAME */}
            <div className="min-w-0">
              <h1 className="whitespace-nowrap font-heading text-[19px] font-bold tracking-tight text-white">
                IRON <span className="text-[#FF7417]">HOUSE</span>
              </h1>

              <p className="mt-0.5 whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.08em] text-[#D4D4D8]">
                Gym Management
              </p>
            </div>
          </NavLink>
        )}

        {/* HAMBURGER TOGGLE */}
        <button
          type="button"
          onClick={toggleCollapse}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="
            flex h-9 w-9 shrink-0 items-center justify-center
            rounded-lg border border-[#30343B]
            bg-[#24272D] text-[#E4E4E7]
            transition-all duration-200
            hover:border-[#FF7417]/50
            hover:bg-[#FF7417]/10
            hover:text-[#FF7417]
            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-[#FF7417]
          "
        >
          <Menu size={22} strokeWidth={2} />
        </button>
      </div>

      {/* NAVIGATION */}
      <div className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-5">
        {!collapsed && (
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B4B4BC]">
            Main Menu
          </p>
        )}

        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  title={collapsed ? item.label : undefined}
                  end={item.to.endsWith("/dashboard")}
                  className={({ isActive }) =>
                    `
                      group relative flex h-11 items-center
                      rounded-lg transition-all duration-200
                      ${collapsed ? "justify-center px-2" : "gap-3 px-3"}
                      ${
                        isActive
                          ? "bg-[#FF7417]/10 text-[#FF7417]"
                          : "text-[#E4E4E7] hover:bg-white/5 hover:text-white"
                      }
                    `
                  }
                >
                  {({ isActive }) => (
                    <>
                      {/* ACTIVE INDICATOR */}
                      {isActive && (
                        <span
                          className="
                            absolute bottom-2 left-0 top-2
                            w-[3px] rounded-r-full bg-[#FF7417]
                          "
                        />
                      )}

                      {/* BRIGHTER NAVIGATION ICON */}
                      <Icon size={22} strokeWidth={1.9} className="shrink-0" />

                      {collapsed&&item.to.endsWith("/messages")&&messageCount>0&&<span className="absolute right-1 top-1 rounded-full bg-[#FF7417] px-1 text-[10px] text-white">{messageCount}</span>}
                      {/* BRIGHTER NAVIGATION LABEL */}
                      {!collapsed && (
                        <span className="truncate font-body text-[14px] font-medium">
                          {item.label}
                        </span>
                      )}
                      {!collapsed&&item.to.endsWith("/messages")&&messageCount>0&&<span className="ml-auto rounded-full bg-[#FF7417] px-2 py-0.5 text-xs text-white">{messageCount}</span>}
                    </>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
