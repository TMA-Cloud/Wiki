---
title: 'Getting Started'
description: 'Choose a deployment method and install TMA Cloud.'
---

Choose a deployment method and install TMA Cloud.

## What Is TMA Cloud?

TMA Cloud is a self-hosted cloud storage platform that provides:

- AES-256-GCM-encrypted file storage in an S3-compatible bucket
- A desktop app for Windows, macOS and Linux, with Cloud Drive
- Read-only share links with expiry controls
- Word, Excel, PowerPoint and PDF files edited in the browser, and any file in the apps on your computer
- Sub-users with separate file permissions

## Prerequisites

You need:

- **Docker** with Docker Compose, for the standard install
- Or, to build from source: **Rust** (stable) and **trunk** for the web app
- **PostgreSQL** (v17+)
- **Redis** (v6+). `REDIS_URL` must be set, but the server keeps running while Redis is unreachable: caching is off and live updates reach only clients of the same server process

## Quick Installation

1. **[Installation Guide](/docs/getting-started/installation)** - Step-by-step installation instructions
2. **[Docker Compose / Docker](/docs/getting-started/docker)** - Deploy with `docker-compose` (curl, no clone) or prebuilt images
3. **[Desktop App](/docs/getting-started/desktop-app)** - Install the desktop app for Windows, macOS or Linux
4. **[Environment Setup](/docs/getting-started/environment-setup)** - Configure environment variables
5. **[First Login](/docs/getting-started/first-login)** - Create your first account

## Next Steps

Once installed:

- Review the [Architecture Overview](/docs/concepts/architecture) to understand the system
- Check out [User Guides](/docs/guides/user/upload-files) to learn how to use TMA Cloud
- Explore the [API Documentation](/docs/api/overview) for integration

---

**Ready to install?** Continue to [Installation →](/docs/getting-started/installation)
