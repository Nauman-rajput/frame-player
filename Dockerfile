FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY package.json server.js history-store.js config.example.json ./
COPY public ./public

RUN mkdir -p /videos

ENV NODE_ENV=production
ENV VIDEO_FOLDER=/videos
ENV TOOLS_FOLDER=
ENV PORT=8000

VOLUME ["/videos"]
EXPOSE 8000
CMD ["node", "server.js", "--no-open"]
