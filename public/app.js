/**
 * Web Application Logic for Web Calculator
 * Executes math operations via Express /api/calculate API or local MathLib fallback.
 */
document.addEventListener('DOMContentLoaded', () => {
  const numA = document.getElementById('numA');
  const numB = document.getElementById('numB');
  const resultVal = document.getElementById('result-value');
  const buttons = document.querySelectorAll('.btn-op');

  const metricMemory = document.getElementById('metric-memory');
  const metricUptime = document.getElementById('metric-uptime');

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
        // Try calling server API endpoint /api/calculate
        const response = await fetch('/api/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ op, a, b })
        });

        if (response.ok) {
          const data = await response.json();
          resultVal.textContent = data.result;
          resultVal.style.color = '#3fb950';
        } else {
          // Fallback to client-side window.MathLib calculation
          calculateClientSide(op, a, b);
        }
      } catch (err) {
        // Fallback for static browser preview / GitHub Pages without backend API
        calculateClientSide(op, a, b);
      }
    });
  });

  // Fetch telemetry metrics if backend API is available
  async function updateTelemetry() {
    try {
      const res = await fetch('/api/cluster/info');
      if (res.ok) {
        const info = await res.json();
        if (metricMemory && info.memoryUsageMb) metricMemory.textContent = `${info.memoryUsageMb} MB`;
        if (metricUptime && info.uptimeSeconds) metricUptime.textContent = `${info.uptimeSeconds}s Uptime`;
      }
    } catch (e) {
      // Quietly ignore if static CDN mode without server backend
    }
  }

  updateTelemetry();
  setInterval(updateTelemetry, 5000);
});

