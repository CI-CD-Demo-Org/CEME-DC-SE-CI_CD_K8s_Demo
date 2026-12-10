# 🎓 Part 2 Student Lab Tutorial: Automated CI/CD, Docker & Cloud-Hosted KinD Kubernetes

**Course:** SE-860: Advanced Software Engineering (Fall 2026)  
**Repository:** `CEME-DC-SE-CI_CD_K8s_Demo`  
**Lab Scope:** Assignment 3 — **Part 2** (Automated CI/CD Pipeline, Containerization & Cloud-Hosted KinD Microservice Lab)

---

## 🧠 Core DevOps Concept: Continuous Integration vs. Continuous Delivery vs. Continuous Deployment

| DevOps Stage | Workflow File | Pipeline Trigger | Role in Part 2 |
|---|---|---|---|
| **Continuous Integration (CI)** | `.github/workflows/ci.yml` | **Automated** on `push` / `pull_request` to `main` | Runs Shift-Left quality gates: `npm run lint`, `npm test` (9 native Node.js tests), `docker build`, and a transient container health probe (`curl -f http://localhost:3000/api/cluster/info`). |
| **Continuous Delivery (CD — This Lab)** | `.github/workflows/cd.yml` | **Manual Approval Gate** (`workflow_dispatch`) | Executes the **6-stage progression** on an Ubuntu runner VM: **Stage 0** (GitHub Pages CDN) -> **Stage 1** (GHCR image + Standalone Docker `:3000`) -> **Stage 2** (Portainer CE `:9000`) -> **Stage 3** (KinD K8s 3-replica microservice `:8080`) -> **Stage 4** (K8s Web Dashboard `:46723`) -> **Stage 5** (Cloudflare Tunnels + Interactive `ttyd` Web Terminal `:7681`). |
| **Continuous Deployment** | N/A | 100% automated to production | Automatically releases every passing commit to production with zero human gate. |

### Why Continuous Delivery Uses a Manual Approval Gate (`workflow_dispatch`)
1. **Enterprise Release Authorization:** Software stays in a verified, release-ready state via CI, while releasing to live infrastructure requires explicit human approval.
2. **Ephemeral Demo & Resource Control:** Lets students and instructors control exactly when to spin up the KinD cluster, Portainer CE, Kubernetes Dashboard, Cloudflare Tunnels, and live `ttyd` Web Terminal (and shut them down cleanly via `stop-demo`).

---

## 📌 6-Stage Delivery Architecture

In this lab, you deploy the **Node.js Web Calculator & Cluster Telemetry Microservice** across six progressive stages inside one GitHub Actions runner:

- **Stage 0 — GitHub Pages CDN:** Packages `public/` and publishes the static frontend permanently to GitHub Pages.
- **Stage 1 — Standalone Docker Container (`:3000`):** Builds the multi-stage `Dockerfile` (`node:24-alpine`, non-root `appuser`), pushes `ghcr.io/<username>/<repo>:latest`, and runs `standalone-calc`.
- **Stage 2 — Portainer CE Observability (`:9000`):** Launches Portainer CE with pre-configured credentials (`admin` / `admin12345678`) to visualize running Docker containers.
- **Stage 3 — Ephemeral KinD Kubernetes Microservice (`:8080`):** Creates `ci-cd-demo-cluster`, loads the built image, and deploys 3 Pod replicas (`calculator-deployment`) behind `calculator-service` (`ClusterIP`) in the `ci-cd-demo` namespace with Downward API telemetry.
- **Stage 4 — Kubernetes Web UI Dashboard (`:46723`):** Deploys the official Kubernetes Dashboard with 1-click **Skip** login (`--enable-skip-login`) targeting `ci-cd-demo`.
- **Stage 5 — Cloudflare Tunnels & Interactive Web Terminal (`:7681`):** Exposes Stages 1–4 over public HTTPS URLs, starts a browser-based bash terminal via `ttyd`, records permanent artifacts in the workflow Summary, and keeps the session alive until `stop-demo` or timer expiry.

---

## 🚀 Step 1: Repository Setup, Personalization & Automated CI (Task 7)

