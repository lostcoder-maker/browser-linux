// Browser Linux Lab runtime configuration.
// This file is deliberately separate so a deployment can change networking
// without rebuilding the kernel or initramfs.
window.WEBLINUX_CONFIG = {
  brand: "Browser Linux Lab",
  title: "Browser Linux Lab · Linux in your browser",

  // Direct fetch is attempted first. Keep null for the safest default.
  // To support websites without CORS, point this at your own restricted
  // CORS Anywhere-compatible endpoint, including the trailing slash.
  corsProxy: null,

  // Public RFC 8484 DNS-over-HTTPS endpoint. It supports browser CORS.
  dohWire: "https://cloudflare-dns.com/dns-query",

  // Disabled because it lets guest processes evaluate JavaScript in the page.
  enableJsExec: false,
  debug: false,
};
