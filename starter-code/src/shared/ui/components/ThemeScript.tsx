import Script from "next/script";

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
    // eslint-disable-next-line @next/next/no-before-interactive-script-outside-document
    <Script id="theme-init" strategy="beforeInteractive">
      {script}
    </Script>
  );
}
