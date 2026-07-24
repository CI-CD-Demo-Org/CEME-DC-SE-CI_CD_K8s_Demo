/**
 * Web Application Logic for Web Calculator
 * Dynamically detects deployment target (GitHub Pages CDN, Docker, KinD K8s, or Local Node.js)
 * and updates real telemetry.
 */
document.addEventListener('DOMContentLoaded', () => {
  const numA = document.getElementById('numA');
  const numB = document.getElementById('numB');
  const resultVal = document.getElementById('result-value');
  const buttons = document.querySelectorAll('.btn-op');

  const targetStageTag = document.getElementById('target-stage-tag');
  const targetEnvTag = document.getElementById('target-env-tag');
  const pipelineStatus = document.getElementById('pipeline-status');
  const bannerIcon = document.getElementById('banner-icon');
  const bannerText = document.getElementById('banner-text');
  const k8sModeBadge = document.getElementById('k8s-mode-badge');

  const podName1 = document.getElementById('pod-name-1');
  const podNode1 = document.getElementById('pod-node-1');
  const podIp1 = document.getElementById('pod-ip-1');
  const servingPodName = document.getElementById('serving-pod-name');
  const servingPodDetails = document.getElementById('serving-pod-details');

  // Helper for client-side calculation fallback
  function calculateClientSide(op, a, b) {
    const math = window.MathLib || {};
    let res;
    try {
      switch (op) {
        case 'add': res = math.add ? math.add(a, b) : a + b; break;
        case 'subtract': res = math.subtract ? math.subtract(a, b) : a - b; break;
        case 'multiply': res = math.multiply ? math.multiply(a, b) : a * b; break;
        case 'divide': res = math.divide ? math.divide(a, b) : a / b; break;
        case 'power': res = math.power ? math.power(a, b) : Math.pow(a, b); break;
        default: res = 0;
      }
      resultVal.textContent = res;
      resultVal.style.color = '#3fb950';
    } catch (e) {
      resultVal.textContent = `Error: ${e.message}`;
      resultVal.style.color = '#f85149';
    }
  }

  // Render environment details on UI
  function renderEnvironmentUI(envData) {
    if (!envData) {
      // Stage 0: GitHub Pages Static Fallback
      if (targetStageTag) targetStageTag.textContent = 'Stage 0';
      if (targetEnvTag) targetEnvTag.textContent = 'GitHub Pages CDN';
      if (pipelineStatus) pipelineStatus.textContent = 'Stage 0: GitHub Pages';
      if (bannerIcon) bannerIcon.textContent = '📱';
      if (bannerText) bannerText.innerHTML = 'Target: <strong>Stage 0 (Plain Web App on GitHub Pages CDN)</strong> • Engine: <code>Client-Side JS</code>';
      if (k8sModeBadge) k8sModeBadge.textContent = 'Target: Stage 0 (CDN)';

      if (podName1) podName1.textContent = 'github-pages-cdn';
      if (podNode1) podNode1.textContent = 'GitHub Global CDN';
      if (podIp1) podIp1.textContent = window.location.hostname || 'github.io';

      if (servingPodName) servingPodName.textContent = 'GitHub Pages Web Host';
      if (servingPodDetails) servingPodDetails.textContent = 'Static Web App • No backend required';
      return;
    }

    const { env } = envData;
    if (!env) return;

    if (targetStageTag) targetStageTag.textContent = env.targetStage || 'Active';
    if (targetEnvTag) targetEnvTag.textContent = env.badgeLabel || env.targetName;
    if (pipelineStatus) pipelineStatus.textContent = `${env.badgeIcon || '⚡'} ${env.badgeLabel}`;
    if (bannerIcon) bannerIcon.textContent = env.badgeIcon || '🚀';
    
    if (env.type === 'kubernetes') {
      if (bannerText) bannerText.innerHTML = `Target: <strong>${env.targetName}</strong> • Namespace: <code>${env.namespace}</code> • Service: <code>Port ${env.port}</code>`;
      if (k8sModeBadge) k8sModeBadge.textContent = `Cluster Mode: ${env.namespace}`;
      if (podName1) podName1.textContent = env.podName;
      if (podNode1) podNode1.textContent = env.nodeName;
      if (podIp1) podIp1.textContent = env.podIp;
      if (servingPodName) servingPodName.textContent = env.podName;
      if (servingPodDetails) servingPodDetails.textContent = `Node: ${env.nodeName} | Pod IP: ${env.podIp} | Namespace: ${env.namespace}`;
    } else if (env.type === 'docker') {
      if (bannerText) bannerText.innerHTML = `Target: <strong>${env.targetName}</strong> • Container: <code>${env.containerName}</code> • Port: <code>${env.port}</code>`;
      if (k8sModeBadge) k8sModeBadge.textContent = 'Docker Container Mode';
      if (podName1) podName1.textContent = 'standalone-calc-container';
      if (podNode1) podNode1.textContent = 'Docker Engine Host';
      if (podIp1) podIp1.textContent = '127.0.0.1:3000';
      if (servingPodName) servingPodName.textContent = 'standalone-calc (Docker)';
      if (servingPodDetails) servingPodDetails.textContent = 'Isolated OCI Container • Express Engine';
    } else {
      if (bannerText) bannerText.innerHTML = `Target: <strong>${env.targetName}</strong> • Port: <code>${env.port}</code>`;
      if (k8sModeBadge) k8sModeBadge.textContent = 'Local Dev Server';
      if (podName1) podName1.textContent = 'local-node-process';
      if (podNode1) podNode1.textContent = 'Local Host Machine';
      if (podIp1) podIp1.textContent = `http://127.0.0.1:${env.port}`;
      if (servingPodName) servingPodName.textContent = 'Node.js Express Server';
      if (servingPodDetails) servingPodDetails.textContent = 'Local Development Runtime';
    }
  }

  // Handle calculator operations
  buttons.forEach(btn => {
    btn.addEventListener('click', async () => {
      const op = btn.getAttribute('data-op');
      const a = parseFloat(numA.value);
      const b = parseFloat(numB.value);

      if (isNaN(a) || isNaN(b)) {
        resultVal.textContent = 'Error: Invalid Input';
        resultVal.style.color = '#f85149';
        return;
      }

      try {
        const response = await fetch('/api/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ op, a, b })
        });

        if (response.ok) {
          const data = await response.json();
          resultVal.textContent = data.result;
          resultVal.style.color = '#3fb950';
          if (data.env) {
            renderEnvironmentUI(data);
          }
        } else {
          calculateClientSide(op, a, b);
        }
      } catch (err) {
        calculateClientSide(op, a, b);
      }
    });
  });

  // Fetch live telemetry metrics
  async function updateTelemetry() {
    try {
      const res = await fetch('/api/cluster/info');
      if (res.ok) {
        const info = await res.json();
        renderEnvironmentUI(info);
      } else {
        renderEnvironmentUI(null);
      }
    } catch (e) {
      renderEnvironmentUI(null);
    }
  }

  updateTelemetry();
  setInterval(updateTelemetry, 5000);
});
