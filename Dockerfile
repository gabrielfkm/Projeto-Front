# Use a imagem oficial do Node.js como base
FROM node:18-alpine

# Defina o diretório de trabalho dentro do container
WORKDIR /app

# Copie o arquivo package.json e package-lock.json para o diretório de trabalho
COPY package*.json ./

# Instale as dependências
RUN npm install

# Copie todo o código do projeto para o diretório de trabalho
COPY . .

# Construa o projeto Next.js
RUN npm run build

# Defina a variável de ambiente para produção
ENV NODE_ENV=production

# Exponha a porta 3000 para o container
EXPOSE 3000

# Comando para iniciar o aplicativo Next.js
CMD ["npm", "start"]
