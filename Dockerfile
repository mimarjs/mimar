# One image runs every process of the application: the web server (the default command), queue workers
# (`node main.ts queue:work`) and the scheduler (`node main.ts schedule:work`). It installs with npm; an application made
# with another package manager copies its own lockfile and runs its own install and build commands instead.

# Build the frontend with every dependency.
FROM node:26-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

# Run with the production dependencies, as a user that may write storage/ only.
FROM node:26-slim
WORKDIR /app
ENV APP_ENV=production SERVER_HOST=0.0.0.0 SERVER_PORT=8000
COPY package.json package-lock.json ./
RUN npm ci --omit=dev
COPY . .
COPY --from=build /app/public/build public/build
COPY --from=build /app/bootstrap/ssr bootstrap/ssr
RUN node main.ts optimize && chown -R node:node storage
USER node
EXPOSE 8000
CMD ["node", "main.ts"]
