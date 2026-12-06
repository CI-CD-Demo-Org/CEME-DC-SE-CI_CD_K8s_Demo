#!/usr/bin/env bash
set -euo pipefail

# Helper for .github/workflows/cd.yml
# Keeps workflow logs concise by capturing verbose stdout/stderr and printing it only on failure.

run_quiet() {
  local log
  log=$(mktemp)
  if ! "$@" > "$log" 2>&1; then
    cat "$log"
    rm -f "$log"
    return 1
  fi
  rm -f "$log"
}

start_tunnel() {
  local port="$1"
  local log_file="$2"
  local out_var="$3"
  local url=""
  local pid=""
  printf -v "$out_var" '%s' ""
  for _ in 1 2 3; do
    rm -f "$log_file"
    nohup /tmp/cloudflared tunnel --protocol http2 --url "http://127.0.0.1:${port}" </dev/null > "$log_file" 2>&1 &
    pid=$!
    for _ in $(seq 1 15); do
      url=$(grep -o 'https://[-a-zA-Z0-9]*\.trycloudflare\.com' "$log_file" | grep -v 'api\.trycloudflare\.com' | head -n 1 || true)
      if [ -n "$url" ]; then
        printf -v "$out_var" '%s' "$url"
        return 0
      fi
      if ! kill -0 "$pid" 2>/dev/null; then
        break
      fi
      sleep 1
    done
    kill "$pid" 2>/dev/null || true
    sleep 3
  done
  return 1
}

