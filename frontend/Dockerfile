# =========================================================
# Cliente Node.js - Sistema de Gestion de Biblioteca Universitaria
# =========================================================
FROM node:20-alpine

WORKDIR /app

# Instalamos dependencias primero (mejor aprovechamiento de la cache)
COPY package*.json ./
RUN npm install --omit=dev

# Copiamos el resto del codigo del cliente
COPY . .

# Usuario no root
RUN addgroup -S nodegrp && adduser -S nodeusr -G nodegrp
USER nodeusr:nodegrp

EXPOSE 3000

HEALTHCHECK --interval=15s --timeout=5s --start-period=15s --retries=5 \
    CMD wget -q --spider http://localhost:3000/salud || exit 1

CMD ["node", "server.js"]
