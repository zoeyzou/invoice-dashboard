import Script from "next/script";

/**
 * Tailwind's recommended script for dark mode (avoids FOUC).
 * Sets .dark on <html> from localStorage or prefers-color-scheme.
 * @see https://tailwindcss.com/docs/dark-mode#toggling-dark-mode-manually
 */
export function ThemeScript() {
  const script = `
    (function() {
      try {
        document.documentElement.classList.toggle(
          "dark",
          localStorage.theme === "dark" ||
            (!("theme" in localStorage) && window.matchMedia("(prefers-color-scheme: dark)").matches)
        );
      } catch (e) {}
    })();
  `;
  return (
    // beforeInteractive in root layout for App Router (theme before paint)
    // eslint-disable-next-line @next/next/no-before-interactive-script-outside-document
    <Script id="theme-init" strategy="beforeInteractive">
      {script}
    </Script>
  );
}
