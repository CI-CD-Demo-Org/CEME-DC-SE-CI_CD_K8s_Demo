# 🎓 Student Lab Tutorial & Assignment: CI/CD, Docker & Kubernetes Hands-on

**Course / Workshop**: Containerization, CI/CD Pipelines & Kubernetes Microservices  
**Repository**: `CEME-DC-SE-CI_CD_K8s_Demo`  
**Lab Type**: Hands-on Practical Lab & Interactive Terminal Verification  

---

## 🧠 DevOps Core Concept: Continuous Delivery vs. Continuous Deployment

Before starting the lab, understand the essential difference between **Continuous Delivery** and **Continuous Deployment**:

- **Continuous Integration (CI)**: Automatically builds, lints (`npm run lint`), and tests (`npm test`) every code commit to ensure code quality.
- **Continuous Delivery (CD - This Lab)**: Keeps the software in a **100% release-ready state**, but deployment to live environments requires a **Manual Approval Gate** (`workflow_dispatch`).
- **Continuous Deployment**: Pushes every passing commit directly to live production with **zero human intervention**.

### Why is Continuous Delivery (Manual Trigger) Used in This Lab?
1. **Enterprise Authorization Gate**: Production deployments in enterprise IT require explicit human authorization before releasing live workloads.
2. **Resource & Session Control**: Allows students and instructors to choose exactly when to launch the 15-to-60 minute live presentation session, KinD Kubernetes cluster, and SSH terminal.

---

## 📌 Executive Summary & Architecture Overview

In this lab, you will deploy a multi-stage **Node.js Web Calculator & Microservice** using GitHub Actions, Docker, KinD (Kubernetes-in-Docker), and Cloudflare Tunnels. 

You will experience the full progression of modern DevOps deployment:
- **Stage 0 (GitHub Pages CDN)**: Static web asset compilation and global CDN distribution.
- **Stage 1 (Standalone Docker Container)**: Building an OCI image (`ghcr.io`) and running an isolated container.
- **Stage 2 (Docker Observability)**: Monitoring container CPU/RAM via Portainer CE dashboard.
- **Stage 3 (Kubernetes Microservice)**: Provisioning an ephemeral KinD cluster and deploying a 3-replica load-balanced microservice.
- **Stage 4 (Kubernetes Dashboard)**: Monitoring cluster telemetry via the official Kubernetes Web UI.
- **Stage 5 (Live Public Tunnels & Interactive SSH Terminal)**: Connecting directly to the runner VM to inspect Docker and Kubernetes with raw CLI commands.

---

## 🚀 Module 1: Prerequisites & Repository Setup

### 1.1 Create Your Personal Repository from Template
1. Navigate to the main repository: `https://github.com/CEME-DC-SE/CEME-DC-SE-CI_CD_K8s_Demo`.
2. Click the green **"Use this template"** button at the top right, then select **"Create a new repository"**.
3. Name your repository `CEME-DC-SE-CI_CD_K8s_Demo` (or a custom name) and select **Public**.
4. Click **Create repository from template**.

### 1.2 Open in GitHub Codespaces
1. On your newly created repository page, click the green **"Code"** button.
2. Select the **Codespaces** tab and click **"Create codespace on main"**.
3. Wait for VS Code in your browser to finish initializing the workspace environment.

### 1.3 Configure GitHub Actions & Pages Permissions (CRITICAL)
Before running the pipeline, enable required GitHub token permissions:

1. **Enable Workflow Write Permissions**:
   - Go to your repository **Settings** -> **Actions** -> **General**.
   - Scroll down to **Workflow permissions**.
   - Select **"Read and write permissions"**.
   - Click **Save**.

2. **Configure GitHub Pages Source**:
   - Go to your repository **Settings** -> **Pages**.
   - Under **Build and deployment** -> **Source**, select **"GitHub Actions"**.

---

## ⚡ Module 2: Triggering the Continuous Delivery Pipeline

1. In your repository, click the **Actions** tab.
2. Under **Workflows** on the left menu, select **Continuous Delivery Pipeline**.
3. Click the **Run workflow** dropdown button on the right.
4. Verify the parameters:
   - **Demo Keep-Alive Duration**: `15` minutes (or `30`).
   - **Enable Interactive Runner Bash Terminal**: `true` (Checked).
5. Click the green **Run workflow** button.

---

## 🖥️ Module 3: Connecting to the Runner VM via SSH

Once Stage 5 of the pipeline begins:

