# Use Node.js 18 LTS on Alpine (lightweight)
FROM node:18-alpine

WORKDIR /app

# Install dependencies first (better layer caching)
COPY package.json package-lock.json* ./
RUN npm install --production

# Copy all backend source files
COPY . .

# Ensure the uploads directory exists (volume will be mounted here)
RUN mkdir -p uploads/products

EXPOSE 5000
CMD ["node", "server.js"]
