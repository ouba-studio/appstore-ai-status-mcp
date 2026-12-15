FROM node:22-alpine
WORKDIR /app
COPY package.json LICENSE README.md ./
COPY bin ./bin
COPY data ./data
LABEL io.modelcontextprotocol.server.name="io.github.ouba-studio/appstore-ai-status-mcp"
ENTRYPOINT ["node", "bin/server.mjs"]