1. Open the job details by clicking **Educational CI/CD Pipeline (Stage 0 to Stage 5)**.
2. Click to expand **`Stage 5 - Step 15: Launch Interactive Runner Bash Terminal`**.
3. Locate the printed connection details:
   ```text
   Notice: Web shell: https://tmate.io/t/w9XYZ123abc...
   Notice: SSH: ssh w9XYZ123abc...@nyc1.tmate.io
   ```
4. **Connect via Codespaces Terminal**:
   - Copy the `SSH` command (e.g. `ssh w9XYZ123abc...@nyc1.tmate.io`).
   - Open a terminal tab inside VS Code / Codespaces (`Ctrl + ~`).
   - Paste the SSH command and hit `Enter`.
   - Press **`q`** or **`Enter`** to dismiss the welcome banner.

---

## 🧪 Module 4: Hands-on CLI Lab Commands

Once connected inside the runner VM terminal, execute the following standard CLI commands to complete your lab inspection:

### Task 4.1: Inspect Docker Containers
```bash
# 1. List all active containers (standalone-calc, portainer-demo, KinD node)
docker ps --format "table {{.Names}}\t{{.Image}}\t{{.Status}}\t{{.Ports}}"

# 2. View logs of the standalone calculator container
docker logs standalone-calc --tail 20

# 3. View live CPU & RAM metrics of running containers
docker stats --no-stream
```

### Task 4.2: Inspect Kubernetes Cluster & Workloads
```bash
# 1. Inspect cluster node status
kubectl get nodes -o wide

# 2. List all pod replicas and services in the 'ci-cd-demo' namespace
kubectl get pods,services -n ci-cd-demo

# 3. Describe the deployment details
kubectl describe deployment calculator-deployment -n ci-cd-demo

# 4. View logs from one of the live calculator pods
kubectl logs -l app=calculator -n ci-cd-demo --tail 20
```

---

## 📸 Module 5: Required Submission Snapshots

To receive full credit for this assignment, you must capture and submit **5 required screenshots/snapshots** in your lab report:

| Snapshot # | Required Content / Command | Description |
|---|---|---|
| **Snapshot 1** | **SSH Connection Success** | Screenshot of your Codespaces terminal showing successful SSH connection to the runner VM (`tmate` session active). |
| **Snapshot 2** | **Docker Containers (`docker ps`)** | Output of `docker ps` showing `standalone-calc` and `portainer-demo` containers running. |
| **Snapshot 3** | **Kubernetes Nodes (`kubectl get nodes`)** | Output of `kubectl get nodes -o wide` showing `ci-cd-demo-cluster-control-plane` node `Ready`. |
| **Snapshot 4** | **Kubernetes Pods & Services (`kubectl get pods,svc -n ci-cd-demo`)** | Output of `kubectl get pods,services -n ci-cd-demo` showing 3 pod replicas `Running` and `calculator-service`. |
| **Snapshot 5** | **Live Web UI Badge** | Screenshot of the Web Calculator UI showing the dynamic header badge `☸️ Stage 3: KinD Kubernetes Microservice`. |

---

## 📊 Module 6: Assignment Grading Rubric (100 Points Total)

| Criteria | Max Points | Evaluation Description |
|---|---|---|
| **1. Repository & Permissions Setup** | **20 pts** | Successfully created template repo/fork, opened in Codespaces, and enabled `Read and write permissions` for GitHub Actions & Pages. |
| **2. Pipeline Execution** | **20 pts** | Successful completion of Stage 0 through Stage 5 in GitHub Actions without pipeline failure. |
| **3. SSH Runner Connection & Docker CLI** | **25 pts** | Submitted valid snapshots of SSH terminal session and Docker CLI commands (`docker ps`, `docker logs`, `docker stats`). |
| **4. Kubernetes Orchestration CLI** | **25 pts** | Submitted valid snapshots of `kubectl get nodes` and `kubectl get pods,services -n ci-cd-demo` demonstrating microservice inspection. |
| **5. Live Application & UI Telemetry** | **10 pts** | Submitted valid snapshot of the live web app UI showing the dynamic `KinD Kubernetes Microservice` badge. |

---

## ✍️ Student Submission Checklist & Reflection Questions
- [ ] Submitted PDF / Word Report containing all **5 required snapshots**.
- [ ] Pasted text output of `docker ps` and `kubectl get pods -n ci-cd-demo`.
- [ ] **Reflection Q1**: *What is the fundamental difference between Continuous Delivery and Continuous Deployment, and why is CD kept manual in this lab?*
- [ ] **Reflection Q2**: *How does Kubernetes load-balance incoming HTTP requests across 3 pod replicas in the `ci-cd-demo` namespace?*
