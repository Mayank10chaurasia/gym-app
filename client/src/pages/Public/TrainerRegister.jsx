import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PublicFormLayout from "./PublicFormLayout";
import { saveVerification } from "../../hooks/useVerificationStatus";
import api from "../../services/api";
const trainerField = "w-full min-w-0 rounded-md border border-[#333333] bg-[#1C1C1C] px-4 font-body text-[15px] text-white placeholder:text-gray-500 transition-colors duration-200 focus:border-[#F97316] focus:outline-none focus:ring-2 focus:ring-[#F97316]/20";
const trainerButton = "flex h-12 w-full items-center justify-center rounded-md bg-[#F97316] px-5 font-body text-[15px] font-semibold uppercase text-white transition-colors hover:bg-[#EA580C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F97316] disabled:opacity-60";
export default function TrainerRegister() {
  const navigate = useNavigate(),
    [form, F] = useState({
      name: "",
      email: "",
      phone: "",
      password: "",
      confirm: "",
      experience: "",
      specializations: "",
      qualifications: "",
      additionalInfo: "",
    }),
    [busy, B] = useState(false),
    [error, E] = useState(""),
    [show, S] = useState(false);
  const set = (k, v) => F((f) => ({ ...f, [k]: v }));
  async function submit(e) {
    e.preventDefault();
    if (busy) return;
    E("");
    if (form.password !== form.confirm) {
      E("Passwords do not match.");
      return;
    }
    B(true);
    try {
      const {
        name,
        email,
        phone,
        password,
        experience,
        specializations,
        qualifications,
        additionalInfo,
      } = form;
      const response = await api.post(
        "/auth/register-trainer",
        {
          name,
          email,
          phone,
          password,
          confirmPassword:form.confirm,
          trainerApplication: {
            experience: Number(experience),
            specializations,
            qualifications,
            additionalInfo,
          },
        },
        { skipAuthRefresh: true },
      );
      saveVerification(response.data.data);
      sessionStorage.setItem(
        "verifyCooldown:" + email.toLowerCase(),
        String(Date.now() + 60000),
      );
      navigate("/verify-email", { state: { email } });
    } catch (e) {
      E(e.response?.data?.message || e.message);
    } finally {
      B(false);
    }
  }
  return (
    <PublicFormLayout
      sharpHero
      image="/images/register-as-trainer-form.png"
      heading="Build stronger"
      accentHeading="people."
      description="Bring your experience and dedication to the IRON HOUSE team."
      title="Join our team"
      subtitle="Verify your email after applying. Our admin team will review your application before you can sign in."
    >
      <form className="space-y-5" onSubmit={submit}>
        {[
          ["name", "Full Name", "text", "Enter your full name"],
          ["email", "Email Address", "email", "you@example.com"],
          ["phone", "Phone Number", "tel", "Enter your phone number"],
          ["experience", "Years of Experience", "number", "e.g. 3"],
          ["specializations", "Specializations", "text", "e.g. Strength training"],
          ["qualifications", "Qualifications and Certifications", "text", "e.g. Certified personal trainer"],
          ["password", "Password", show ? "text" : "password", "Create a password"],
          ["confirm", "Confirm Password", show ? "text" : "password", "Re-enter your password"],
        ].map(([k, l, t, placeholder]) => (
          <label key={k} className="flex min-w-0 flex-col gap-2 font-body text-sm font-medium text-gray-200">
            <span>{l}</span>
            <input
              className={trainerField+" h-12"}
              type={t}
              placeholder={placeholder}
              required
              min={k === "experience" ? 0 : undefined}
              max={k === "experience" ? 80 : undefined}
              minLength={["password", "confirm"].includes(k) ? 8 : undefined}
              value={form[k]}
              onChange={(e) => set(k, e.target.value)}
            />
          </label>
        ))}
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={show}
            onChange={(e) => S(e.target.checked)}
          />
          Show passwords
        </label>
        <label className="flex flex-col gap-2 font-body text-sm font-medium text-gray-200">
          <span>Additional information (optional)</span>
          <textarea
            className={trainerField+" min-h-[96px] resize-y py-3"}
            rows={2}
            placeholder="Tell us more about your training experience"
            maxLength={2000}
            value={form.additionalInfo}
            onChange={(e) => set("additionalInfo", e.target.value)}
          />
        </label>
        {error && (
          <p role="alert" className="text-red-400 text-sm">
            {error}
          </p>
        )}
        <button disabled={busy} className={trainerButton}>
          {busy ? "Submitting…" : "Submit trainer application"}
        </button>
      </form>
      <p className="mt-4 text-center text-sm text-zinc-400">
        Already registered?{" "}
        <Link
          className="font-semibold text-[#F97316] hover:underline"
          to="/login"
        >
          Sign in
        </Link>
      </p>
      <p className="mt-2 text-center text-sm text-zinc-400">
        Joining as a member?{" "}
        <Link
          className="font-semibold text-[#F97316] hover:underline"
          to="/register"
        >
          Register as a member
        </Link>
      </p>
    </PublicFormLayout>
  );
}
