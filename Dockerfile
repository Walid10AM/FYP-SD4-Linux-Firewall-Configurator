FROM docker.io/node:lts-alpine

WORKDIR /app

RUN apk add --no-cache iptables iproute2 bash sudo

COPY . /app/

RUN npm install

EXPOSE 3000

CMD ["node", "./bin/www"]
