/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        // CTUG Nexus x Avengers Cosmic Purple-Blue Brand Palette
        cosmos: {
          950: "#0B0930", // Black Rock — main background
          900: "#1A1A64", // Lucky Point — secondary backgrounds
          800: "#2C2A89", // Cosmic Cobalt — cards and panels
          700: "#453AA4", // Authentic Blue — interactive elements
          600: "#5C49C6", // Nyla — primary brand accent
        },
        nexus: {
          bg: "#0B0930",
          surface: "#1A1A64",
          card: "#2C2A89",
          interactive: "#453AA4",
          accent: "#5C49C6",
          cyan: "#22D3EE",
          pink: "#F43F75",
          white: "#F8FAFC",
          muted: "#A1A1B5",
        },
        // Admin Portal & shared scales (preserved for admin compatibility)
        ink: {
          950: "#0B1120",
          900: "#0F172A",
          800: "#111827",
          700: "#172033",
          600: "#1E293B",
        },
        navy: {
          50: "#1E293B",
          100: "#233047",
          200: "#334155",
          300: "#475569",
          400: "#64748B",
          500: "#94A3B8",
          600: "#CBD5E1",
          700: "#E2E8F0",
          800: "#F1F5F9",
          900: "#F8FAFC",
          950: "#FFFFFF",
        },
        royal: {
          300: "#A8B9F3",
          400: "#6C89E5",
          500: "#3E63DD",
          600: "#2F4EC0",
          700: "#28409C",
        },
        electric: {
          300: "#67E8F9",
          400: "#22D3EE",
          500: "#5C49C6",
          600: "#453AA4",
          700: "#2C2A89",
        },
        gold: {
          300: "#67E8F9",
          400: "#22D3EE",
          500: "#10B3D6",
          600: "#0E90AF",
        },
        mint: {
          300: "#6EE7B7",
          400: "#34D399",
          500: "#10B981",
          600: "#059669",
        },
      },
      fontFamily: {
        display: ["'Space Grotesk'", "'Oswald'", "system-ui", "sans-serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 24px -4px rgba(0, 0, 0, 0.35)",
        "card-hover": "0 16px 40px -10px rgba(0, 0, 0, 0.5)",
        glow: "0 0 0 1px rgba(92, 73, 198, 0.45), 0 10px 30px -6px rgba(92, 73, 198, 0.35)",
        "cyan-glow": "0 0 24px rgba(34, 211, 238, 0.25)",
        "pink-glow": "0 8px 28px rgba(244, 63, 117, 0.35)",
      },
      backgroundImage: {
        "nexus-gradient": "linear-gradient(135deg, #0B0930 0%, #1A1A64 50%, #2C2A89 100%)",
        "grid-pattern":
          "linear-gradient(rgba(92, 73, 198, 0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(92, 73, 198, 0.08) 1px, transparent 1px)",
        "radial-glow":
          "radial-gradient(600px circle at var(--x, 50%) var(--y, 0%), rgba(92, 73, 198, 0.22), transparent 60%)",
      },
      animation: {
        "fade-in": "fadeIn 0.6s ease-out forwards",
        float: "float 6s ease-in-out infinite",
        "pulse-slow": "pulse 6s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: 0, transform: "translateY(12px)" },
          "100%": { opacity: 1, transform: "translateY(0)" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-14px)" },
        },
      },
    },
  },
  plugins: [],
};
