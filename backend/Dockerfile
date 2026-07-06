# Backend Dockerfile
FROM node:20-alpine

# Instala dependências do sistema para o Prisma
RUN apk add --no-cache openssl

# Define o diretório de trabalho
WORKDIR /app

# Copia package.json e package-lock.json
COPY package*.json ./

# Instala dependências
RUN npm install

# Copia todo o código fonte (incluindo prisma e src)
COPY . .

# Gera o cliente Prisma
RUN npx prisma generate

# Compila o TypeScript - com saída detalhada
RUN npm run build || (echo "Build failed! Check errors above." && exit 1)

# Verifica se o arquivo foi criado
RUN ls -la dist/ || echo "Dist directory not found!"

# Remove arquivos desnecessários
RUN rm -rf node_modules/.cache

# Expõe a porta
EXPOSE 7072

# Comando para iniciar a aplicação
CMD ["node", "dist/server.js"]
