# Post-quantum audit, 5 December 2026

Scope: this repository, checked against the NSA's six migration actions. A few public network checks of the live site and its providers are listed separately, because those settings live outside the repo.

## Bottom line

- No private keys, certificate files, password hashing, app-level encryption or stored secrets were found in the repo. The secret check was a pattern search of tracked files plus file names in git history, not a full scan of old file contents.
- No long-lived secret in the repo is exposed to "record now, decrypt later".
- The live site already accepts hybrid post-quantum key exchange (X25519MLKEM768) over TLS 1.3.
- Certificates and signatures are still classical (RSA and elliptic curve). Those depend on GitHub, Cloudflare and certificate authorities.

## 1. Inventory (in the repo)

| Where | Algorithm | What it protects | Verdict | PQ replacement |
| --- | --- | --- | --- | --- |
| `scripts/mirror-event-photos.py:39-42` | TLS | Downloading public event photos | Fixed: TLS 1.3 minimum | X25519MLKEM768, automatic on OpenSSL 3.5+ |
| `scripts/mirror-event-photos.py:26,51` | SHA-1 (old cleanup) | File naming only, not security | Fixed: SHA-256 | SHA-256 |
| `.github/workflows/deploy-pages.yml:68,75` | RSA 2048 (GitHub sign-in token, RS256) | Permission to publish the site; short-lived | Wait for GitHub | ML-DSA |
| `.github/workflows/deploy-pages.yml:26,31,58,75` | SHA-1 commit IDs (old cleanup) | Pins each GitHub Action to one exact version | Keep and document | GitHub support for SHA-256 repositories |
| Git history (whole repo) | SHA-1 object IDs (old cleanup) | Identity of every commit | Keep and document | Git SHA-256 format, once GitHub supports it |
| Commits made on github.com | RSA 4096 with SHA-256 (checked on the latest `main` commit) | GitHub's "Verified" signature | Wait for GitHub | ML-DSA |
| `package-lock.json` (123 packages) | SHA-512 | Detects tampered npm downloads | No action | Already adequate |
| `package.json:24` (`ffmpeg-static`) | No checksum on the program it downloads at install | Integrity of a video tool, also fetched during CI | Keep and document | Not a PQ algorithm issue; see triage |
| `public/_headers:7` | HSTS header (no algorithm) | Forces HTTPS, only on hosts that read this file | No action | Not applicable |

Not found: SSH keys, Ed25519 or other signing keys, JWKS files, code-signing or attestation steps, MD5, RC4, AES, Diffie-Hellman settings, crypto libraries. The website code under `src/` configures no TLS and does no cryptography.

## 2. TLS 1.3 and hybrid key exchange

The only TLS setting in the repo is in the photo script. It now refuses anything older than TLS 1.3. Both photo sources used so far (`live.staticflickr.com`, `photos.smugmug.com`) accepted TLS 1.3 on 5 December 2026. A future source limited to TLS 1.2 would make the script stop with a connection error.

Versions needed for X25519MLKEM768 by default:

| Runtime | Needs |
| --- | --- |
| Python (photo script) | Built on OpenSSL 3.5 or newer. The machine used for this audit has OpenSSL 3.0.13, so the script gets TLS 1.3 there but not the hybrid exchange. |
| Node 22 | 22.20.0 or newer (bundles OpenSSL 3.5). The last `main` build used 22.23.5. |
| Node 24 | 24.5.0 or newer. |

Do not pin a single elliptic curve in code (for example with `set_ecdh_curve`), because that can switch the hybrid exchange off.

## 3 and 4. Certificates and signing keys

The repo holds none. The ones seen from outside on 5 December 2026:

| Certificate or key | Algorithm | Protects | When to swap | PQ replacement |
| --- | --- | --- | --- | --- |
| `ingame.observer` and `prius.observer` edge certificates (expire 26 January 2027) | ECDSA P-256, flagged | Visitor connections | Wait for Cloudflare and certificate authorities | ML-DSA |
| Issuer chain for those | P-256 intermediate (flagged), P-384 root | Same | Wait | ML-DSA |
| `*.github.io` certificate (expires 29 December 2026) | RSA 2048, flagged | GitHub Pages servers | Wait for GitHub | ML-DSA |
| GitHub Actions sign-in token keys | RSA 2048, flagged | Publishing the site | Wait for GitHub | ML-DSA |

Key exchange (ML-KEM) is the part that can be swapped now, and the live edge already offers it. Signatures (ML-DSA) have to wait for the providers.

## 5. Dependencies and runtimes

No dependency was bumped. The lockfile has no crypto or TLS library to upgrade, and `npm audit` reported 0 vulnerabilities. Newer versions of React, Vite and the lint and type tools exist, but none of them changes any cryptography here.

**Node security release.** Node.js has announced high-severity fixes for 22.x, expected on or shortly after 9 December 2026. The workflow keeps `node-version: 22`. After the release, re-run **Deploy to GitHub Pages** and check the **Setup Node** step shows a version newer than 22.23.5. The last build took Node from the copy already on GitHub's build machine, so a re-run may keep the old version until GitHub updates that machine image. Adding `check-latest: true` under `node-version` would make the workflow look up the newest 22.x itself.

Node 22 reaches end of life on 30 April 2027, so plan a move to Node 24 before then.

The optional Docker preview in `INSTALL.md:20` uses `node:22-alpine`. Run `docker pull node:22-alpine` first, otherwise Docker reuses an older downloaded copy.

## 6. Triage: what cannot be upgraded now

Long-lived items come first.

| Item | One mitigation |
| --- | --- |
| Email to the booking address (long-lived content, outside the repo) | Do not send or request passwords, ID documents or banking details by ordinary email. |
| Classical edge and origin certificates | Keep automatic renewal on so the swap arrives with a normal renewal. |
| GitHub sign-in token (RSA 2048) | Keep `id-token: write` limited to the deploy job, as it is now. |
| SHA-1 commit IDs and Action pins | Keep full-length pins and check any new pin against the Action's official release. |
| GitHub web signature (RSA 4096) | Make sure two-factor sign-in is on for the GitHub account; wait for GitHub. |
| `ffmpeg-static` download without checksum | The build does not use it, so consider `npm ci --ignore-scripts` in CI after testing that change on its own. |

## Outside the repo (owner to review)

Public checks made on 5 December 2026:

- **Cloudflare, visitor side:** TLS 1.3 with X25519MLKEM768 works. TLS 1.1 is refused. TLS 1.2 is still accepted, and one such connection used AES-128 (move to AES-256). Raising the minimum to TLS 1.3 would remove that but can lock out old devices.
- **HSTS:** present on the live site, without `preload`. Plain HTTP redirects to HTTPS.
- **Email:** Cloudflare Email Routing to Gmail. Mail encryption between servers is controlled by those providers and the sender.
- **GitHub, npm registry, Discord invite host:** their certificates and signatures are theirs to upgrade.
