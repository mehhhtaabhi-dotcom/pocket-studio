# Contributing to Pocket Studio

Thank you for your interest in improving **Pocket Studio**! Whether you're a filmmaker, beginner exploring Android Termux, or developer, contributions of all kinds are welcome.

## Ways to Contribute

- **Ask questions or share feedback:** Open a [Setup Help & Questions](.github/ISSUE_TEMPLATE/help_question.yml) issue if something in the setup guide feels unclear.
- **Report a bug:** Use the [Bug Report](.github/ISSUE_TEMPLATE/bug_report.yml) form and include your device/chipset and sanitized logs.
- **Suggest a feature or workflow:** Open a [Feature Request](.github/ISSUE_TEMPLATE/feature_request.yml) for new MCP tools, chipset tips, or creative pipeline helpers.
- **Improve code or docs:** Fork the repository, make your edits on a new branch, and open a Pull Request.

## Before Opening a Pull Request

1. **Keep it beginner-friendly:** Avoid adding mandatory setup steps that complicate installation on Android Termux.
2. **Test your changes:**
   - JavaScript (`.mjs`): `node --check <file>`
   - Shell scripts (`bin/`, `start-bridge.sh`): `bash -n <file>`
   - Python scripts (`bin/soundbox-live`, `bin/studio-bridge`): `python3 -m py_compile <file>`
3. **Zero secrets or personal paths:** Never commit `.token`, `.env`, API keys, GitHub PATs, `rclone.conf`, SSH keys, active tunnel URLs, or personal identifiers.
4. **Keep PRs focused:** One clear fix or feature per Pull Request makes review fast and easy.

## Reporting Security Issues

Please do **not** open a public issue for security vulnerabilities. Follow the private reporting steps in [SECURITY.md](SECURITY.md).
