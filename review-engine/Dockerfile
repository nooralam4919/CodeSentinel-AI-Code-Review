
FROM node:22-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies, including TypeScript build tools
RUN npm ci --include=dev

# Copy application source
COPY . .

# Compile TypeScript
RUN npm run build

# Review Engine port
EXPOSE 9000

# Start production server
CMD ["npm", "start"]
