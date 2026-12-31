FROM node:22-slim AS page
WORKDIR /web
COPY web/package.json ./
RUN npm install --no-audit --no-fund
COPY web/ ./
# The page's version without a server reads the sample and the starting policies from here.
COPY expense_agent/*.json /expense_agent/
RUN npm run build

FROM python:3.13-slim
WORKDIR /app
COPY pyproject.toml README.md ./
COPY expense_agent/ expense_agent/
RUN pip install --no-cache-dir .
COPY --from=page /web/dist /page
RUN useradd --create-home agent
USER agent
ENV HOST=0.0.0.0 EXPENSE_AGENT_PAGE=/page
CMD ["expense-agent"]
