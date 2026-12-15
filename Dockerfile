FROM node:22-alpine
WORKDIR /app
COPY package.json LICENSE README.md ./
COPY bin ./bin
COPY data ./data
LABEL org.opencontainers.image.source="https://github.com/ouba-studio/appstore-ai-status-mcp"
LABEL org.opencontainers.image.description="US App Store & Google Play AI chat app status and Jan 12 18+ compliance MCP server"
LABEL org.opencontainers.image.licenses="MIT"
LABEL io.modelcontextprotocol.server.name="io.github.ouba-studio/appstore-ai-status-mcp"
ENTRYPOINT ["node", "bin/server.mjs"]
