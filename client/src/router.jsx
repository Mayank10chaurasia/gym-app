import Calculators from './pages/Shared/Calculators';
import Messages from './pages/Shared/Messages';
import TrainerMembers from "./pages/Trainer/Members";
import TrainerSalary from "./pages/Trainer/Salary";
import MemberTrainer from "./pages/Member/Trainer";
import MemberWorkouts from "./pages/Member/Workouts";
import MemberDietPlans from "./pages/Member/DietPlans";
import MemberMemberships from "./pages/Member/Memberships";
import PortalAttendance from "./pages/Shared/Attendance";
import PortalProgress from "./pages/Shared/Progress";
import PortalProfile from "./pages/Shared/Profile";
import Inbox from "./pages/Shared/Inbox";
import PublicEnquiry from "./pages/Public/Enquiry";
import TrainerRegister from "./pages/Public/TrainerRegister";
import Support from "./pages/Shared/Support";
import PortalSettings from "./pages/Shared/Settings";
import React, { useContext } from "react";
import LoadingScreen from "./components/ui/LoadingScreen";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Outlet,
} from "react-router-dom";
import { AuthProvider, AuthContext } from "./context/AuthContext";
import VerifyEmail from "./pages/Public/VerifyEmail";
import VerifyEmailConfirm from "./pages/Public/VerifyEmailConfirm";
import TrainerSetupPassword from "./pages/Public/TrainerSetupPassword";
import AccountOnHold from "./pages/Public/AccountOnHold";
import Login from "./pages/Public/Login";
import Register from "./pages/Public/Register";
import PendingApproval from "./pages/Public/PendingApproval";
import Home from "./pages/Public/Home";
import About from "./pages/Public/About";
import AdminLayout from "./layouts/AdminLayout";
import TrainerLayout from "./layouts/TrainerLayout";
import MemberLayout from "./layouts/MemberLayout";
import DashboardAdmin from "./pages/Admin/Dashboard";
import Approvals from "./pages/Admin/Approvals";
import Members from "./pages/Admin/Members";
import Trainers from "./pages/Admin/Trainers";
import Attendance from "./pages/Admin/Attendance";
import TrainerSalaries from "./pages/Admin/TrainerSalaries";
import Reports from "./pages/Admin/Reports";
import Notifications from "./pages/Admin/Notifications";
import Enquiries from "./pages/Admin/Enquiries";
import Settings from "./pages/Admin/Settings";
import Payments from "./pages/Admin/Payments";
import DietPlans from "./pages/Admin/DietPlans";
import Workouts from "./pages/Admin/Workouts";
import Memberships from "./pages/Admin/Memberships";
import MembershipPlans from "./pages/Admin/MembershipPlans";
import DashboardTrainer from "./pages/Trainer/Dashboard";
import MemberPayments from "./pages/Member/Payments";
import DashboardMember from "./pages/Member/Dashboard";

// Protected route wrapper
const RoleHome = () => { const {user}=useContext(AuthContext); return <Navigate replace to={user ? `/${user.role.toLowerCase()}/dashboard` : '/'} />; };
const GuestOnly = () => { const {user}=useContext(AuthContext); return user ? <RoleHome/> : <Outlet/>; };
const RequireAuth = ({ allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);
  if (loading) {
    return <LoadingScreen />;
  }
  if (!user) return <Navigate to="/login" replace />;
  if (user.status === "PENDING")
    return <Navigate to="/pending-approval" replace />;
  if (!allowedRoles.includes(user.role)) return <RoleHome/>;
  return <Outlet />;
};