### 1.1 Create Your Personal Repository from Template
1. Open the template repository on GitHub and click **Use this template -> Create a new repository**.
2. Name your repository `CEME-DC-SE-CI_CD_K8s_Demo` (or a custom name), set visibility to **Public**, and click **Create repository**.
3. Configure **required permissions** before triggering workflows:
   - **Actions Write Permissions:** **Settings -> Actions -> General -> Workflow permissions** -> select **Read and write permissions** -> click **Save**.
   - **GitHub Pages Source:** **Settings -> Pages -> Build and deployment -> Source** -> select **GitHub Actions**.

### 1.2 Personalize `public/index.html` & Verify CI Locally
1. Open your repository in **GitHub Codespaces** (**Code -> Codespaces -> Create codespace on main**) or clone locally with Node.js 20/24.
2. Edit the `<footer class="app-footer">` line in `public/index.html` to include your **Full Name and Registration/Roll Number**:
   ```html
   <footer class="app-footer">
     <p>CEME-DC-SE • Your Name (Reg# XXXXX) • Kubernetes & Docker CI/CD Microservice Demo</p>
   </footer>
   ```
3. Run the local quality checks and push to `main` to automatically trigger `.github/workflows/ci.yml`:
   ```bash
   npm install
   npm run lint
   npm test

   git add public/index.html
   git commit -m "chore: personalize web calculator footer with student details"
   git push origin main
   ```
4. Open the **Actions** tab on GitHub and verify **Continuous Integration Pipeline (`Build, Test & Lint`)** passes every step, including `Build Docker Image` and `Test Docker Container Startup & Telemetry Endpoint`.

---

## ⚡ Step 2: Run the 6-Stage Continuous Delivery Pipeline (Task 8)

1. Go to **Actions -> Continuous Delivery Pipeline** and click **Run workflow**.
2. Verify the inputs:
   - **Demo Keep-Alive Duration in Minutes:** `15` (or `30` for extra capture time)
   - **Enable Interactive Runner Bash Terminal:** `true` (checked)
3. Click the green **Run workflow** button and open **Educational CI/CD Pipeline (Stage 0 to Stage 5)**.
4. Once Stages 0–4 succeed (~2–3 minutes), expand **Stage 5 - Step 16: Live Demo Endpoints & Keep-Alive** to view all live public URLs:
   - **Stage 0 — Web App (Permanent):** `https://<username>.github.io/<repo>/`
   - **Stage 1 — Docker App:** `https://<random>.trycloudflare.com`
   - **Stage 2 — Portainer Dashboard:** `https://<random>.trycloudflare.com` (`admin` / `admin12345678`)
   - **Stage 3 — K8s Microservice:** `https://<random>.trycloudflare.com`
   - **Stage 4 — K8s Dashboard:** `https://<random>.trycloudflare.com/api/v1/namespaces/kubernetes-dashboard/services/https:kubernetes-dashboard:/proxy/#/workloads?namespace=ci-cd-demo`
   - **Stage 5 — Live Web Terminal:** `https://<random>.trycloudflare.com` (`admin` / `admin12345678`)
5. Check the workflow **Summary** tab (Step 15) and GitHub **Packages** to verify your permanent GitHub Pages link and `ghcr.io/<username>/<repo>:latest` image.

---

## 🌐 Step 3: Verify Multi-Stage Web UI & Dashboards (Task 9)

While Step 16 is active, open each endpoint in your browser:
1. **Stage 0 (GitHub Pages):** Confirm the `Stage 0: GitHub Pages` badge (`Client-Side JS`) and your personalized footer.
2. **Stage 1 (Standalone Docker):** Confirm the `🐳 Standalone Docker Container` badge (`standalone-calc`, Port `3000`) and your personalized footer.
3. **Stage 2 (Portainer CE):** Sign in (`admin` / `admin12345678`), open the `local` environment -> **Containers**, and inspect `standalone-calc`, `portainer-demo`, and `ci-cd-demo-cluster-control-plane`.
4. **Stage 3 (KinD K8s Microservice):** Confirm the `☸️ KinD Kubernetes Microservice` badge, perform a calculation, and inspect real Downward API metadata (**Pod Name**, **Pod IP**, **Node Name**, `ci-cd-demo` namespace) plus your personalized footer.
5. **Stage 4 (Kubernetes Web Dashboard):** Click **Skip** to enter the `ci-cd-demo` namespace and verify `calculator-deployment` (`3/3` Running Pods) and `calculator-service`.

