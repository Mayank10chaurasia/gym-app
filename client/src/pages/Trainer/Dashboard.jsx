import DashboardAnnouncements from '../../components/ui/DashboardAnnouncements';
import ImageCard from "../../components/ui/DashboardCard";
import React, { useContext } from "react";
import {
  Users,
  CalendarCheck,
  Dumbbell,
  Utensils,
  Wallet,
  TrendingUp,
} from "lucide-react";
import { AuthContext } from "../../context/AuthContext";
import { usePortal } from "../../hooks/usePortal";
import { Banner, Stat, Page } from "../../components/ui/PortalUI";
import { money } from "../../utils/format";
export default function Dashboard() {
  const { user } = useContext(AuthContext),
    s = usePortal("/trainer/dashboard"),
    d = s.data;
  const stats = [
    ["Assigned Members", d?.assignedMembers, Users, "members"],
    ["Present Today", d?.todaysAttendance, CalendarCheck, "attendance"],
    ["Workout Plans", d?.workouts, Dumbbell, "workouts"],
    ["Diet Plans", d?.dietPlans, Utensils, "diet-plans"],
    ["Progress Records", d?.progress, TrendingUp, "progress"],
    [
      "Outstanding Salary",
      d ? money(d.outstandingSalary / 100) : null,
      Wallet,
      "salary",
    ],
  ];
  const cards = [
    [
      "My Members",
      "Review assigned members and their activity.",
      "members",
      "members",
    ],
    [
      "Workout Management",
      "Create and assign weekly workout plans.",
      "workout",
      "workouts",
    ],
    [
      "Nutrition Management",
      "Manage your members’ nutrition records.",
      "nutrition",
      "diet-plans",
    ],
    [
      "Attendance",
      "Record and review attendance for your assigned members.",
      "attendance",
      "attendance",
    ],
    [
      "Progress",
      "Review recorded measurements and training notes.",
      "progress",
      "progress",
    ],
    [
      "My Salary",
      "View salary statements and recorded payments.",
      "finance",
      "salary",
    ],
  ];
  return (
    <Page
      title="Trainer Dashboard"
      description="Your members, training plans and daily activity."
      state={s}
    >
      <Banner
        name={user?.name}
        role="Trainer"
        description="Manage your coaching responsibilities and support your assigned members."
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map(([label, value, icon, to]) => (
          <Stat key={label} {...{ label, value, icon }} to={"/trainer/" + to} />
        ))}
      </div>
      <DashboardAnnouncements/>
      <h2 className="font-heading text-xl font-semibold">
        Training Management
      </h2>
      <div className="grid gap-4 lg:grid-cols-2">
        {cards.map(([title, description, image, to]) => (
          <ImageCard
            key={title}
            {...{ title, description, imageKey: image }}
            to={"/trainer/" + to}
          />
        ))}
      </div>
    </Page>
  );
}
