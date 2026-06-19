# 1) BUILD STAGE (Construcción)
FROM node:22-alpine AS builder

WORKDIR /app

# Instalamos dependencias
COPY package*.json ./
RUN npm ci --omit=optional

# Compilamos
COPY . .
RUN npm run build

# 2) PRODUCTION STAGE (Ejecución)
FROM node:22-alpine AS runner

WORKDIR /app

# Entorno de producción
ENV NODE_ENV=production

# Instalamos SOLAMENTE dependencias de producción
COPY package*.json ./
RUN npm ci --omit=dev --omit=optional

# Copiamos lo compilado desde el builder
COPY --from=builder /app/dist ./dist

# Exponemos el puerto
EXPOSE 3001

# Ejecutamos con usuario no-root por seguridad
USER node

CMD ["node", "dist/main.js"]
