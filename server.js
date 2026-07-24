const express = require('express');
const path = require('path');
const MathLib = require('./src/math.js');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/src', express.static(path.join(__dirname, 'src')));

// Helper function to detect the active runtime environment dynamically
function getDeploymentEnvironment() {
  const isK8s = !!process.env.POD_NAME || process.env.DEPLOYMENT_ENV === 'kubernetes';
  const isDocker = !isK8s && (process.env.DOCKER_CONTAINER === 'true' || require('fs').existsSync('/.dockerenv'));

  if (isK8s) {
    return {
      type: 'kubernetes',
      targetStage: 'Stage 3',
      targetName: 'KinD Kubernetes Cluster Microservice',
      badgeIcon: '☸️',
      badgeLabel: 'KinD Kubernetes Microservice',
      port: 8080,
      podName: process.env.POD_NAME || 'calculator-pod-replica',
      podIp: process.env.POD_IP || '10.244.0.5',
      nodeName: process.env.NODE_NAME || 'ci-cd-demo-cluster-control-plane',
      namespace: process.env.POD_NAMESPACE || 'ci-cd-demo'
    };
  } else if (isDocker) {
    return {
      type: 'docker',
      targetStage: 'Stage 1',
      targetName: 'Standalone Docker Container',
      badgeIcon: '🐳',
      badgeLabel: 'Standalone Docker Container',
      port: 3000,
      containerName: 'standalone-calc'
    };
  } else {
    return {
      type: 'local',
      targetStage: 'Local Dev',
      targetName: 'Local Node.js Development Server',
      badgeIcon: '💻',
      badgeLabel: 'Local Node.js Environment',
      port: PORT
    };
  }
}

// Calculate API endpoint returning calculation result + live deployment environment telemetry
app.post('/api/calculate', (req, res) => {
  const { op, a, b } = req.body;
  try {
    const numA = Number(a);
    const numB = Number(b);
    if (!MathLib[op]) {
      return res.status(400).json({ error: 'Invalid operation' });
    }

    const result = MathLib[op](numA, numB);
    const env = getDeploymentEnvironment();
    const isKubernetes = env.type === 'kubernetes';
    
    res.json({
      result,
      isKubernetes,
      env,
      podInfo: isKubernetes ? {
        podName: env.podName,
        podIp: env.podIp,
        nodeName: env.nodeName,
        namespace: env.namespace,
        timestamp: new Date().toISOString()
      } : null
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Live Deployment Environment & Cluster Telemetry endpoint
app.get('/api/cluster/info', (req, res) => {
  const env = getDeploymentEnvironment();
  const isKubernetes = env.type === 'kubernetes';
  res.json({
    isKubernetes,
    env,
    podName: isKubernetes ? env.podName : null,
    podIp: isKubernetes ? env.podIp : null,
    nodeName: isKubernetes ? env.nodeName : null,
    namespace: isKubernetes ? env.namespace : null,
    uptimeSeconds: Math.floor(process.uptime()),
    memoryUsageMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024)
  });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
