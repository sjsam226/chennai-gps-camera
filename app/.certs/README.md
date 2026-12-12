# Local HTTPS certs

Run from `app/`:

```bash
npm run gen:cert
```

That writes `localhost-key.pem` and `localhost-cert.pem` here (gitignored).

Then:

```bash
npm run dev:ssl
```

On a phone: `https://YOUR_PC_LAN_IP:5173` → accept the certificate warning once → Allow location/camera.
