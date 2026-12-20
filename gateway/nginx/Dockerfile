FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/nginx.conf
COPY templates/default.conf.template /etc/nginx/templates/default.conf.template

ENV SERVER_UPSTREAM=host.docker.internal:3000 \
    AI_UPSTREAM=host.docker.internal:8000 \
    CLIENT_UPSTREAM=host.docker.internal:5173

EXPOSE 80

HEALTHCHECK --interval=15s --timeout=3s --retries=3 \
  CMD wget -qO- http://127.0.0.1/health || exit 1
