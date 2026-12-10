# ☸️ K8s Web Calculator & Cluster Dashboard Microservice (CI/CD Demo)

An educational demonstration of a **containerized Node.js microservice**, **Kubernetes pod load-balancing**, and a **6-stage CI/CD pipeline** using GitHub Actions, GitHub Pages, GitHub Container Registry (`ghcr.io`), KinD (Kubernetes-in-Docker), Portainer CE, Cloudflare Tunnels, and an **Interactive Browser Web Terminal (`ttyd`)**.

> 🎓 **For Students & Instructors**: This repository is configured as a **GitHub Template Repository**. Create your own personal copy by clicking **[Use this template]** -> **[Create a new repository]**.
>
> 📖 **Part 2 Student Tutorial**: Step-by-step instructions, CLI verification commands, and the Part 2 checklist (`S13`–`S22` & `Q1`–`Q3`) are in **[docs/STUDENT_TUTORIAL.md](./docs/STUDENT_TUTORIAL.md)**.

---

## 🧠 DevOps Concept: CI vs. Continuous Delivery vs. Continuous Deployment

| DevOps Concept | Continuous Integration (CI) | Continuous Delivery (CD — This Repo) | Continuous Deployment |
|---|---|---|---|
| **Workflow File** | `.github/workflows/ci.yml` | `.github/workflows/cd.yml` | N/A |
| **Pipeline Trigger** | Automated on `push` / `pull_request` | **Manual Approval Gate** (`workflow_dispatch`) | 100% Automated on every push |
| **Primary Goal** | Shift-Left checks: lint, unit tests, Docker build & container health probe | **Release-Ready State** with explicit human deployment approval | Instant live production deployment |
| **Role in This Lab** | Validates code quality & `/api/cluster/info` container startup | Deploys Stages 0–5 (Pages, GHCR, Docker, Portainer, KinD K8s, Dashboard, Tunnels & `ttyd` Terminal) | N/A |

---

## 📌 Project Overview & 6-Stage Delivery Architecture

```mermaid
graph TD
    A["Student Repository / Codespaces"] -->|"workflow_dispatch Approval"| B["GitHub Actions Runner VM"]
    subgraph Progression Stages
        B --> Stage0["Stage 0: GitHub Pages Static CDN"]
        B --> Stage1["Stage 1: Standalone Docker ghcr.io :3000"]
        B --> Stage2["Stage 2: Portainer Docker Visualizer :9000"]
        B --> Stage3["Stage 3: KinD K8s Microservice :8080"]
        B --> Stage4["Stage 4: Kubernetes Web Dashboard :46723"]
        B --> Stage5["Stage 5: Cloudflare Tunnels & ttyd Web Terminal :7681"]
    end
    Stage5 --> C["Browser Web Terminal (ttyd)"]
    C --> D["Raw CLI Commands: docker ps & kubectl get pods"]
```

### Deployment Stages Breakdown

1. **Stage 0 (GitHub Pages CDN):** Packages `public/` and publishes static HTML/CSS/JS assets permanently to GitHub Pages.
2. **Stage 1 (Standalone Docker Container):** Builds the multi-stage Alpine container (`Dockerfile`), pushes to `ghcr.io`, runs `standalone-calc` on port `3000`, and health-checks it.
3. **Stage 2 (Docker Observability):** Launches Portainer CE on port `9000` with pre-configured credentials (`admin` / `admin12345678`).
4. **Stage 3 (Kubernetes Microservice):** Spins up an ephemeral KinD cluster (`ci-cd-demo-cluster`), loads the image, and deploys 3 pod replicas in the `ci-cd-demo` namespace served on port `8080`.
5. **Stage 4 (Kubernetes Dashboard):** Deploys the official Kubernetes Web UI Dashboard with 1-click **Skip** login on port `46723`.
6. **Stage 5 (Cloudflare Tunnels & Interactive `ttyd` Web Terminal):** Opens public HTTPS Cloudflare Tunnels for Stages 1–4, launches an authenticated browser bash terminal (`ttyd` on port `7681`), records permanent artifacts in the workflow Summary, and keeps endpoints alive until `stop-demo` or timer expiry.

