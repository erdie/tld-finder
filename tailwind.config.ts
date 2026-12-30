import type { Config } from "tailwindcss";

export default {
    content: [
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                border: "hsl(var(--border))",
                ring: "hsl(var(--ring))",
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                primary: {
                    DEFAULT: "hsl(var(--primary))",
                    foreground: "hsl(var(--primary-foreground))",
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))",
                    foreground: "hsl(var(--secondary-foreground))",
                },
                tertiary: "hsl(var(--md-sys-color-tertiary) / <alpha-value>)",
                destructive: {
                    DEFAULT: "hsl(var(--destructive))",
                    foreground: "hsl(var(--destructive-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))",
                },

                // Material Design 3 (M3) Surface & Container Colors with Alpha Channel Support
                "surface": "hsl(var(--md-sys-color-surface) / <alpha-value>)",
                "outline": "hsl(var(--md-sys-color-outline) / <alpha-value>)",
                "outline-variant": "hsl(var(--md-sys-color-outline-variant) / <alpha-value>)",
                "surface-container-lowest": "hsl(var(--md-sys-color-surface-container-lowest) / <alpha-value>)",
                "surface-container-low": "hsl(var(--md-sys-color-surface-container-low) / <alpha-value>)",
                "surface-container": "hsl(var(--md-sys-color-surface-container) / <alpha-value>)",
                "surface-container-high": "hsl(var(--md-sys-color-surface-container-high) / <alpha-value>)",
                "surface-container-highest": "hsl(var(--md-sys-color-surface-container-highest) / <alpha-value>)",
                "primary-container": "hsl(var(--md-sys-color-primary-container) / <alpha-value>)",
                "on-primary-container": "hsl(var(--md-sys-color-on-primary-container) / <alpha-value>)",
                "secondary-container": "hsl(var(--md-sys-color-secondary-container) / <alpha-value>)",
                "on-secondary-container": "hsl(var(--md-sys-color-on-secondary-container) / <alpha-value>)",
                "tertiary-container": "hsl(var(--md-sys-color-tertiary-container) / <alpha-value>)",
                "on-tertiary-container": "hsl(var(--md-sys-color-on-tertiary-container) / <alpha-value>)",
                "inverse-surface": "hsl(var(--md-sys-color-inverse-surface) / <alpha-value>)",
                "inverse-on-surface": "hsl(var(--md-sys-color-inverse-on-surface) / <alpha-value>)",

                // Explicit Material Design 3 semantic aliases
                "m3-tertiary": "hsl(var(--md-sys-color-tertiary) / <alpha-value>)",
                "m3-on-tertiary": "hsl(var(--md-sys-color-on-tertiary) / <alpha-value>)",
                "m3-tertiary-container": "hsl(var(--md-sys-color-tertiary-container) / <alpha-value>)",
                "m3-on-tertiary-container": "hsl(var(--md-sys-color-on-tertiary-container) / <alpha-value>)",
                "m3-error": "hsl(var(--md-sys-color-error) / <alpha-value>)",
                "m3-on-error": "hsl(var(--md-sys-color-on-error) / <alpha-value>)",
                "m3-error-container": "hsl(var(--md-sys-color-error-container) / <alpha-value>)",
                "m3-on-error-container": "hsl(var(--md-sys-color-on-error-container) / <alpha-value>)",
                "m3-success": "hsl(var(--md-sys-color-success) / <alpha-value>)",
                "m3-on-success": "hsl(var(--md-sys-color-on-success) / <alpha-value>)",
                "m3-success-container": "hsl(var(--md-sys-color-success-container) / <alpha-value>)",
                "m3-on-success-container": "hsl(var(--md-sys-color-on-success-container) / <alpha-value>)",
            },
            transitionTimingFunction: {
                'm3-emphasized': 'cubic-bezier(0.2, 0.0, 0, 1.0)',
                'm3-standard': 'cubic-bezier(0.2, 0.0, 0, 1.0)',
            },
            fontFamily: {
                sans: ["var(--font-sans)", "-apple-system", "BlinkMacSystemFont", "'Segoe UI'", "Roboto", "Helvetica", "Arial", "sans-serif"],
                mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "Monaco", "Consolas", "'Liberation Mono'", "monospace"],
            },
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 4px)",
                sm: "calc(var(--radius) - 8px)",
            },
            boxShadow: {
                "xs": "0 1px 2px 0 rgba(0, 0, 0, 0.04)",
                "elevation-0": "none",
                "elevation-1": "0 1px 3px 0 rgba(0, 0, 0, 0.06), 0 1px 2px -1px rgba(0, 0, 0, 0.06)",
                "elevation-2": "0 3px 8px -1px rgba(0, 0, 0, 0.08), 0 1px 3px 0 rgba(0, 0, 0, 0.06)",
                "elevation-3": "0 6px 16px -2px rgba(0, 0, 0, 0.09), 0 2px 6px -1px rgba(0, 0, 0, 0.05)",
            },
            animation: {
                'fade-in': 'm3FadeIn 0.35s cubic-bezier(0.05, 0.7, 0.1, 1.0) forwards',
                'scale-in': 'm3ScaleIn 0.3s cubic-bezier(0.05, 0.7, 0.1, 1.0) forwards',
                'shared-axis-y': 'm3SharedAxisY 0.4s cubic-bezier(0.05, 0.7, 0.1, 1.0) forwards',
                'expand-container': 'm3ExpandContainer 0.45s cubic-bezier(0.2, 0, 0, 1) forwards',
            },
            keyframes: {
                m3FadeIn: {
                    '0%': { opacity: '0', transform: 'translateY(8px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                m3ScaleIn: {
                    '0%': { opacity: '0', transform: 'scale(0.94)' },
                    '100%': { opacity: '1', transform: 'scale(1)' },
                },
                m3SharedAxisY: {
                    '0%': { opacity: '0', transform: 'translateY(16px)' },
                    '100%': { opacity: '1', transform: 'translateY(0)' },
                },
                m3ExpandContainer: {
                    '0%': { opacity: '0', transform: 'scaleY(0.95)', transformOrigin: 'top' },
                    '100%': { opacity: '1', transform: 'scaleY(1)', transformOrigin: 'top' },
                },
            },

        },
    },
    plugins: [],
} satisfies Config;