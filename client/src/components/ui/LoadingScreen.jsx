import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function LoadingScreen() {
  const reduceMotion = useReducedMotion();

  return (
    <div
      role="status"
      aria-label="Loading your experience"
      className="fixed inset-0 z-[9999] flex min-h-screen items-center justify-center bg-[#111317]"
    >
      <div className="flex flex-col items-center px-6">
        <motion.img
          src="/images/favicon.png"
          alt="IRON HOUSE"
          className="w-56 select-none object-contain sm:w-72"
          animate={
            reduceMotion
              ? { opacity: 1 }
              : {
                  scale: [1, 1.04, 1],
                  opacity: [0.85, 1, 0.85],
                }
          }
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />

        <div className="mt-2 h-[3px] w-40 overflow-hidden rounded-full bg-[#30343B]">
          <motion.div
            className="h-full w-2/5 rounded-full bg-[#FF7417]"
            animate={reduceMotion ? { x: "75%" } : { x: ["-100%", "350%"] }}
            transition={{
              duration: 1.4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </div>

        <p className="mt-5 font-body text-[10px] font-medium uppercase tracking-[0.25em] text-[#A1A1AA]">
          Loading your experience
        </p>
      </div>
    </div>
  );
}
