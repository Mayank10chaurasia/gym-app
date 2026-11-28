import ManagementCard from "../../components/ui/DashboardCard";
import React, { useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users,
  UserCheck,
  Dumbbell,
  Clock3,
  CalendarCheck,
  IndianRupee,
  ArrowUpRight,
  AlertCircle,
  RefreshCw,
  ChevronRight,
  MessageSquare,
  Wallet,
  UserPlus,
  CalendarClock,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";

const COLORS = {
  card: "#1C1F24",
  border: "#30343B",
};

const IMAGE_PATHS = {
  banner: "/images/dashboard/gym-banner.png",
  workout: "/images/dashboard/workout-card.png",
  nutrition: "/images/dashboard/nutrition-card.png",
  memberships: "/images/dashboard/member-management.png",
  trainers: "/images/dashboard/trainer-management.png",
  payments: "/images/dashboard/finance.png",
  attendance: "/images/dashboard/dashboard-attendance.png",
};

// Statistics card — matches Members and Approvals
function StatCard({ label, value, icon: Icon, loading, to, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay }}
      className="ih-stat-hover rounded-xl border border-[#30343B] bg-[#1C1F24] p-5 transition-colors hover:border-[#FF7417]/60"
    >
      <Link
        to={to}
        className="flex items-center justify-between gap-4 rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#FF7417]"
      >
        {/* ORANGE HEADING + WHITE NUMBER */}
        <div className="min-w-0 space-y-2">
          <h3 className="font-heading text-lg font-semibold leading-snug text-[#FF7417]">
            {label}
          </h3>

          {loading ? (
            <div className="h-9 w-20 animate-pulse rounded bg-white/10" />
          ) : (
            <p className="break-words text-3xl font-bold leading-tight text-[#F5F5F5]">
              {value ?? "—"}
            </p>
          )}
        </div>

        {/* WHITE OUTLINE ICON ON RIGHT */}
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FF7417]/10">
          <Icon
            size={26}
            strokeWidth={1.8}
            color="#FFFFFF"
            className="text-white"
            aria-hidden="true"
          />
        </div>
      </Link>
    </motion.div>
  );
}

