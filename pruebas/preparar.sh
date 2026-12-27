#!/bin/bash
# Uso: bash preparar.sh /ruta/al/repo   (primera vez instala; después solo recompila)
set -e
cd "$(dirname "$0")"; P=$PWD; R=${1:?falta la ruta del repo}
mkdir -p emu-src; rm -rf emu-src/src emu-src/public
cp -r "$R"/{src,public,server,api,index.html,package.json,package-lock.json,tsconfig.json,vite.config.ts} emu-src/
cat firebase-emulador.ts >> emu-src/src/config/firebase.ts
cp "$R/firestore.rules" fb/
printf 'VITE_FIREBASE_API_KEY=x\nVITE_FIREBASE_AUTH_DOMAIN=x.local\nVITE_FIREBASE_PROJECT_ID=demo-nutripet\nVITE_FIREBASE_APP_ID=1:1:web:1\n' > emu-src/.env
[ -d foto ] || python3 fotos.py "$R"
[ -d emu-src/node_modules ] || (cd emu-src && npm install --legacy-peer-deps --no-audit --no-fund --loglevel=error)
[ -d fb/node_modules ] || (cd fb && npm install --no-audit --no-fund --loglevel=error)
(cd emu-src && npx vite build --outDir "$P/dist-emu" --emptyOutDir 2>&1 | grep -iE "error|built")
curl -s -o /dev/null localhost:5101/ || (setsid nohup node srv.cjs > srv.log 2>&1 < /dev/null &)
curl -s -o /dev/null localhost:8085/ || (cd fb && setsid nohup npx firebase emulators:start --project demo-nutripet > emu.log 2>&1 < /dev/null &)
for i in $(seq 60); do curl -s -o /dev/null localhost:8085/ && curl -s -o /dev/null localhost:9099/ && curl -s -o /dev/null localhost:5101/ && echo listo && exit 0; sleep 1; done
echo "no arrancó: ver fb/emu.log y srv.log"; exit 1
