# Aesthetic Interior Studio

*Automatically synced with your [v0.app](https://v0.app) deployments*

[![Deployed on Vercel](https://img.shields.io/badge/Deployed%20on-Vercel-black?style=for-the-badge&logo=vercel)](https://vercel.com/alrayhan587-gmailcoms-projects/v0-aesthetic-interior-studio-os)
[![Built with v0](https://img.shields.io/badge/Built%20with-v0.app-black?style=for-the-badge)](https://v0.app/chat/nwd9w4rzYNl)

## Overview

This repository will stay in sync with your deployed chats on [v0.app](https://v0.app).
Any changes you make to your deployed app will be automatically pushed to this repository from [v0.app](https://v0.app).

## Deployment

Your project is live at:

**[https://vercel.com/alrayhan587-gmailcoms-projects/v0-aesthetic-interior-studio-os](https://vercel.com/alrayhan587-gmailcoms-projects/v0-aesthetic-interior-studio-os)**

## Build your app

Continue building your app on:

**[https://v0.app/chat/nwd9w4rzYNl](https://v0.app/chat/nwd9w4rzYNl)**

## How It Works

1. Create and modify your project using [v0.app](https://v0.app)
2. Deploy your chats from the v0 interface
3. Changes are automatically pushed to this repository
4. Vercel deploys the latest version from this repository

## Mobile Conveyance API

The conveyance API stores a client name, client location, and an array of bill
items. Each bill has `date` (`YYYY-MM-DD`), `from`, `to`, `mode`, `purpose`, and
`amount` (a non-negative number).

All conveyance endpoints require `Authorization: Bearer <CONVEYANCE_API_KEY>`.
Set `CONVEYANCE_API_KEY` to a long random secret in the server deployment
environment before enabling the mobile app. The same credential must be sent by
the app. Because a secret embedded in a distributed mobile app can be extracted,
use a user-scoped token service instead for a public production app.

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/conveyance` | List the latest 100 records |
| POST | `/api/conveyance` | Create a record |
| GET | `/api/conveyance/:id` | Read one record |
| PATCH | `/api/conveyance/:id` | Update supplied fields |
| DELETE | `/api/conveyance/:id` | Delete one record |

For the existing mobile record, send PATCH with the `clientName`,
`clientLocation`, and `bills` fields shown in the app payload. Vercel's production
build applies pending Prisma migrations before building the app. Requests return
503 until the server key is configured and 401 when the bearer token is missing
or incorrect.