export default function Dashboard() {
  const { user } = useContext(AuthContext);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    let active = true;

    const fetchDashboard = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await api.get("/admin/dashboard");

        if (!active) return;

        if (response.data?.success) {
          setData(response.data.data);
        } else {
          setError("Unable to load dashboard statistics.");
          setData(null);
        }
      } catch (err) {
        if (!active) return;

        setError(
          err.response?.data?.message ||
            "Couldn't load dashboard statistics. Please try again.",
        );

        setData(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchDashboard();

    return () => {
      active = false;
    };
  }, [user, reloadKey]);

  const displayName = user?.name || user?.fullName || user?.username || "Admin";

  const currency = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

  const formatCount = (value) =>
    typeof value === "number" ? value.toLocaleString("en-IN") : "—";

  const stats = [
    {
      label: "Total Members",
      to: "/admin/members",
      value: formatCount(data?.totalMembers),
      icon: Users,
    },
    {
      label: "Active Members",
      to: "/admin/members",
      value: formatCount(data?.activeMembers),
      icon: UserCheck,
    },
    {
      label: "Total Trainers",
      to: "/admin/trainers",
      value: formatCount(data?.totalTrainers),
      icon: Dumbbell,
    },
    {
      label: "Pending Approvals",
      to: "/admin/approvals",
      value: formatCount(data?.pendingRegistrations),
      icon: Clock3,
    },
    {
      label: "Today's Attendance",
      to: "/admin/attendance",
      value: formatCount(data?.todaysAttendance),
      icon: CalendarCheck,
    },
    {
      label: "Monthly Revenue",
      to: "/admin/payments",
      value:
        typeof data?.monthlyRevenue === "number"
          ? currency.format(data.monthlyRevenue)
          : "—",
      icon: IndianRupee,
    },
  ];

  return (
    <div className="space-y-7 bg-[#111317] p-4 font-body sm:p-6 lg:p-8">
      {/* WELCOME BANNER */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative flex min-h-[265px] items-center overflow-hidden rounded-xl border border-[#30343B] bg-[#0B0B0D] md:min-h-[290px]"
      >
        <img
          src={IMAGE_PATHS.banner}
          alt="IRON HOUSE gym interior"
          className="absolute inset-0 h-full w-full object-cover object-[center_42%] brightness-[1.18] contrast-[1.04] saturate-[1.08]"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-black/5" />

        <div className="relative z-10 max-w-2xl px-6 py-10 sm:px-9 md:px-11">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#FF7417]">
            IRON HOUSE / ADMIN
          </p>

          <h1 className="font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Welcome back, {displayName}
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-6 text-white/80 sm:text-base">
            Manage your gym, track performance, and keep everything running
            smoothly.
          </p>

          <Link data-compact-action
            to="/admin/members"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#FF7417] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#E8650F] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7417]"
          >
            Manage Members
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </motion.section>

      {/* GYM OVERVIEW */}
      <section>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-semibold text-[#F5F5F5]">
              Gym Overview
            </h2>

            <p className="mt-1 text-sm text-[#A1A1AA]">
              A quick look at your gym's current performance.
            </p>
          </div>

          <button data-compact-action
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            disabled={loading}
            className="inline-flex items-center gap-2.5 rounded-lg border border-[#30343B] bg-[#1C1F24] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw size={19} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-4 flex items-center gap-3 rounded-lg border border-red-500/25 bg-red-500/10 p-4 text-sm text-red-300"
          >
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {/* SIX MATCHING STATISTICS CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {stats.map((stat, index) => (
            <StatCard
              key={stat.label}
              {...stat}
              loading={loading}
              delay={index * 0.04}
            />
          ))}
        </div>
      </section>

      <Attention data={data?.attention} loading={loading} />

      {/* MANAGEMENT */}
      <section>
        <div className="mb-4">
          <h2 className="font-heading text-xl font-semibold text-[#F5F5F5]">
            Management
          </h2>

          <p className="mt-1 text-sm text-[#A1A1AA]">
            Quick access to your training, nutrition and gym management tools.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ManagementCard
            title="Workout Management"
            description="Create, organize and manage training programs for your members."
            imageKey="workout"
            to="/admin/workouts"
            buttonText="Manage Workouts"
          />

          <ManagementCard
            title="Nutrition & Diet Plans"
            description="Build nutrition plans and help members stay on track with their goals."
            imageKey="nutrition"
            to="/admin/diet-plans"
            buttonText="Manage Diet Plans"
          />
          <ManagementCard
            title="Membership Management"
            description="Manage membership plans, renewals and member subscriptions."
            imageKey="memberships"
            to="/admin/memberships"
            buttonText="Manage Memberships"
          />
          <ManagementCard
            title="Trainer Management"
            description="Manage trainers, their assignments and availability."
            imageKey="trainers"
            to="/admin/trainers"
            buttonText="Manage Trainers"
          />
          <ManagementCard
            title="Payments & Finances"
            description="Record collections, track outstanding dues and manage finances."
            imageKey="finance"
            to="/admin/payments"
            buttonText="Manage Payments"
          />
          <ManagementCard
            title="Attendance Management"
            description="Track member and trainer attendance and daily participation."
            imageKey="attendance"
            to="/admin/attendance"
            buttonText="Manage Attendance"
          />
        </div>
      </section>
      <Analytics data={data} loading={loading} />
      <Activity rows={data?.activity} loading={loading} />
    </div>
  );
}

const panel = "min-w-0 rounded-xl border border-[#30343B] bg-[#1C1F24] p-5";
const heading = "font-heading text-xl font-semibold text-white";
const tooltip = {
  backgroundColor: "#1C1F24",
  border: "1px solid #30343B",
  borderRadius: 8,
  color: "#fff",
};
const inr = (n) =>
  Number(n).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  });
