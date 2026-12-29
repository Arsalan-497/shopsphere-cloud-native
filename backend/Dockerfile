FROM node:22-alpine

ENV NODE_ENV=production
ENV NODE_EXTRA_CA_CERTS=/etc/ssl/certs/rds-global-bundle.pem

WORKDIR /app

RUN apk add --no-cache ca-certificates curl \
    && curl -fsSL https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem \
       -o /etc/ssl/certs/rds-global-bundle.pem \
    && apk del curl

COPY package*.json ./
RUN npm install --omit=dev

COPY src ./src

EXPOSE 5000

USER node

CMD ["node", "src/server.js"]
