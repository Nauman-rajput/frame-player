#!/usr/bin/env bash
# FRAME - Local Video Player (Linux / macOS)
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

if ! command -v node >/dev/null 2>&1; then
    echo "========================================"
    echo " [ERROR] Node.js is not installed!"
    echo " FRAME requires Node.js 22 or newer."
    echo "========================================"
    echo "Run first-time setup:"
    echo "  ./setup.sh"
    echo "========================================"
    exit 1
fi

NODE_MAJOR=$(node -e "console.log(process.versions.node.split('.')[0])")
if [ "$NODE_MAJOR" -lt 22 ]; then
    echo "========================================"
    echo " [ERROR] Node.js version is too old: v$(node -v)"
    echo " FRAME requires Node.js 22 or newer."
    echo "========================================"
    echo "Run ./setup.sh or install Node.js 22+."
    exit 1
fi

CONFIG_PATH="${FRAME_CONFIG_PATH:-}"
if [ -z "$CONFIG_PATH" ]; then
    if [ -f "$SCRIPT_DIR/config.linux.json" ]; then
        CONFIG_PATH="$SCRIPT_DIR/config.linux.json"
    else
        CONFIG_PATH="$SCRIPT_DIR/config.json"
    fi
fi

if [ ! -f "$CONFIG_PATH" ] && [ -f "$SCRIPT_DIR/config.example.json" ]; then
    cp "$SCRIPT_DIR/config.example.json" "$CONFIG_PATH"
fi
export FRAME_CONFIG_PATH="$CONFIG_PATH"

node -e "
try {
  const fs = require('node:fs');
  const path = require('node:path');
  const { validateConfig, getLanAddresses } = require('./server.js');
  const config = validateConfig(JSON.parse(fs.readFileSync(process.env.FRAME_CONFIG_PATH, 'utf8')));
  fs.mkdirSync(path.resolve(config.videoFolder || './videos'), { recursive: true });
  const port = Number(process.env.PORT || config.port || 8000);
  const lan = getLanAddresses();
  console.log('========================================');
  console.log('       FRAME - Local Video Player');
  console.log('========================================');
  if (config.lanAccess) {
    console.log('LAN access: ON');
    if (lan.length) {
      console.log('LAN connection: CONNECTED');
      console.log('Phone / LAN PIN: ' + config.lanPin);
      console.log('LAN link(s):');
      lan.forEach(item => console.log('  - http://' + item.address + ':' + port + ' (' + item.name + ')'));
      console.log('Local link: http://localhost:' + port);
    } else {
      console.log('LAN connection: NOT CONNECTED (no Wi-Fi / Ethernet LAN IP found)');
      console.log('Phone / LAN PIN: ' + config.lanPin);
      console.log('Local link: http://localhost:' + port + ' (this computer only)');
    }
  } else {
    console.log('LAN access: OFF - this computer only');
    console.log('LAN connection: ' + (lan.length ? 'CONNECTED (' + lan[0].address + ' - disabled in config)' : 'NOT CONNECTED'));
    console.log('Local link: http://localhost:' + port);
  }
  console.log('========================================');
} catch (error) {
  console.error('[CONFIG ERROR] ' + error.message);
  process.exit(1);
}
"

echo ""
echo "Port is selected automatically if the configured port is unavailable."
echo "Watch history is saved in frame-history.json beside this script."
echo ""

exec node "$SCRIPT_DIR/server.js" "$@"