---

## 📱 Dynamic UI Deployment Target Detection

The web application dynamically detects its runtime environment and displays a live badge:

- **`📱 Stage 0: GitHub Pages (Static Web App CDN)`**: Static frontend hosted on GitHub Pages.
- **`🐳 Stage 1: Standalone Docker Container`**: Isolated Docker container on port `3000`.
- **`☸️ Stage 3: KinD Kubernetes Microservice`**: 3-replica KinD microservice on port `8080` displaying live **Pod Name**, **Pod IP**, **Node Name**, and `ci-cd-demo` namespace via the Kubernetes Downward API.
- **`💻 Local Node.js Environment`**: Local development via `npm start`.

---

## 📂 Repository Structure

```text
├── .github/
│   └── workflows/
│       ├── ci.yml                # Automated CI: lint, native tests, Docker build & startup probe
│       └── cd.yml                # Manual CD: Stages 0–5 (Pages, GHCR, Portainer, KinD, Tunnels, ttyd)
├── docs/
│   └── STUDENT_TUTORIAL.md       # Part 2 lab walkthrough, CLI commands & checklist
├── k8s/
│   ├── namespace.yaml            # Dedicated 'ci-cd-demo' namespace
│   ├── deployment.yaml           # 3 pod replicas, Downward API, liveness/readiness probes
│   ├── service.yaml              # ClusterIP service mapping port 80 -> 3000
│   └── ingress.yaml              # Optional NGINX Ingress reference manifest
├── public/
│   ├── index.html                # Calculator UI & dynamic environment visualizer
│   ├── app.js                    # Frontend logic & live telemetry polling
│   └── style.css                 # Glassmorphism dark-mode stylesheet
├── scripts/
│   └── cd-helper.sh              # Modular helper commands invoked by cd.yml
├── src/
│   └── math.js                   # Core math operations engine
├── test/
│   ├── math.test.js              # Native Node.js math test suite
│   └── server.test.js            # Server environment detection smoke tests
├── AGENTS.md                     # Development & quality instructions for AI agents
├── Dockerfile                    # Multi-stage production container (node:24-alpine, non-root appuser)
├── server.js                     # Express server & /api/cluster/info endpoint
└── package.json                  # Project dependencies & npm scripts
```

---

## ⚡ Quickstart Guide for Students

### 1. Repository Prerequisites & Setup
1. Click **[Use this template]** -> **[Create a new repository]** on GitHub (set visibility to **Public**).
2. Enable required GitHub permissions:
   - **Settings -> Actions -> General -> Workflow permissions** -> **Read and write permissions** -> **Save**.
   - **Settings -> Pages -> Build and deployment -> Source** -> **GitHub Actions**.
3. Open in **GitHub Codespaces** (**Code -> Codespaces -> Create codespace on main**) or clone locally.

### 2. Local Testing & Development
```bash
# Install dependencies
npm install

# Run code linter and native test suite (9 tests)
npm run lint
npm test

# Start server locally on port 3000
npm start
```

### 3. Launching the CD Pipeline & Live Web Terminal
1. Go to **Actions -> Continuous Delivery Pipeline -> Run workflow** (`demo_duration`: `15` or `30`, `enable_terminal`: `true`).
2. Expand **Stage 5 - Step 16: Live Demo Endpoints & Keep-Alive** to get all public HTTPS URLs.
3. Open the **Stage 5 — Live Web Terminal** URL in your browser (`admin` / `admin12345678`) and run raw CLI inspection commands:
   ```bash
   docker ps
   kubectl get pods,services,endpoints -n ci-cd-demo -o wide
   stop-demo   # Ends the keep-alive session cleanly when finished
   ```

For the full Part 2 walkthrough, verification script, and submission checklist, see **[docs/STUDENT_TUTORIAL.md](./docs/STUDENT_TUTORIAL.md)**.
