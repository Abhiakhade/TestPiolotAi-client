
FROM node:22-bookworm

WORKDIR /app

# Install Playwright testing engine
COPY testing-engine/package*.json ./testing-engine/
RUN cd testing-engine && npm ci
RUN cd testing-engine && npx playwright install --with-deps chromium

# Install backend dependencies
COPY server/package*.json ./server/
RUN cd server && npm ci --omit=dev

# Copy application source
COPY testing-engine ./testing-engine
COPY server ./server

ENV NODE_ENV=production
ENV PORT=10000

EXPOSE 10000

CMD ["npm", "--prefix", "server", "start"]