function InitialRoutes({children}){const {loading}=useContext(AuthContext);return loading?<LoadingScreen/>:children;}
export default function AppRouter() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <InitialRoutes><Routes>
          {/* Public */}
          <Route element={<GuestOnly/>}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/trainer/setup-password/:token" element={<TrainerSetupPassword />} />
          <Route path="/account-on-hold" element={<AccountOnHold/>}/>
          <Route path="/login" element={<Login />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route
            path="/verify-email/confirm/:token"
            element={<VerifyEmailConfirm />}
          />
          <Route path="/register" element={<Register />} />
          <Route path="/register-trainer" element={<TrainerRegister/>}/>
          <Route path="/enquiry" element={<PublicEnquiry/>}/>
          <Route path="/pending-approval" element={<PendingApproval />} />
          </Route>

          {/* Admin */}
          <Route element={<RequireAuth allowedRoles={["ADMIN"]} />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin/dashboard" element={<DashboardAdmin />} />
              <Route path="/admin/approvals" element={<Approvals />} />
              <Route path="/admin/members" element={<Members />} />
              <Route path="/admin/trainers" element={<Trainers />} />
              <Route
                path="/admin/membership-plans"
                element={<MembershipPlans />}
              />
              <Route path="/admin/memberships" element={<Memberships />} />
              <Route path="/admin/workouts" element={<Workouts />} />
              <Route path="/admin/diet-plans" element={<DietPlans />} />
              <Route path="/admin/attendance" element={<Attendance />} />
              <Route path="/admin/salaries" element={<TrainerSalaries />} />
              <Route path="/admin/payments" element={<Payments />} />
              <Route path="/admin/reports" element={<Reports />} />
              <Route path="/admin/notifications" element={<Notifications />} />
              <Route path="/admin/messages" element={<Messages/>}/>
              <Route path="/admin/enquiries" element={<Enquiries />} />
              <Route path="/admin/profile" element={<PortalProfile admin/>} />
              <Route path="/admin/settings" element={<Settings />} />
            </Route>
          </Route>

          {/* Trainer */}
          <Route element={<RequireAuth allowedRoles={["TRAINER"]} />}>
            <Route element={<TrainerLayout />}>
              <Route path="/trainer/notifications" element={<Inbox/>}/>
              <Route path="/trainer/enquiries" element={<Support/>} />
              <Route path="/trainer/settings" element={<PortalSettings/>} />
              <Route path="/trainer/members" element={<TrainerMembers/>} />
              <Route path="/trainer/workouts" element={<Workouts portal="trainer"/>} />
              <Route path="/trainer/diet-plans" element={<DietPlans portal="trainer"/>} />
              <Route path="/trainer/my-attendance" element={<PortalAttendance personal/>}/>
              <Route path="/trainer/calculators" element={<Calculators trainer/>}/>
              <Route path="/trainer/messages" element={<Messages/>}/>
              <Route path="/trainer/attendance" element={<PortalAttendance trainer/>} />
              <Route path="/trainer/progress" element={<PortalProgress trainer/>} />
              <Route path="/trainer/salary" element={<TrainerSalary/>} />
              <Route path="/trainer/profile" element={<PortalProfile trainer/>} />
              <Route path="/trainer/dashboard" element={<DashboardTrainer />} />
            </Route>
          </Route>

          {/* Member */}
          <Route element={<RequireAuth allowedRoles={["MEMBER"]} />}>
            <Route element={<MemberLayout />}>
              <Route path="/member/notifications" element={<Inbox/>}/>
              <Route path="/member/enquiries" element={<Support/>} />
              <Route path="/member/settings" element={<PortalSettings/>} />
              <Route path="/member/trainer" element={<MemberTrainer/>} />
              <Route path="/member/workouts" element={<MemberWorkouts/>} />
              <Route path="/member/diet-plans" element={<MemberDietPlans/>} />
              <Route path="/member/calculators" element={<Calculators/>}/>
              <Route path="/member/messages" element={<Messages/>}/>
              <Route path="/member/attendance" element={<PortalAttendance/>} />
              <Route path="/member/progress" element={<PortalProgress/>} />
              <Route path="/member/memberships" element={<MemberMemberships/>} />
              <Route path="/member/membership" element={<Navigate replace to="/member/memberships"/>} />
              <Route path="/member/profile" element={<PortalProfile/>} />
              <Route path="/member/dashboard" element={<DashboardMember />} />
              <Route path="/member/payments" element={<MemberPayments />} />
            </Route>
          </Route>

          {/* Fallback */}
          <Route path="*" element={<RoleHome/>} />
        </Routes></InitialRoutes>
      </BrowserRouter>
    </AuthProvider>
  );
}
