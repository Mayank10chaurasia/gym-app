module.exports = {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sidebarBg: "#0B0B0D",
        mainBg: "#111317",
        cardBg: "#1C1F24",
        primaryOrange: "#FF7417",
        primaryText: "#F5F5F5",
        secondaryText: "#A1A1AA",
        borderGrey: "#30343B",
        // preserve existing custom colors
        primaryBg: "#111111",
        secondaryBg: "#1C1C1C",
        primaryAccent: "#F97316",
        primaryTextOld: "#FFFFFF",
        secondaryTextOld: "#A1A1AA",
        borderGreyOld: "#333333",
      },
      fontFamily: {
        heading: ["Space Grotesk", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
    },
  },
  plugins: [require("@tailwindcss/forms")],
};