# Security Policy

## Supported Versions

Security fixes and updates are applied to the latest code on the `main` branch.

| Version | Supported |
| :--- | :--- |
| `main` (`v2.1.x`) | ✅ Yes |
| Older versions (`< 2.1`) | ❌ No |

## Reporting a Vulnerability

If you discover a potential security issue in Pocket Studio, **please do not open a public GitHub issue.**

Instead, report it privately using GitHub's built-in Private Vulnerability Reporting:

1. Go to the **Security** tab of this repository.
2. Click **Advisories** → **Report a vulnerability** (or open a private report directly at `https://github.com/mehhhtaabhi-dotcom/pocket-studio/security/advisories/new`).
3. Include:
   - A clear description of the issue and affected file(s)
   - Steps to reproduce the behavior
   - Your environment (Android/Termux, Linux, or macOS) and Node.js version
   - Any suggested fix or workaround (optional)

> **Privacy Reminder:** Never paste your real `.token`, GitHub PATs, API keys, or active tunnel URLs into a report or public issue.

## Response Process

- We aim to acknowledge private reports within **72 hours**.
- Once confirmed, we will work on a fix and coordinate disclosure before publishing any details.

## Safe Usage Reminders

- Keep your local bridge `.token`, SSH keys, and `mcp_config.json` private and never commit them to version control.
- Stop the bridge (`start-bridge.sh stop`) when you are not actively using remote control.
- Rotate your local `.token` immediately if a connector URL is ever shared or captured in a screenshot.
