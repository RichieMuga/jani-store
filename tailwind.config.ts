import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)' },
        },
        expandVertical: {
          '0%': { height: '0%' },
          '100%': { height: '100%' },
        },
        checkmark: {
          '0%': { transform: 'scale(0)' },
          '50%': { transform: 'scale(1.2)' },
          '100%': { transform: 'scale(1)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 0.5s ease-out',
        scaleIn: 'scaleIn 0.5s ease-out',
        expandVertical: 'expandVertical 0.5s ease-out',
        checkmark: 'checkmark 0.5s ease-out',
      },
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
        white: '#FFFFFF',
        red: '#EA4335',
        secondaryBlue: "#1877F2",
        darkGray: "#5B5B5B",
        linkBlue: "#254AA5"
      },
      backgroundColor: {
        primaryBlue: "#232F3E",
        primaryOrange: "#F58E47",
        secondaryOrange: "#FFA263",
        primaryGreen: "#00575D",
        white: '#FFFFFF',
        gray: '#E9E9E9',
        grayDark: "#75757A",
        matteBlack: "#323232",
        secondaryBlue: "#1877F2",
        darkBlue:"#254AA5"
      },
    },
  },
  plugins: [],
};
export default config;
