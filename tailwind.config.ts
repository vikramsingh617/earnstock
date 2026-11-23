import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: { colors: { ink: "#080D18", panel: "#101827", line: "#202C3D", mint: "#35D49A" }, boxShadow: { glow: "0 0 35px rgba(53,212,154,.12)" } } },
  plugins: []
};
export default config;