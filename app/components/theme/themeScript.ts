/**
 * Inline script that runs before paint to avoid a flash of the wrong theme.
 * Kept in a plain module (no "use client") so the server-rendered root layout
 * can embed it as a string.
 */
export const THEME_STORAGE_KEY = "theme";
export const FONT_SCALE_STORAGE_KEY = "reader-font-scale";

export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}")||"system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.classList.toggle("dark",d);r.setAttribute("data-theme",d?"dark":"light");var f=localStorage.getItem("${FONT_SCALE_STORAGE_KEY}");if(f){r.style.setProperty("--reader-font-scale",f)}}catch(e){}})();`;
