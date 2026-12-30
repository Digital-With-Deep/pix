FROM node:22-slim AS page
WORKDIR /web
COPY web/package.json ./
RUN npm install --no-audit --no-fund
COPY web/ ./
RUN npm run build

FROM python:3.13-slim
WORKDIR /app
COPY pyproject.toml README.md ./
COPY refund_desk/ refund_desk/
RUN pip install --no-cache-dir .
COPY --from=page /web/dist /page
RUN useradd --create-home desk
USER desk
ENV HOST=0.0.0.0 REFUND_DESK_PAGE=/page
CMD ["refund-desk"]
