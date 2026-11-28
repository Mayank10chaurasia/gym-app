import React, { useState, useContext, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import { motion, useReducedMotion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";

export default function Login() {
  const { login, user, loading } = useContext(AuthContext);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);

  const fadeIn = {
    hidden: {
      opacity: reduceMotion ? 1 : 0,
      y: reduceMotion ? 0 : 20,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.5,
        ease: "easeOut",
      },
    },
  };

  // Role-based redirection
  useEffect(() => {
    if (!loading && user) {
      if (user.status === "PENDING") {
        navigate("/pending-approval", { replace: true });
      } else if (user.role === "ADMIN") {
        navigate("/admin/dashboard", { replace: true });
      } else if (user.role === "TRAINER") {
        navigate("/trainer/dashboard", { replace: true });
      } else if (user.role === "MEMBER") {
        navigate("/member/dashboard", { replace: true });
      }
    }
  }, [user, loading, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (submitting) return;

    setError("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);

    try {
      const result = await login(trimmedEmail, password);

      if (!result?.success) {
        if (result?.code === "ACCOUNT_ON_HOLD") {
          navigate("/account-on-hold", { state: { reason: result.message } });
          return;
        }
        if (result?.code === "EMAIL_UNVERIFIED") {
          navigate("/verify-email", { state: { email: trimmedEmail } });
          return;
        }
        if (result?.code === "PENDING_APPROVAL") {
          navigate("/pending-approval");
          return;
        }
        setError(result?.message || "Invalid email or password.");
      }
    } catch (err) {
      setError("Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#111111] font-body text-white">
      {/* Navbar */}
      <Navbar />

      {/* Main split-screen layout */}
      <main className="flex flex-1 flex-col pt-20 md:flex-row">
        {/* LEFT: CINEMATIC IMAGE PANEL */}
        <section className="relative hidden min-h-[calc(100vh-5rem)] overflow-hidden bg-[#171717] md:block md:w-7/12">
          {!imageFailed && (
            <img
              src="/images/login-gym.png"
              alt="IRON HOUSE gym training area"
              className="absolute inset-0 h-full w-full object-cover object-center"
              onError={() => setImageFailed(true)}
            />
          )}

          {/* Brighter image overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/20 to-black/5" />

          {/* Softer bottom gradient */}
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/25 to-transparent" />

          {/* Image text content */}
          <div className="relative z-10 flex h-full min-h-[calc(100vh-5rem)] items-center px-8 lg:px-12 xl:px-16">
            <motion.div
              className="w-full max-w-[650px]"
              initial="hidden"
              animate="visible"
              variants={fadeIn}
            >
              {/* Eyebrow */}
              <p className="mb-5 font-body text-[14px] font-semibold uppercase tracking-[0.2em] text-[#F97316]">
                WELCOME BACK TO IRON HOUSE
              </p>

              {/* Main heading */}
              <h1 className="mb-7 font-heading text-[40px] font-bold leading-[1.12] text-white md:text-[44px] lg:text-[52px] xl:text-[60px] 2xl:text-[62px]">
                DISCIPLINE BUILDS
                <br />
                <span className="text-[#F97316]">STRENGTH.</span>
              </h1>

              {/* Supporting paragraph */}
              <p className="max-w-[490px] font-body text-[17px] leading-[1.75] text-gray-100 lg:text-[18px]">
                Your progress continues here. Sign in and stay committed to your
                fitness journey.
              </p>
            </motion.div>
          </div>
        </section>

        {/* RIGHT: LOGIN FORM */}
        <section className="flex min-h-[calc(100vh-5rem)] w-full items-center justify-center bg-[#111111] px-6 py-12 sm:px-10 md:w-5/12 lg:px-12">
          <motion.div
            className="w-full max-w-[420px]"
            initial="hidden"
            animate="visible"
            variants={fadeIn}
          >
            {/* Form heading */}
            <div className="mb-8">
              <h2 className="mb-3 font-heading text-[32px] font-bold leading-tight text-white md:text-[36px]">
                WELCOME BACK
              </h2>

              <p className="font-body text-[15px] leading-relaxed text-[#A1A1AA]">
                Sign in to access your IRON HOUSE account.
              </p>
            </div>

            {/* Login error */}
            {error && (
              <div
                role="alert"
                className="mb-5 rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 font-body text-sm text-red-400"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Email */}
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block font-body text-sm font-medium text-gray-200"
                >
                  Email Address
                </label>

                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-12 w-full rounded-md border border-[#333333] bg-[#1C1C1C] px-4 font-body text-[15px] text-white placeholder:text-gray-500 transition-colors duration-200 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="login-password"
                  className="mb-2 block font-body text-sm font-medium text-gray-200"
                >
                  Password
                </label>

                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="h-12 w-full rounded-md border border-[#333333] bg-[#1C1C1C] px-4 pr-12 font-body text-[15px] text-white placeholder:text-gray-500 transition-colors duration-200 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-gray-400 transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F97316]"
                  >
                    {showPassword ? (
                      <EyeOff size={19} strokeWidth={1.8} />
                    ) : (
                      <Eye size={19} strokeWidth={1.8} />
                    )}
                  </button>
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={submitting || loading}
                className="flex h-12 w-full items-center justify-center rounded-md bg-[#F97316] font-body text-[15px] font-semibold text-white transition-all duration-200 hover:bg-[#EA580C] hover:shadow-md hover:shadow-orange-500/15 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <span className="flex items-center gap-3">
                    <span
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                      aria-hidden="true"
                    />
                    SIGNING IN...
                  </span>
                ) : (
                  "SIGN IN"
                )}
              </button>
            </form>

            {/* Register link */}
            <p className="mt-7 text-center font-body text-sm text-[#A1A1AA]">
              Don't have an account?{" "}
              <Link
                to="/register"
                className="font-semibold text-[#F97316] transition-colors hover:text-[#FB923C] hover:underline"
              >
                Register
              </Link>
            </p>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
}