cmd="${1:-}"
case "$cmd" in
  docker-login)
    log=$(mktemp)
    if ! echo "$GHCR_TOKEN" | docker login ghcr.io -u "$GITHUB_ACTOR" --password-stdin > "$log" 2>&1; then
      cat "$log"; rm -f "$log"; exit 1
    fi
    rm -f "$log"
    echo "✅ Logged in to ghcr.io"
    ;;

  docker-build)
    run_quiet docker build -q -t "ghcr.io/${REPO}:latest" -f ./Dockerfile .
    echo "✅ Built ghcr.io/${REPO}:latest"
    ;;

  docker-push)
    run_quiet docker push -q "ghcr.io/${REPO}:latest"
    echo "✅ Pushed ghcr.io/${REPO}:latest"
    ;;

  docker-run)
    docker rm -f standalone-calc > /dev/null 2>&1 || true
    run_quiet docker run -d -p 3000:3000 --name standalone-calc "ghcr.io/${REPO}:latest"
    sleep 3
    run_quiet curl -sf http://127.0.0.1:3000/
    echo "✅ Standalone Docker app running on http://127.0.0.1:3000/"
    ;;

  portainer-up)
    docker rm -f portainer-demo > /dev/null 2>&1 || true
    run_quiet docker pull -q portainer/portainer-ce:latest
    run_quiet docker run -d -p 9000:9000 --name portainer-demo --restart=always \
      -v /var/run/docker.sock:/var/run/docker.sock \
      portainer/portainer-ce:latest \
      --http-enabled \
      --admin-password='$2b$10$tMQQNgmy.gtpNqbpNtM6bOcjCkGunoqIeMieksE3Cscfs1izFw2O6'
    for _ in $(seq 1 15); do
      if curl -sf http://127.0.0.1:9000/ > /dev/null; then
        echo "✅ Portainer ready on http://127.0.0.1:9000/"
        exit 0
      fi
      sleep 2
    done
    echo "⚠️ Portainer health check failed. Container logs:"
    docker logs portainer-demo --tail 30 || true
    exit 1
    ;;

  k8s-deploy)
    run_quiet kind load docker-image "ghcr.io/${REPO}:latest" --name ci-cd-demo-cluster
    run_quiet kubectl apply -f k8s/namespace.yaml
    log=$(mktemp)
    if ! sed "s|image: ghcr\.io/.*|image: ghcr.io/${REPO}:latest|" k8s/deployment.yaml | kubectl apply -f - > "$log" 2>&1; then
      cat "$log"; rm -f "$log"; exit 1
    fi
    rm -f "$log"
    run_quiet kubectl apply -f k8s/service.yaml
    run_quiet kubectl rollout status deployment/calculator-deployment -n ci-cd-demo --timeout=120s
    nohup kubectl port-forward svc/calculator-service 8080:80 -n ci-cd-demo </dev/null > /tmp/pf_k8s.log 2>&1 &
    sleep 3
    echo "✅ Kubernetes microservice ready on http://127.0.0.1:8080/ (3/3 pods)"
    ;;

  k8s-dashboard)
    run_quiet kubectl apply -f https://raw.githubusercontent.com/kubernetes/dashboard/v2.7.0/aio/deploy/recommended.yaml
    kubectl rollout status deployment/kubernetes-dashboard -n kubernetes-dashboard --timeout=120s > /dev/null 2>&1 || true
    kubectl patch deployment kubernetes-dashboard -n kubernetes-dashboard --type='json' \
      -p='[{"op": "add", "path": "/spec/template/spec/containers/0/args/-", "value": "--enable-skip-login"},{"op": "add", "path": "/spec/template/spec/containers/0/args/-", "value": "--disable-settings-authorizer"}]' > /dev/null 2>&1 || true
    kubectl patch configmap kubernetes-dashboard-settings -n kubernetes-dashboard --type='merge' \
      -p='{"data":{"_global":"{\"defaultNamespace\":\"ci-cd-demo\"}"}}' > /dev/null 2>&1 || true
    kubectl create clusterrolebinding dashboard-skip-access --clusterrole=cluster-admin \
      --serviceaccount=kubernetes-dashboard:kubernetes-dashboard > /dev/null 2>&1 || true
    run_quiet kubectl rollout restart deployment/kubernetes-dashboard -n kubernetes-dashboard
    kubectl rollout status deployment/kubernetes-dashboard -n kubernetes-dashboard --timeout=120s > /dev/null 2>&1 || true
    nohup kubectl proxy --port=46723 --address=0.0.0.0 --accept-hosts='^.*$' </dev/null > /tmp/k8s_proxy.log 2>&1 &
    sleep 3
    echo "✅ Kubernetes Dashboard ready on port 46723 (default namespace: ci-cd-demo)"
    ;;

  tunnels-up)
    run_quiet curl -fL -s https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-amd64 -o /tmp/cloudflared
    chmod +x /tmp/cloudflared

    start_tunnel 3000 /tmp/t_docker.log DOCKER_URL || true
    sleep 2
    start_tunnel 9000 /tmp/t_portainer.log PORTAINER_URL || true
    sleep 2
    start_tunnel 8080 /tmp/t_k8s.log K8S_URL || true
    sleep 2
    start_tunnel 46723 /tmp/t_dash.log DASH_URL || true

    echo "DOCKER_URL=$DOCKER_URL" >> "$GITHUB_ENV"
    echo "PORTAINER_URL=$PORTAINER_URL" >> "$GITHUB_ENV"
    echo "K8S_URL=$K8S_URL" >> "$GITHUB_ENV"
    echo "DASH_URL=$DASH_URL" >> "$GITHUB_ENV"

    READY=0
    for u in "$DOCKER_URL" "$PORTAINER_URL" "$K8S_URL" "$DASH_URL"; do
      [ -n "$u" ] && READY=$(( READY + 1 ))
    done
    echo "✅ Cloudflare tunnels active (${READY}/4)"
    if [ "$READY" -lt 4 ]; then
      echo "⚠️ One or more tunnels failed to obtain a URL:"
      for f in /tmp/t_docker.log /tmp/t_portainer.log /tmp/t_k8s.log /tmp/t_dash.log; do
        if ! grep -q 'trycloudflare\.com' "$f" 2>/dev/null; then
          echo "--- $f ---"
          tail -n 10 "$f" || true
        fi
      done
    fi
    ;;

  terminal-up)
    sudo tee /usr/local/bin/stop-demo > /dev/null <<'EOF'
