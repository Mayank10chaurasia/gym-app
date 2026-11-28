import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import { motion } from "framer-motion";

export default function Home() {
  const heroImage = "/images/gym-hero.png";
  const placeholder = "/images/gym-hero-placeholder.png";

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.2 },
    },
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.6 },
    },
  };

  return (
    <div className="flex flex-col min-h-screen bg-primaryBg text-primaryText">
      <Navbar />

      <section className="relative w-full min-h-[120vh] flex items-center pt-20 overflow-hidden">
        <img
          src={heroImage}
          alt="Gym training environment"
          className="absolute inset-0 w-full h-full object-cover object-center"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = placeholder;
          }}
        />

        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/50 to-transparent" />

        <motion.div
          className="relative z-10 w-full max-w-2xl ml-6 md:ml-12 lg:ml-20 px-4 py-12"
          variants={container}
          initial="hidden"
          animate="visible"
        >
          <motion.p
            className="font-body text-orange-500 font-semibold tracking-widest text-sm mb-3"
            variants={item}
          >
            TRAIN HARD. STAY DISCIPLINED.
          </motion.p>

          <motion.h1
            className="font-heading text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-5 leading-tight"
            variants={item}
          >
            BUILD THE BODY.
            <br />
            <span className="text-primaryAccent">EARN THE CONFIDENCE.</span>
          </motion.h1>

          <motion.p
            className="font-body text-base md:text-lg text-gray-300 mb-7 leading-relaxed max-w-lg"
            variants={item}
          >
            Train with purpose, stay consistent, and work towards becoming
            stronger every day.
          </motion.p>

          <motion.div
            className="flex flex-col sm:flex-row gap-4"
            variants={item}
          >
            <Link
              to="/register"
              className="font-body text-sm md:text-base inline-flex items-center justify-center bg-primaryAccent hover:bg-orange-600 text-white font-semibold px-7 py-3.5 rounded transition-colors duration-200"
            >
              JOIN THE GYM
            </Link>

            <Link
              to="/login"
              className="font-body text-sm md:text-base inline-flex items-center justify-center bg-secondaryBg border border-primaryAccent text-primaryAccent hover:bg-[#35291F] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF7417] font-semibold px-7 py-3.5 rounded transition-colors duration-200"
            >
              MEMBER LOGIN
            </Link>
          </motion.div>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
