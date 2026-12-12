/**
 * Generate a durable self-signed cert for local HTTPS (phone GPS / camera).
 * Writes app/.certs/localhost-{key,cert}.pem — gitignored.
 *
 * Browsers will warn once; accept it, then Allow location.
 * Re-run with --force when the cert expires or you need fresh LAN IPs in the SAN.
 */
import { writeFileSync, mkdirSync, existsSync } from "node:fs";
import { networkInterfaces } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import selfsigned from "selfsigned";

const __dirname = dirname(fileURLToPath(import.meta.url));
const outDir = join(__dirname, "..", ".certs");
const force = process.argv.includes("--force");

const keyPath = join(outDir, "localhost-key.pem");
const certPath = join(outDir, "localhost-cert.pem");

export function ensureDevCert({ force: forceOpt = false } = {}) {
  if (!forceOpt && existsSync(keyPath) && existsSync(certPath)) {
    return { keyPath, certPath, created: false };
  }

  const altNames = [
    { type: 2, value: "localhost" },
    { type: 7, ip: "127.0.0.1" },
    { type: 7, ip: "::1" },
  ];

  for (const nets of Object.values(networkInterfaces())) {
    if (!nets) continue;
    for (const n of nets) {
      if (n.internal) continue;
      if (n.family === "IPv4" || n.family === 4) {
        altNames.push({ type: 7, ip: n.address });
      }
    }
  }

  const pems = selfsigned.generate([{ name: "commonName", value: "localhost" }], {
    days: 825,
    keySize: 2048,
    algorithm: "sha256",
    extensions: [{ name: "subjectAltName", altNames }],
  });

  mkdirSync(outDir, { recursive: true });
  writeFileSync(keyPath, pems.private, { mode: 0o600 });
  writeFileSync(certPath, pems.cert, { mode: 0o644 });

  return {
    keyPath,
    certPath,
    created: true,
    san: altNames.map((a) => a.value || a.ip),
  };
}

const isMain =
  !!process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isMain) {
  const result = ensureDevCert({ force });
  if (!result.created) {
    console.log(
      `Dev cert already present:\n  ${result.certPath}\n  ${result.keyPath}\n(use --force to regenerate)`
    );
  } else {
    console.log(`Wrote:\n  ${result.certPath}\n  ${result.keyPath}`);
    console.log(`SAN IPs/DNS: ${result.san.join(", ")}`);
  }
}
