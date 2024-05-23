import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
 theme: {
    extend: {
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
      colors: {
        orange: "#F58E47",
        secondaryOrange: "#FFA263",
        primaryGreen: "#00575D",
        gray: '#E9E9E9',
        white: '#FFFFFF'
      },
      backgroundColor: {
        primaryOrange: "#F58E47",
        secondaryOrange: "#FFA263",
        primaryGreen: "#00575D",
        white: '#FFFFFF',
        gray: '#E9E9E9',
        grayDark:"#75757A",
        matteBlack: "#323232",
        matteDarkBlue: "#232F3E"
      },
    },
  },
  plugins: [],
};
export default config;
