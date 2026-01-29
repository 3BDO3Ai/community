#!/bin/bash
set -e
set -x

release="$GITHUB_COMMIT"
oldrelease="$OLD_GITHUB_COMMIT"
APP_PATH="/app/delveng-frontend-MVP"
SERVICE_NAME="delveng-frontend"
PORT=3005

## Deploying application
if [[ "$release" != "$oldrelease" ]]; then

    echo "🚀 Deploying new release: $release"

    # Update symlink to new release
    sudo -u delveng ln -sfn "/app/releases/$release" "$APP_PATH"

    # Restart systemd service
    echo "🔁 Restarting $SERVICE_NAME service..."
    sudo systemctl restart "$SERVICE_NAME"

    # Reload NGINX (to reapply SSL or proxy configs if changed)
    echo "🔄 Reloading NGINX..."
    sudo nginx -s reload

    echo "✅ Deployment completed successfully!"

else
    echo "⚠️ Deployment aborted: running against the same release."
fi