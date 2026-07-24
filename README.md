# ☸️ K8s Web Calculator & Cluster Dashboard Microservice (CI/CD Demo)

An enterprise-grade demonstration of a **containerized Node.js microservice**, **Kubernetes pod load-balancing**, and an automated **CI/CD Pipeline** with GitHub Container Registry (`ghcr.io`), GitHub Pages, KinD (Kubernetes-in-Docker), Portainer CE, and **Interactive SSH Runner Debugging**.

> 🎓 **For Students & Instructors**: This repository is configured as a **GitHub Template Repository**. You can create your own personal copy by clicking **[Use this template]** -> **[Create a new repository]**.
> 
> 📄 **Student Tutorial & Assignment**: Complete step-by-step lab instructions, CLI command exercises, snapshot submission requirements, and grading rubrics are available in both **[docs/STUDENT_TUTORIAL.md](file:///workspaces/CEME-DC-SE-CI_CD_K8s_Demo/docs/STUDENT_TUTORIAL.md)** and **[docs/STUDENT_TUTORIAL.docx](file:///workspaces/CEME-DC-SE-CI_CD_K8s_Demo/docs/STUDENT_TUTORIAL.docx)**.

---

## 🧠 DevOps Concept: Continuous Delivery vs. Continuous Deployment

A core architectural principle demonstrated in this repository is the formal distinction between **Continuous Delivery** and **Continuous Deployment**:

| DevOps Concept | Continuous Integration (CI) | Continuous Delivery (CD - This Repo) | Continuous Deployment |
|---|---|---|---|
| **Pipeline Trigger** | Automated on `push` / `pull_request` | **Manual Approval Gate** (`workflow_dispatch`) | 100% Automated on every push |
| **Primary Goal** | Verifies tests, linting & Docker builds | **Release-Ready State** with explicit deployment authorization | Instant live production deployment |
| **Role in This Lab** | Validates code quality & container build | **Deploys KinD K8s microservice & SSH runner terminal** upon instructor/student approval | N/A |

### Why We Kept the CD Pipeline Manual (`workflow_dispatch`)
1. **Enterprise Approval Gate**: Enterprise Continuous Delivery mandates that while software is always kept in a deployable, release-ready state, pushing to live environments requires explicit human authorization/permission.
2. **Interactive Session & Resource Control**: Manual triggering allows students and instructors to choose exactly when to initialize the live KinD Kubernetes cluster, Portainer dashboard, Cloudflare tunnels, and SSH debugging session for classroom demonstration.

---

## 📌 Project Overview & Architecture

This repository demonstrates how a web application progresses through 6 stages of modern DevOps deployment:

```mermaid
graph TD
    A[Student Repository / Codespaces] -->|workflow_dispatch Approval| B[GitHub Actions Runner VM]
    subgraph Progression Stages
        B --> Stage0[Stage 0: GitHub Pages Static CDN]
        B --> Stage1[Stage 1: Standalone Docker ghcr.io :3000]
        B --> Stage2[Stage 2: Portainer Docker Visualizer :9000]
        B --> Stage3[Stage 3: KinD K8s Microservice :8080]
        B --> Stage4[Stage 4: Kubernetes Telemetry Dashboard :46723]
        B --> Stage5[Stage 5: Live Cloudflare Tunnels & SSH Terminal]
    end
    Stage5 --> C[SSH Connection from Codespaces Terminal]
    C --> D[Raw CLI Commands: docker ps & kubectl get pods]
```

### Deployment Stages Breakdown

1. **Stage 0 (GitHub Pages CDN)**: Static HTML/CSS/JS frontend compiled and published to global GitHub Pages CDN.
2. **Stage 1 (Standalone Docker Container)**: Node.js Express server packaged into a lightweight Alpine container (`Dockerfile`), pushed to `ghcr.io`, and served on port `3000`.
3. **Stage 2 (Docker Observability)**: Portainer CE dashboard deployed on port `9000` with pre-configured admin credentials (`admin` / `admin12345678`).
4. **Stage 3 (Kubernetes Microservice)**: Ephemeral KinD cluster (`ci-cd-demo-cluster`) loaded with app image and 3 pod replicas deployed in `ci-cd-demo` namespace on port `8080`.
5. **Stage 4 (Kubernetes Dashboard)**: Official Kubernetes Web UI Dashboard with 1-click skip access deployed on port `46723`.
6. **Stage 5 (Cloudflare Tunnels & Interactive SSH Terminal)**: Public HTTPS tunnels created for all endpoints and interactive `tmate` SSH shell launched on the runner VM.

---

## 📱 Dynamic UI Deployment Target Detection

The web application UI dynamically inspects its runtime environment and displays a live status badge at the top:

- **`📱 Stage 0: GitHub Pages (Static Web App CDN)`**: Rendered when running as a static site on GitHub Pages.
- **`🐳 Stage 1: Standalone Docker Container`**: Rendered when running inside an isolated Docker container on port `3000`.
- **`☸️ Stage 3: KinD Kubernetes Microservice`**: Rendered when running inside KinD Kubernetes cluster on port `8080`. Displays **real pod name**, **pod IP**, **node name**, and `ci-cd-demo` namespace from K8s Downward API.
- **`💻 Local Node.js Environment`**: Rendered when running locally via `npm start`.

---

## 📂 Repository Structure

```
├── .github/
│   └── workflows/
│       ├── ci.yml            # Automated CI workflow: test, lint, docker check
│       └── cd.yml            # Continuous Delivery workflow: GHCR, KinD K8s, Cloudflare, SSH tmate
├── docs/                     # Student documentation & tutorials
│   ├── STUDENT_TUTORIAL.md   # Hands-on Markdown lab tutorial & rubric
│   └── STUDENT_TUTORIAL.docx # Formatted Microsoft Word lab tutorial
├── k8s/                      # Kubernetes deployment manifests
│   ├── namespace.yaml        # Dedicated 'ci-cd-demo' namespace
│   ├── deployment.yaml       # 3 pod replicas, Downward API, liveness/readiness
│   └── service.yaml          # ClusterIP service mapping port 80 -> 3000
├── public/                   # Frontend web application
│   ├── index.html            # Calculator UI & dynamic environment visualizer
│   ├── app.js                # Frontend logic & live telemetry polling
│   └── style.css             # Glassmorphism dark-mode stylesheet
├── src/
│   └── math.js               # Core math operations engine
├── test/
│   ├── math.test.js          # Native Node.js math test suite
│   └── server.test.js        # Server environment detection smoke tests
├── AGENTS.md                 # Development & quality instructions for AI agents
├── Dockerfile                # Multi-stage production container definition
├── server.js                 # Express server & /api/cluster/info endpoint
└── package.json              # Project dependencies & npm scripts
```

---

## ⚡ Quickstart Guide for Students

### 1. Repository Prerequisites & Setup
1. Click **[Use this template]** -> **[Create a new repository]** on GitHub.
2. Open in **GitHub Codespaces** (`Code` -> `Codespaces` -> `Create codespace on main`).
3. Enable GitHub Actions permissions:
   - `Settings` -> `Actions` -> `General` -> `Workflow permissions` -> **Read and write permissions**.
   - `Settings` -> `Pages` -> `Source` -> **GitHub Actions**.

### 2. Local Testing & Development
```bash
# Install dependencies
npm install

# Run native test suite (9 tests)
npm test

# Run code linter
npm run lint

# Start server locally on port 3000
npm start
```

### 3. Launching the CD Pipeline & SSH Debugging
1. Go to **Actions** -> **Continuous Delivery Pipeline** -> **Run workflow**.
2. Expand step **`Stage 5 - Step 15: Launch Interactive Runner Bash Terminal`** in the log output.
3. Copy the SSH command (e.g. `ssh w9XYZ123abc...@nyc1.tmate.io`).
4. Open a new terminal in Codespaces (`Ctrl + ~`), paste the command, and press `Enter` to connect!
5. Execute raw CLI commands:
   ```bash
   docker ps
   kubectl get pods,svc -n ci-cd-demo
   ```

---

## 📊 Student Assignment & Submission Guidelines

For detailed lab submission instructions, required command snapshot checklists, and the 100-point grading rubric, see:
- 📖 **Markdown Tutorial**: [`docs/STUDENT_TUTORIAL.md`](file:///workspaces/CEME-DC-SE-CI_CD_K8s_Demo/docs/STUDENT_TUTORIAL.md)
- 📄 **Word Document**: [`docs/STUDENT_TUTORIAL.docx`](file:///workspaces/CEME-DC-SE-CI_CD_K8s_Demo/docs/STUDENT_TUTORIAL.docx)
