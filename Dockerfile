# The site is built in CI (`node scripts/verify.mjs`, pinned Hugo) and shipped
# as a tarball of this file, captain-definition, nginx.conf and public/.
FROM nginx:1-alpine@sha256:7fc0fb4af7bf006aeb31aea88069976060f8f0a0a86b667126742cc17f4e31ae

RUN rm -rf /usr/share/nginx/html/*
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY public /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=5s --retries=3 CMD wget -q -O /dev/null http://127.0.0.1/version.json || exit 1
CMD ["nginx", "-g", "daemon off;"]