#!/usr/bin/env bash
touch /tmp/stop-demo
echo "🛑 Stop signal sent! Demo keep-alive will finish cleanly within ~5 seconds."
EOF
    sudo chmod +x /usr/local/bin/stop-demo

    run_quiet curl -fL -s https://github.com/tsl0922/ttyd/releases/latest/download/ttyd.x86_64 -o /tmp/ttyd
    chmod +x /tmp/ttyd
    nohup /tmp/ttyd -P 20 -p 7681 -W -c "admin:admin12345678" bash -l </dev/null > /tmp/ttyd.log 2>&1 &
    for _ in $(seq 1 10); do
      curl -s -o /dev/null http://127.0.0.1:7681/ && break
      sleep 1
    done

    sleep 2
    start_tunnel 7681 /tmp/t_term.log TERMINAL_URL || true
    echo "TERMINAL_URL=$TERMINAL_URL" >> "$GITHUB_ENV"
    if [ -n "$TERMINAL_URL" ]; then
      echo "✅ Interactive Web Terminal ready"
    else
      echo "⚠️ Failed to obtain Cloudflare Tunnel URL for Web Terminal:"
      tail -n 10 /tmp/t_term.log || true
    fi
    ;;

  summary)
    IMAGE_REF="ghcr.io/${REPO}:latest"
    cat >> "$GITHUB_STEP_SUMMARY" <<EOF
# 🚀 Permanent Deployment Artifacts

| Target | Location |
|---|---|
| **Stage 0 — GitHub Pages Web App** | [🌐 ${PAGES_URL}](${PAGES_URL}) |
| **Stage 1 — GHCR Docker Image** | \`${IMAGE_REF}\` |

> ℹ️ Temporary Cloudflare Tunnel links (Stages 1–5) are shown live in **Step 16** while the demo is running and expire automatically when the job finishes.
EOF
    echo "✅ Permanent deployment summary recorded"
    ;;

  keep-alive)
    DASH_PATH="/api/v1/namespaces/kubernetes-dashboard/services/https:kubernetes-dashboard:/proxy/#/workloads?namespace=ci-cd-demo"
    DURATION="${DEMO_DURATION:-15}"
    rm -f /tmp/stop-demo

    echo "======================================================="
    echo "🌐 LIVE DEMO ENDPOINTS (active while this step runs)"
    echo "======================================================="
    echo "Stage 0 — Web App (Permanent):  ${PAGES_URL:-}"
    echo "Stage 1 — Docker App:           ${DOCKER_URL:-}"
    echo "Stage 2 — Portainer Dashboard:  ${PORTAINER_URL:-}"
    echo "          (Login: admin / admin12345678)"
    echo "Stage 3 — K8s Microservice:     ${K8S_URL:-}"
    if [ -n "${DASH_URL:-}" ]; then
      echo "Stage 4 — K8s Dashboard:        ${DASH_URL}${DASH_PATH}"
    else
      echo "Stage 4 — K8s Dashboard:        (tunnel unavailable)"
    fi
    if [ -n "${TERMINAL_URL:-}" ]; then
      echo "Stage 5 — Live Web Terminal:    ${TERMINAL_URL}"
      echo "          (Login: admin / admin12345678)"
    fi
    echo "======================================================="

    if [ "$DURATION" -gt 0 ]; then
      END_TIME=$(( $(date +%s) + DURATION * 60 ))
      echo "⏱️ Active for up to ${DURATION} min. Type 'stop-demo' in the Live Web Terminal (or click 'Cancel workflow') to end early."
      TICK=0
      while [ "$(date +%s)" -lt "$END_TIME" ] && [ ! -f /tmp/stop-demo ]; do
        if [ "$TICK" -gt 0 ] && [ $(( TICK % 60 )) -eq 0 ]; then
          REMAINING=$(( (END_TIME - $(date +%s)) / 60 ))
          echo "[$(date +'%H:%M:%S')] 🟢 Active (~${REMAINING} min remaining; type 'stop-demo' to end early)"
        fi
        sleep 5
        TICK=$(( TICK + 1 ))
      done
      if [ -f /tmp/stop-demo ]; then
        echo "🛑 Stop signal received via 'stop-demo'. Ending demo cleanly!"
      fi
    fi
    ;;

  *)
    echo "Unknown command: $cmd" >&2
    exit 1
    ;;
esac
