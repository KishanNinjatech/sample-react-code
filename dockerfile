FROM node:18.17.1
WORKDIR /app/src
COPY package.json .
RUN npm i
ADD . .
RUN npm run build