function Empty({ loading }) {
  return (
    <p className="flex min-h-32 items-center justify-center text-sm text-zinc-400">
      {loading ? "Loading…" : "Data unavailable."}
    </p>
  );
}
function Attention({ data, loading }) {
  const rows = [
    [
      "Pending member approvals",
      "pendingMembers",
      UserPlus,
      "/admin/approvals",
    ],
    [
      "Pending trainer applications",
      "pendingTrainers",
      Dumbbell,
      "/admin/approvals",
    ],
    [
      "Memberships expiring in 7 days",
      "expiringMemberships",
      CalendarClock,
      "/admin/memberships",
    ],
    [
      "Overdue membership payments",
      "overduePayments",
      Wallet,
      "/admin/payments",
    ],
    [
      "Outstanding trainer salaries",
      "outstandingSalaries",
      IndianRupee,
      "/admin/salaries",
    ],
    [
      "Open enquiries",
      "unansweredEnquiries",
      MessageSquare,
      "/admin/enquiries",
    ],
  ];
  return (
    <section>
      <h2 className={heading}>Requires Attention</h2>
      <p className="mt-1 mb-4 text-sm text-zinc-400">
        Stay on top of gym operations.
      </p>
      <div className={panel}>
        <div className="grid gap-x-6 md:grid-cols-2">
          {rows.map(([label, key, Icon, to], index) => (
            <Link
              key={key}
              to={to}
              className={`flex items-center gap-3 rounded-md border-[#30343B] px-2 py-3 hover:bg-white/5 focus-visible:outline focus-visible:outline-[#FF7417] ${index < rows.length - 1 ? "border-b" : ""} ${index >= rows.length - 2 ? "md:border-b-0" : ""}`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FF7417]/10 text-white">
                <Icon size={19} />
              </span>
              <span className="flex-1 text-sm font-medium text-[#FF7417]">
                {label}
              </span>
              <span className="font-semibold tabular-nums text-white">
                {loading ? "…" : (data?.[key] ?? "—")}
              </span>
              <ChevronRight size={16} className="shrink-0 text-zinc-400" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
function Analytics({ data, loading }) {
  const finance = data?.financial?.map((r) => ({
    ...r,
    label: new Date(r.month + "-01T00:00:00Z").toLocaleDateString("en-IN", {
      month: "short",
      timeZone: "UTC",
    }),
  }));
  const pie =
    data?.paymentStatuses &&
    [
      ["Paid", "PAID", "#22C55E"],
      ["Partial", "PARTIAL", "#FF7417"],
      ["Unpaid", "UNPAID", "#71717A"],
      ["Overdue", "OVERDUE", "#EF4444"],
    ].map(([name, key, color]) => ({
      name,
      value: data.paymentStatuses[key],
      color,
    }));
  const total = pie?.reduce((s, p) => s + p.value, 0) || 0;
  const attendance = data?.attendanceSeries?.map((r) => ({
    ...r,
    label: new Date(r.day + "T00:00:00Z").toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }),
  }));
  return (
    <>
      <section>
        <div className="mb-4">
          <h2 className={heading}>Financial Overview</h2>
          <p className="mt-1 text-sm text-zinc-400">
            Track collected revenue, paid expenses and membership balances.
          </p>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className={panel}>
            <h3 className="font-heading text-lg font-semibold">
              Revenue & Expenses
            </h3>
            <p className="mb-5 mt-1 text-sm text-zinc-400">
              Last six months · INR
            </p>
            {finance && !loading ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={finance} margin={{ left: 12, right: 10 }}>
                  <CartesianGrid
                    stroke="#30343B"
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#A1A1AA", fontSize: 12 }}
                  />
                  <YAxis
                    width={65}
                    tick={{ fill: "#A1A1AA", fontSize: 11 }}
                    tickFormatter={(n) =>
                      Number(n).toLocaleString("en-IN", { notation: "compact" })
                    }
                  />
                  <Tooltip contentStyle={tooltip} formatter={inr} />
                  <Legend />
                  <Bar
                    dataKey="revenue"
                    name="Revenue"
                    fill="#FF7417"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="#71717A"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <Empty loading={loading} />
            )}
          </div>
          <div className={panel}>
            <h3 className="font-heading text-lg font-semibold">
              Membership Payments
            </h3>
            <p className="mb-3 mt-1 text-sm text-zinc-400">
              Non-cancelled memberships by payment status
            </p>
            {!pie || loading ? (
              <Empty loading={loading} />
            ) : total === 0 ? (
              <p className="py-20 text-center text-sm text-zinc-400">
                No membership records yet.
              </p>
            ) : (
              <>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={pie.filter((p) => p.value > 0)}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={2}
                    >
                      {pie
                        .filter((p) => p.value > 0)
                        .map((p) => (
                          <Cell key={p.name} fill={p.color} />
                        ))}
                    </Pie>
                    <Tooltip contentStyle={tooltip} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="grid grid-cols-2 gap-2">
                  {pie.map((p) => (
                    <div
                      key={p.name}
                      className="flex items-center gap-2 text-sm text-zinc-300"
                    >
                      <span
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ background: p.color }}
                      />
                      {p.name}
                      <span className="ml-auto font-semibold text-white">
                        {p.value}
                      </span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </section>
      <section>
        <h2 className={heading}>Attendance Overview</h2>
        <p className="mt-1 mb-4 text-sm text-zinc-400">
          Recorded member and trainer attendance · Last seven days
        </p>
        <div className={panel}>
          {attendance && !loading ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={attendance}>
                <CartesianGrid
                  vertical={false}
                  stroke="#30343B"
                  strokeDasharray="3 3"
                />
                <XAxis
                  dataKey="label"
                  tick={{ fill: "#A1A1AA", fontSize: 12 }}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: "#A1A1AA", fontSize: 12 }}
                />
                <Tooltip contentStyle={tooltip} />
                <Legend />
                <Bar
                  dataKey="present"
                  name="Present"
                  fill="#FF7417"
                  radius={[4, 4, 0, 0]}
                />
                <Bar
                  dataKey="absent"
                  name="Absent"
                  fill="#71717A"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <Empty loading={loading} />
          )}
          <p className="mt-2 text-xs text-zinc-400">
            Unmarked attendance is not counted as absence.
          </p>
        </div>
      </section>
    </>
  );
}
function Activity({ rows, loading }) {
  const icons = {
    payment: Wallet,
    approval: UserPlus,
    enquiry: MessageSquare,
    workout: Dumbbell,
    diet: CalendarCheck,
  };
  return (
    <section>
      <h2 className={heading}>Recent Activity</h2>
      <p className="mb-4 mt-1 text-sm text-zinc-400">
        Latest recorded payments, applications, enquiries and assignments.
      </p>
      <div className={panel}>
        {!rows || loading ? (
          <Empty loading={loading} />
        ) : !rows.length ? (
          <p className="py-8 text-center text-sm text-zinc-400">
            No activity recorded yet.
          </p>
        ) : (
          rows.map((r) => {
            const Icon = icons[r.type] || Clock3;
            return (
              <Link
                to={r.to}
                key={r.id}
                className="flex flex-wrap items-center gap-3 rounded-md border-b border-[#30343B] px-2 py-3 last:border-0 hover:bg-white/5 focus-visible:outline focus-visible:outline-[#FF7417]"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FF7417]/10 text-white">
                  <Icon size={20} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-[#FF7417]">{r.title}</p>
                  <p className="break-words text-sm text-zinc-400">
                    {r.detail}
                  </p>
                </div>
                <span className="text-xs text-zinc-400">
                  {new Date(r.at).toLocaleString("en-IN", {
                    timeZone: "Asia/Kolkata",
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
                <ChevronRight size={16} className="text-zinc-400" />
              </Link>
            );
          })
        )}
      </div>
    </section>
  );
}
