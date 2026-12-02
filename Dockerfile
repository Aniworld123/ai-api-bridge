# ─── AI API Bridge ────────────────────────────────────────────────
# Zero-dependency image: plain Node.js, nothing to build or install.
# Build:  docker build -t ai-api-bridge .
# Run:    docker run -p 3000:3000 --env-file .env ai-api-bridge
FROM node:20-alpine

ENV NODE_ENV=production \
    HOST=0.0.0.0 \
    PORT=3000

WORKDIR /app

# Smallest possible copy: runtime + static UI only
COPY package.json server.js ./
COPY public ./public

# Run as the unprivileged "node" user
USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1:3000/health >/dev/null 2>&1 || exit 1

CMD ["node", "server.js"]