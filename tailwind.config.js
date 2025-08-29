/** @type {import('tailwindcss').Config} */

module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    colors: {
      primary: {
        blue: {
          50: "#F4F5F8",
          100: "#E9ECF2",
          200: "#D2D9E5",
          400: "#A6B3CB",
          950: "#20407D",
          800: "#4D6697",
        },
        black: {
          50: "#F2F2F2",
          200: "#CCCCCC",
          600: "#666666",
          800: "#333333",
          950: "#000",
        },
        red: {
          50: "#FEC3D6",
          800: "#F20353",
        },
      },
      gray: {
        100: "#E7E7E7",
      },
      white: "#fff",
      red: "#F2163E",
      chip: {
        green: {
          300: "#0BAF7E",
          200: "#ceefe5",
          100: "#ECFDF6",
        },
        yellow: {
          300: "#EB8F05",
          200: "#eb8f0540",
          100: "#FFFAEB",
        },
      },
    },
    fontFamily: {
      sans: ['"Poppins"', "sans-serif"],
    },
  },
  plugins: [],
};
