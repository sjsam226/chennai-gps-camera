/**
 * Ensure certs exist, then start Vite with GPSCAM_DEV_SSL=1.
 * Usage: npm run dev:ssl  |  npm run preview:ssl
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { ensureDevCert } from "./gen-dev-cert.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const appRoot = join(__dirname, "..");

const result = ensureDevCert();
if (result.created) {
  console.log(`Wrote:\n  ${result.certPath}\n  ${result.keyPath}`);
  console.log(`SAN IPs/DNS: ${result.san.join(", ")}`);
} else {
  console.log(`Using existing cert: ${result.certPath}`);
}

// Resolve the CLI file directly — Vite's package "exports" do not expose
// ./bin/vite.js, so require.resolve("vite/bin/vite.js") fails on Node 20+.
const viteJs = join(appRoot, "node_modules", "vite", "bin", "vite.js");
if (!existsSync(viteJs)) {
  console.error(`Vite CLI not found at ${viteJs}. Run npm install in app/.`);
  process.exit(1);
}

const mode = process.argv[2] === "preview" ? "preview" : "";
const child = spawn(
  process.execPath,
  [viteJs, ...(mode ? [mode] : [])],
  {
    cwd: appRoot,
    stdio: "inherit",
    env: { ...process.env, GPSCAM_DEV_SSL: "1" },
  }
);
child.on("exit", (code) => process.exit(code ?? 0));