---

## 🖥️ Step 4: Interactive Runner Web Terminal (`ttyd`) CLI Inspection (Task 10)

Open the **Stage 5 — Live Web Terminal** URL in your browser and sign in with `admin` / `admin12345678`. Run the following commands inside the live runner bash session:

```bash
# 1. Inspect Docker containers, logs, and resource utilization
docker ps --format "table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}"
docker logs standalone-calc --tail 20
docker stats --no-stream

# 2. Inspect KinD Kubernetes node, Pods, Services, and Endpoints
kubectl get nodes -o wide
kubectl get pods,services,endpoints -n ci-cd-demo -o wide
kubectl describe deployment calculator-deployment -n ci-cd-demo | head -n 35

# 3. Verify ClusterIP Service load balancing across all 3 Pods & inspect Pod logs
POD=$(kubectl get pods -n ci-cd-demo -l app=calculator -o jsonpath='{.items[0].metadata.name}')
kubectl exec -n ci-cd-demo "$POD" -- node -e '
  const http = require("http");
  (async () => {
    for (let i = 1; i <= 6; i++) {
      const body = await new Promise((resolve, reject) => {
        http.get("http://calculator-service/api/cluster/info", { agent: false }, res => {
          let d = ""; res.on("data", c => d += c); res.on("end", () => resolve(d));
        }).on("error", reject);
      });
      const j = JSON.parse(body);
      console.log(`Req ${i}: ${j.podName} (${j.podIp})`);
    }
  })();
'
kubectl logs -l app=calculator -n ci-cd-demo --tail 15

# 4. End the keep-alive session cleanly once all captures are complete
stop-demo
```

---

## 📋 Part 2 Submission Checklist (`S13`–`S22` & `Q1`–`Q3`)

Compile the following Part 2 evidence (together with Part 1 `S1`–`S12`) into your single consolidated PDF (`Assignment3_<RollNo>_<FullName>.pdf`):

- **S13:** Local `npm run lint`, `npm test` (9/9 passing), `git push`, and Actions/Pages repository permissions.
- **S14:** Automated CI Pipeline (`ci.yml`) green run including Docker image build and `/api/cluster/info` health probe.
- **S15:** Manual CD Pipeline (`cd.yml`) Stages 0–4 green and Step 16 printing live Stage 0–5 URLs.
- **S16:** Workflow Summary / GHCR Packages proving permanent GitHub Pages URL and `ghcr.io/<user>/<repo>:latest`.
- **S17:** Side-by-side comparison of Stage 0 (GitHub Pages) and Stage 1 (Standalone Docker) with personalized footer.
- **S18:** Stage 3 (KinD K8s Microservice) badge, calculation result, Downward API Pod/IP/Node telemetry, and personalized footer.
- **S19:** Stage 2 Portainer CE containers list + Stage 4 Kubernetes Web UI Dashboard (`ci-cd-demo`, `3/3` Pods).
- **S20:** Live Web Terminal (`ttyd`) showing `docker ps`, `docker logs standalone-calc`, and `docker stats --no-stream` (plus pasted text output of `docker ps`).
- **S21:** Live Web Terminal showing `kubectl get nodes -o wide` and `kubectl get pods,services,endpoints -n ci-cd-demo -o wide` (plus pasted text output).
- **S22:** Live Web Terminal showing the 6-request `calculator-service` Pod rotation probe, `kubectl logs`, and `stop-demo` clean termination.
- **Reflections `Q1`–`Q3`:** Concise answers covering CI vs. CD vs. Continuous Deployment, Part 1 `LoadBalancer` vs. Part 2 `ClusterIP` + `port-forward` load balancing, and multi-stage `Dockerfile` + non-root `appuser` security.
