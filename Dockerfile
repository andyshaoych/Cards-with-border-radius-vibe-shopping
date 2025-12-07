# Build stage
FROM node:20-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies (including devDependencies for build)
RUN npm ci

# Copy source code
COPY . .

# Build the application
RUN npm run build

# Production stage
FROM node:20-alpine

WORKDIR /app

# Install serve to run the application
RUN npm install -g serve

# Copy build output from builder
COPY --from=builder /app/build ./build

# Cloud Run injects the PORT environment variable.
# We map port 8080 for documentation, but the CMD uses the environment variable.
EXPOSE 8080

# Start the server on the port defined by Cloud Run
CMD ["sh", "-c", "serve -s build -l tcp://0.0.0.0:$PORT"]
