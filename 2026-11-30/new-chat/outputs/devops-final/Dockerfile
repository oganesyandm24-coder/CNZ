FROM node:20-alpine
ENV NODE_ENV=production PORT=3000
WORKDIR /app

# Copy dependency manifests first so Docker can reuse the dependency layer.
COPY package*.json ./
RUN npm install --omit=dev --no-audit --no-fund

COPY src ./src
USER node
EXPOSE 3000
HEALTHCHECK --interval=10s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "src/server.js"]
