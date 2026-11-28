import React, { useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import { motion, useReducedMotion } from "framer-motion";
import { Eye, EyeOff } from "lucide-react";

export default function Register() {
  const { register, setPendingEmail } = useContext(AuthContext);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !email.trim() || !password) {
      setError("All fields are required");
      return;
    }
    if (!/^\+?[0-9][0-9 ()-]{7,22}[0-9]$/.test(phone.trim()) || phone.replace(/\D/g,"").length < 10 || phone.replace(/\D/g,"").length > 15) { setError("Enter a valid phone number (10–15 digits)."); return; }
    if (password !== confirmPassword) { setError("Passwords do not match."); return; }
    setSubmitting(true);
    try {
      const result = await register(name.trim(), email.trim(), password, phone.trim(), confirmPassword);
      if (result?.success) {
        // Backend already navigates to pending approval in existing flow
        navigate("/verify-email", { state: { email: email.trim() } });
      } else {
        setError(result?.message || "Registration failed");
      }
    } catch (err) {
      setError("An unexpected error occurred");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#111111] font-body text-white">
      <Navbar />

      <main className="flex flex-1 flex-col pt-20 md:flex-row">
        {/* LEFT PANEL */}
        <section className="relative hidden md:block md:w-7/12">
          {!imageFailed && (
            <img
              src="/images/register-gym.png"
              alt="IRON HOUSE gym training environment"
              className="absolute inset-0 h-full w-full object-cover object-[60%_center]"
              onError={() => setImageFailed(true)}
            />
          )}
          {/* Placeholder if image fails */}
          {imageFailed && (
            <img
              src="/images/register-gym-placeholder.png"
              alt="Placeholder image"
              className="absolute inset-0 h-full w-full object-cover object-[60%_center]"
            />
          )}
          {/* Overlay gradients */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/45 via-black/20 to-black/5" />
          <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/25 to-transparent" />

          {/* Motivational text */}
          <div className="relative z-10 flex h-full items-center px-8 lg:px-10 xl:px-12">
            <motion.div
              className="max-w-[500px]"
              initial="hidden"
              animate="visible"
              variants={fadeIn}
            >
              <p className="mb-3 font-body text-[14px] font-semibold uppercase tracking-[0.2em] text-[#F97316]">
                START YOUR JOURNEY
              </p>
              <h1 className="mb-6 font-heading text-[44px] md:text-[52px] xl:text-[60px] font-bold leading-[1.12] text-white">
                BUILD YOUR STRENGTH.
                <br />
                <span className="text-[#F97316]">BECOME YOUR BEST.</span>
              </h1>
              <p className="font-body text-[16px] md:text-[18px] leading-[1.75] text-[#D1D5DB] max-w-[540px]">
                Every transformation begins with a decision. Join IRON HOUSE and
                take the first step towards a stronger you.
              </p>
            </motion.div>
          </div>
        </section>

        {/* RIGHT PANEL – registration form */}
        <section className="flex min-h-[calc(100vh-5rem)] w-full items-center justify-center bg-[#111111] px-6 py-12 sm:px-10 md:w-5/12 lg:px-12">
          <motion.div
            className="w-full max-w-[460px]"
            initial="hidden"
            animate="visible"
            variants={fadeIn}
          >
            <div className="mb-8 text-center">
              <h2 className="mb-3 font-heading text-[32px] md:text-[36px] font-bold text-white">
                CREATE YOUR ACCOUNT
              </h2>
              <p className="font-body text-[15px] text-[#A1A1AA]">
                Join IRON HOUSE and start your fitness journey.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 rounded-md border border-red-500/30 bg-red-500/10 px-4 py-3 font-body text-sm text-red-400"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Name */}
              <div>
                <label
                  htmlFor="register-name"
                  className="mb-2 block font-body text-sm font-medium text-gray-200"
                >
                  Full Name
                </label>
                <input
                  id="register-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="John Doe"
                  className="h-12 w-full rounded-md border border-[#333333] bg-[#1C1C1C] px-4 font-body text-[15px] text-white placeholder:text-gray-500 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20"
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="register-email"
                  className="mb-2 block font-body text-sm font-medium text-gray-200"
                >
                  Email Address
                </label>
                <input
                  id="register-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-12 w-full rounded-md border border-[#333333] bg-[#1C1C1C] px-4 font-body text-[15px] text-white placeholder:text-gray-500 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20"
                />
              </div>

              <div><label htmlFor="register-phone" className="mb-2 block font-body text-sm font-medium text-gray-200">Phone Number</label><input id="register-phone" type="tel" autoComplete="tel" required value={phone} onChange={e=>setPhone(e.target.value)} placeholder="Phone number" className="h-12 w-full rounded-md border border-[#333333] bg-[#1C1C1C] px-4 font-body text-[15px] text-white placeholder:text-gray-500 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20"/></div>
              {/* Password */}
              <div>
                <label
                  htmlFor="register-password"
                  className="mb-2 block font-body text-sm font-medium text-gray-200"
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="h-12 w-full rounded-md border border-[#333333] bg-[#1C1C1C] px-4 pr-12 font-body text-[15px] text-white placeholder:text-gray-500 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-gray-400 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F97316]"
                  >
                    {showPassword ? (
                      <EyeOff size={19} strokeWidth={1.8} />
                    ) : (
                      <Eye size={19} strokeWidth={1.8} />
                    )}
                  </button>
                </div>
              </div>

              <div><label htmlFor="register-confirm" className="mb-2 block font-body text-sm font-medium text-gray-200">Confirm Password</label><input id="register-confirm" type={showPassword?"text":"password"} autoComplete="new-password" required value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} placeholder="Re-enter your password" className="h-12 w-full rounded-md border border-[#333333] bg-[#1C1C1C] px-4 font-body text-[15px] text-white placeholder:text-gray-500 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20"/></div>
              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="flex h-12 w-full items-center justify-center rounded-md bg-[#F97316] font-body text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-[#EA580C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <span className="flex items-center gap-3">
                    <span
                      className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                      aria-hidden="true"
                    />
                    CREATING ACCOUNT...
                  </span>
                ) : (
                  "CREATE ACCOUNT"
                )}
              </button>
            </form>

            <p className="mt-7 text-center font-body text-sm text-[#A1A1AA]">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#F97316] hover:underline"
              >
                Sign In
              </Link>
            </p>
            <div className="mt-6 border-t border-zinc-700 pt-5 text-center text-sm text-zinc-400">
              Interested in coaching?{" "}
              <Link
                to="/register-trainer"
                className="font-semibold text-white underline hover:text-zinc-300"
              >
                Register as a trainer
              </Link>
            </div>
          </motion.div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
