# MCP React Widget

React-based widget app (CRA + `react-app-rewired`) that builds to the `build/` folder and is configured for deployment to Azure Static Web Apps.

## Prerequisites

- Node.js 18+ (recommended LTS)
- npm 9+

## Local Setup

Install dependencies:

```bash
npm ci
```

If `package-lock.json` is intentionally updated, you can use:

```bash
npm install
```

Run locally:

```bash
npm start
```

## Build

Create a production build:

```bash
npm run build
```

Output is generated in:

```text
build/
```

## Deploy Target

This repository is configured to deploy to **Azure Static Web Apps** via Azure DevOps pipeline:

- Pipeline file: `azure-static-web-apps-lemon-mud-04e9b210f.yml`
- App source location: `/`
- Build output location: `build`
- Production branch: `main`
- Trigger branches include: `main`, `stage`, `dev`

### Azure DevOps Pipeline Prerequisites

1. Create or use an Azure Static Web App resource.
2. In Azure DevOps, ensure variable group `Azure-Static-Web-Apps-lemon-mud-04e9b210f-variable-group` exists.
3. Add secret variable:
	`AZURE_STATIC_WEB_APPS_API_TOKEN_LEMON_MUD_04E9B210F`
4. Authorize the pipeline to use that variable group.

### Deploy Flow

1. Commit and push changes to `main` for production deployment.
2. Push to `dev` or `stage` for non-production validation flows.
3. Azure DevOps runs `AzureStaticWebApp@0` and publishes the `build/` artifacts.

## Test

Run tests:

```bash
npm test
```

## Notes

- `homepage` is set to `.` in `package.json` for relative asset paths.
- Build may show ESLint warnings; warnings do not block output unless configured to fail.