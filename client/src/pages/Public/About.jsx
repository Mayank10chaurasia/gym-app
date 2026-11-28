import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import { motion, useReducedMotion } from "framer-motion";
import {
  CheckCircle,
  Dumbbell,
  Users,
  ArrowRight,
  MessageCircle,
  Mail,
} from "lucide-react";

const VALUES = [
  {
    title: "DISCIPLINE",
    description:
      "Real progress comes from consistency, dedication, and showing up even when it's difficult.",
    Icon: CheckCircle,
  },
  {
    title: "STRENGTH",
    description:
      "We believe strength is built through effort, patience, and a commitment to continuous improvement.",
    Icon: Dumbbell,
  },
  {
    title: "COMMUNITY",
    description:
      "Train in an environment where motivation, respect, and support help everyone move forward.",
    Icon: Users,
  },
];

const STATS = [
  { value: "10,000+", label: "SQ. FT. TRAINING FLOOR" },
  { value: "24/7", label: "MEMBER KEYCARD ACCESS" },
  { value: "15+", label: "CERTIFIED COACHES" },
  { value: "500+", label: "ACTIVE MEMBERS" },
];

export default function About() {
  const reduceMotion = useReducedMotion();

  const fadeIn = {
    hidden: {
      opacity: reduceMotion ? 1 : 0,
      y: reduceMotion ? 0 : 24,
    },
    visible: (i = 0) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: reduceMotion ? 0 : 0.5,
        delay: reduceMotion ? 0 : i * 0.12,
        ease: "easeOut",
      },
    }),
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#111111] font-body text-white selection:bg-[#F97316] selection:text-white">
      <Navbar />

      <main className="flex-1">
        {/* HERO + OUR STORY */}
        <section
          id="our-story"
          className="scroll-mt-40 relative flex min-h-[90vh] items-center overflow-hidden pt-28 pb-20 md:pt-36 md:pb-28"
        >
          <img
            src="/images/about-us.jpg"
            alt="IRON HOUSE gym interior"
            className="absolute inset-0 h-full w-full object-cover object-right brightness-150"
          />

          {/* Image overlay */}
          <div className="absolute inset-0 bg-[#111111]/55 md:bg-transparent md:bg-gradient-to-r md:from-[#111111]/90 md:via-[#111111]/50 md:to-transparent" />

          {/* Bottom fade */}
          <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#111111] to-transparent" />

          <div className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-8 lg:px-10">
            <motion.div
              className="max-w-2xl"
              initial="hidden"
              animate="visible"
              variants={fadeIn}
            >
              <p className="mb-4 font-body text-xs font-semibold uppercase tracking-[0.22em] text-[#F97316]">
                OUR STORY
              </p>

              <h1 className="mb-7 font-heading text-4xl font-bold uppercase leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-[56px]">
                MORE THAN A GYM.
                <br />
                <span className="text-[#F97316]">A PLACE TO GROW.</span>
              </h1>

              <div className="max-w-[560px] space-y-5 font-body text-[15px] leading-[1.8] text-gray-200 md:text-[17px]">
                <p>
                  At{" "}
                  <span className="font-semibold text-white">IRON HOUSE</span>,
                  we believe fitness is more than lifting weights. It&apos;s
                  about building discipline, developing confidence, and becoming
                  stronger every day.
                </p>

                <p>
                  Our goal is to create an environment where beginners feel
                  welcome, experienced athletes stay challenged, and every
                  member has the support they need to make progress.
                </p>

                <p>
                  Whether you&apos;re taking your first step into fitness or
                  pushing towards your next personal best, IRON HOUSE is a place
                  to train with purpose.
                </p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* OUR PHILOSOPHY */}
        <nav
          aria-label="About sections"
          className="sticky top-20 z-20 flex flex-wrap justify-center gap-3 border-y border-zinc-700 bg-[#171717] px-5 py-4"
        >
          {[
            ["#our-story", "Our gym"],
            ["#philosophy", "Our philosophy"],
            ["#join-team", "Join our team"],
            ["#contact", "Contact us"],
          ].map(([href, label]) => (
            <a
              key={href}
              href={href}
              className="rounded-md border border-zinc-700 px-4 py-2 text-sm text-zinc-200 hover:border-zinc-300 hover:text-white"
            >
              {label}
            </a>
          ))}
        </nav>
        <section
          id="philosophy"
          className="scroll-mt-40 bg-[#222225] px-6 py-20 md:py-28"
        >
          <div className="mx-auto max-w-7xl">
            <motion.div
              className="mb-14 flex flex-col items-center text-center"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeIn}
            >
              {/* IRON HOUSE Logo */}
              <div className="relative mb-5 flex items-center justify-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-28 w-28 rounded-full bg-[#F97316]/15 blur-2xl sm:h-36 sm:w-36"
                />

                <img
                  src="/images/favicon.png"
                  alt="IRON HOUSE gym logo"
                  className="relative z-10 h-24 w-24 object-contain sm:h-32 sm:w-32"
                  loading="lazy"
                />
              </div>

              <p className="mb-3 font-body text-xs font-semibold uppercase tracking-[0.22em] text-[#F97316]">
                OUR PHILOSOPHY
              </p>

              <h2 className="font-heading text-3xl font-bold uppercase tracking-wide text-white sm:text-4xl lg:text-[42px]">
                WHAT WE STAND FOR
              </h2>

              <div className="mt-5 h-0.5 w-14 rounded-full bg-[#F97316]" />
            </motion.div>

            {/* Philosophy Cards */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
              {VALUES.map(({ title, description, Icon }, index) => (
                <motion.div
                  key={title}
                  custom={index}
                  className="group relative flex h-full flex-col items-center rounded-lg border border-[#343438] bg-[#111111] p-8 text-center transition-all duration-300 hover:-translate-y-1 hover:border-[#F97316]/60"
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  variants={fadeIn}
                >
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-[#F97316]/25 bg-[#F97316]/10 text-[#F97316] transition-colors duration-300 group-hover:bg-[#F97316] group-hover:text-white">
                    <Icon size={30} strokeWidth={1.8} />
                  </div>

                  <h3 className="mb-3 font-heading text-2xl font-bold uppercase tracking-wide text-white">
                    {title}
                  </h3>

                  <p className="font-body text-[15px] leading-[1.8] text-[#A1A1AA]">
                    {description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CALL TO ACTION */}
        <section className="relative overflow-hidden border-t border-[#2E2E32] bg-[#111111] px-6 py-20 text-center md:py-24">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#F97316]/10 blur-3xl"
          />

          <motion.div
            className="relative z-10 mx-auto max-w-3xl"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeIn}
          >
            <p className="mb-3 font-body text-xs font-semibold uppercase tracking-[0.22em] text-[#F97316]">
              THE NEXT STEP
            </p>

            <h2 className="mb-5 font-heading text-3xl font-bold uppercase tracking-wide text-white sm:text-4xl lg:text-[42px]">
              YOUR STRONGER SELF{" "}
              <span className="text-[#F97316]">STARTS HERE.</span>
            </h2>

            <p className="mx-auto mb-9 max-w-xl font-body text-base leading-relaxed text-[#A1A1AA]">
              Take the first step towards a stronger, healthier, and more
              confident you.
            </p>

            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                to="/register"
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#F97316] px-8 py-3.5 font-body text-sm font-semibold uppercase tracking-wider text-white transition-colors duration-200 hover:bg-[#EA580C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F97316] sm:w-auto"
              >
                JOIN IRON HOUSE
                <ArrowRight size={16} />
              </Link>

              <Link
                to="/enquiry"
                className="inline-flex w-full items-center justify-center rounded-md border border-[#343438] bg-[#1F1F23] px-8 py-3.5 font-body text-sm font-semibold uppercase tracking-wider text-[#F97316] transition-colors duration-200 hover:border-[#F97316] hover:bg-[#F97316]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F97316] sm:w-auto"
              >
                ASK ABOUT PLANS
              </Link>
            </div>
          </motion.div>
        </section>

        {[
          {
            id: "join-team",
            image: "/images/gym-join-trainer.png",
            eyebrow: "Build your career",
            first: "JOIN OUR",
            accent: "TRAINING TEAM.",
            description:
              "Turn your passion for fitness into a meaningful career. Inspire members, share your expertise and grow with IRON HOUSE.",
            items: [
              [CheckCircle, "Professional environment"],
              [CheckCircle, "Supportive training community"],
            ],
            to: "/register-trainer",
            label: "Apply as a trainer",
            bg: "bg-[#171717]",
          },
          {
            id: "contact",
            image: "/images/lets-connect.png",
            eyebrow: "We're here to help",
            first: "LET'S",
            accent: "CONNECT.",
            description:
              "Have questions about memberships, personal training or our facilities? Get in touch with the IRON HOUSE team.",
            items: [
              [MessageCircle, "General enquiries"],
              [Mail, "Membership and training support"],
            ],
            to: "/enquiry",
            label: "Send an enquiry",
            bg: "bg-[#202020]",
          },
        ].map(
          (
            {
              id,
              image,
              eyebrow,
              first,
              accent,
              description,
              items,
              to,
              label,
              bg,
            },
            i,
          ) => (
            <section
              id={id}
              key={id}
              className={`scroll-mt-40 border-t border-zinc-800 ${bg} px-6 py-16 md:py-24`}
            >
              <div className="mx-auto grid max-w-7xl items-center gap-8 md:grid-cols-2 md:gap-12">
                <div className={`relative aspect-[4/3] w-full overflow-hidden rounded-lg ${i ? "md:order-2" : ""}`}><img src={image} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-cover scale-110 blur-2xl brightness-75"/><img src={image} loading="lazy" alt="IRON HOUSE gym" className="relative h-full w-full object-cover"/></div>
                <div className="min-w-0">
                  <p className="mb-4 font-body text-sm font-semibold uppercase tracking-[0.2em] text-[#F97316]">
                    {eyebrow}
                  </p>
                  <h2 className="font-heading text-3xl font-bold leading-[1.12] text-white sm:text-4xl lg:text-5xl">
                    {first}
                    <span className="mt-1 block text-[#F97316]">{accent}</span>
                  </h2>
                  <p className="mt-5 max-w-lg font-body text-base leading-relaxed text-[#A1A1AA] md:text-lg">
                    {description}
                  </p>
                  <div className="mt-6 space-y-3">
                    {items.map(([Icon, text]) => (
                      <div
                        key={text}
                        className="flex items-center gap-3 font-body text-sm text-zinc-200"
                      >
                        <Icon size={18} className="shrink-0 text-[#F97316]" />
                        {text}
                      </div>
                    ))}
                  </div>
                  <Link
                    to={to}
                    className="mt-8 inline-flex items-center gap-3 rounded-md bg-[#F97316] px-6 py-3.5 font-body text-sm font-semibold uppercase text-white transition-colors hover:bg-[#EA580C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F97316]"
                  >
                    {label}
                    <ArrowRight size={18} />
                  </Link>
                </div>
              </div>
            </section>
          ),
        )}
        {/* GYM STATS STRIP */}
        <section className="border-t border-[#2E2E32] bg-[#1B1B1E] px-6 py-12">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 md:grid-cols-4">
            {STATS.map((stat, index) => (
              <motion.div
                key={stat.label}
                custom={index}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.3 }}
                variants={fadeIn}
                className="text-center md:border-r md:border-[#2E2E32] md:last:border-r-0"
              >
                <p className="font-heading text-3xl font-bold tracking-wide text-[#F97316] sm:text-4xl">
                  {stat.value}
                </p>

                <p className="mt-1.5 font-body text-xs font-semibold uppercase tracking-[0.16em] text-[#A1A1AA]">
                  {stat.label}
                </p>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
