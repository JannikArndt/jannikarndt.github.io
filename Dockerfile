# The site is built in CI (`node scripts/verify.mjs`, pinned Hugo) and shipped
# as a tarball of this file, captain-definition, nginx.conf and public/.
FROM nginx:1-alpine@sha256:25a0ee122bb000ec1286aa01f6dd34c8e01fb1a2c730e723398c513093cdc2c8

RUN rm -rf /usr/share/nginx/html/*
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY public /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/version.json || exit 1
CMD ["nginx", "-g", "daemon off;"]
