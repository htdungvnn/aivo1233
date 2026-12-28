/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './login.html'],
  darkMode: "class",
    theme: {
      extend: {
        "colors": {
          "inverse-primary": "#a04100",
          "surface-container-low": "#1a1c1f",
          "outline-variant": "#5a4136",
          "on-primary": "#561f00",
          "on-primary-fixed-variant": "#7a3000",
          "secondary": "#ffb693",
          "primary-container": "#ff6b00",
          "on-secondary-fixed-variant": "#783207",
          "primary-fixed": "#ffdbcc",
          "outline": "#a98a7d",
          "tertiary-container": "#059eff",
          "surface-container": "#1e2023",
          "surface-variant": "#333538",
          "on-secondary": "#561f00",
          "surface-dim": "#111317",
          "surface-container-highest": "#333538",
          "secondary-fixed": "#ffdbcc",
          "on-error-container": "#ffdad6",
          "on-background": "#e2e2e6",
          "on-tertiary": "#003257",
          "inverse-on-surface": "#2f3034",
          "primary": "#ffb693",
          "surface-container-lowest": "#0c0e11",
          "surface-bright": "#37393d",
          "surface-container-high": "#282a2d",
          "on-primary-fixed": "#351000",
          "tertiary-fixed-dim": "#9ccaff",
          "error-container": "#93000a",
          "surface": "#111317",
          "on-surface": "#e2e2e6",
          "primary-fixed-dim": "#ffb693",
          "on-error": "#690005",
          "on-secondary-fixed": "#351000",
          "on-surface-variant": "#e2bfb0",
          "background": "#111317",
          "tertiary-fixed": "#d0e4ff",
          "on-tertiary-fixed": "#001d35",
          "on-secondary-container": "#ffa173",
          "secondary-container": "#7b3409",
          "secondary-fixed-dim": "#ffb693",
          "tertiary": "#9ccaff",
          "on-primary-container": "#572000",
          "surface-tint": "#ffb693",
          "error": "#ffb4ab",
          "on-tertiary-fixed-variant": "#00497b",
          "inverse-surface": "#e2e2e6",
          "on-tertiary-container": "#003357"
        },
        "borderRadius": {
          "DEFAULT": "0.25rem",
          "lg": "0.5rem",
          "xl": "0.75rem",
          "full": "9999px"
        },
        "spacing": {
          "margin": "1.5rem",
          "space-xl": "2.5rem",
          "space-md": "1rem",
          "space-xs": "0.25rem",
          "gutter": "1.5rem",
          "space-lg": "1.5rem",
          "space-sm": "0.5rem"
        },
        "fontFamily": {
          "label-sm": [
            "Inter"
          ],
          "headline-md": [
            "Manrope"
          ],
          "headline-lg": [
            "Manrope"
          ],
          "body-md": [
            "Inter"
          ],
          "headline-sm": [
            "Manrope"
          ],
          "headline-lg-mobile": [
            "Manrope"
          ],
          "body-lg": [
            "Inter"
          ],
          "display-lg": [
            "Manrope"
          ],
          "display-lg-mobile": [
            "Manrope"
          ],
          "body-sm": [
            "Inter"
          ],
          "label-lg": [
            "Inter"
          ]
        },
        "fontSize": {
          "label-sm": [
            "12px",
            {
              "lineHeight": "16px",
              "letterSpacing": "0.05em",
              "fontWeight": "600"
            }
          ],
          "headline-md": [
            "28px",
            {
              "lineHeight": "36px",
              "letterSpacing": "-0.01em",
              "fontWeight": "600"
            }
          ],
          "headline-lg": [
            "40px",
            {
              "lineHeight": "48px",
              "letterSpacing": "-0.015em",
              "fontWeight": "700"
            }
          ],
          "body-md": [
            "16px",
            {
              "lineHeight": "24px",
              "fontWeight": "400"
            }
          ],
          "headline-sm": [
            "20px",
            {
              "lineHeight": "28px",
              "fontWeight": "600"
            }
          ],
          "headline-lg-mobile": [
            "28px",
            {
              "lineHeight": "34px",
              "letterSpacing": "-0.015em",
              "fontWeight": "700"
            }
          ],
          "body-lg": [
            "18px",
            {
              "lineHeight": "28px",
              "fontWeight": "400"
            }
          ],
          "display-lg": [
            "56px",
            {
              "lineHeight": "64px",
              "letterSpacing": "-0.02em",
              "fontWeight": "700"
            }
          ],
          "display-lg-mobile": [
            "36px",
            {
              "lineHeight": "42px",
              "letterSpacing": "-0.02em",
              "fontWeight": "700"
            }
          ],
          "body-sm": [
            "14px",
            {
              "lineHeight": "20px",
              "fontWeight": "400"
            }
          ],
          "label-lg": [
            "14px",
            {
              "lineHeight": "20px",
              "letterSpacing": "0.02em",
              "fontWeight": "600"
            }
          ]
        }
      },
    },
  };
