#!/usr/bin/env bash
# Builds the portfolio Docker image, replaces the running container on port 80, and runs healthcheck.sh.

export PATH="/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(dirname "$SCRIPT_DIR")"
IMAGE_TAG="${1:-portfolio:1.0}"
CONTAINER_NAME="portfolio-site"

# Validate image:tag input
if [[ ! "$IMAGE_TAG" =~ ^[a-z0-9._-]+:[a-zA-Z0-9._-]+$ ]]; then
  echo "Error: Invalid image tag '$IMAGE_TAG'. Expected format name:version (e.g., portfolio:1.0)." >&2
  exit 2
fi

if [[ ! -f "$PROJECT_DIR/Dockerfile" || ! -d "$PROJECT_DIR/site" ]]; then
  echo "Error: Dockerfile or site/ folder missing in '$PROJECT_DIR'." >&2
  exit 1
fi

echo "Building Docker image '$IMAGE_TAG'..."
if ! docker build -t "$IMAGE_TAG" "$PROJECT_DIR"; then
  echo "Error: Docker image build failed." >&2
  exit 1
fi

if docker ps -a --format '{{.Names}}' | grep -qx "$CONTAINER_NAME"; then
  echo "Stopping and removing old container '$CONTAINER_NAME'..."
  docker stop "$CONTAINER_NAME" >/dev/null || { echo "Error: Failed to stop old container." >&2; exit 1; }
  docker rm "$CONTAINER_NAME" >/dev/null || { echo "Error: Failed to remove old container." >&2; exit 1; }
fi

echo "Starting new container '$CONTAINER_NAME' on port 80..."
if ! docker run -d --name "$CONTAINER_NAME" --restart unless-stopped -p 80:80 "$IMAGE_TAG"; then
  echo "Error: Failed to start container '$CONTAINER_NAME'." >&2
  exit 1
fi

sleep 2

echo "Running post-deploy health check..."
if ! "$SCRIPT_DIR/healthcheck.sh"; then
  echo "Error: Deployment failed health check." >&2
  exit 1
fi

echo "Deployment succeeded."
exit 0