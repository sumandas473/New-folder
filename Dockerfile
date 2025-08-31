# Multi-stage build for production
FROM node:18-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY frontend/package*.json ./frontend/
COPY backend/package*.json ./backend/

# Install dependencies
RUN npm install
RUN cd frontend && npm install
RUN cd backend && npm install

# Copy source code
COPY . .

# Build frontend
RUN cd frontend && npm run build

# Production stage
FROM node:18-alpine AS production

# Set working directory
WORKDIR /app

# Copy backend dependencies and source
COPY --from=builder /app/backend ./backend
COPY --from=builder /app/package*.json ./

# Copy built frontend
COPY --from=builder /app/frontend/build ./backend/public

# Install only production dependencies
RUN cd backend && npm ci --only=production

# Create uploads directory
RUN mkdir -p backend/uploads

# Expose port
EXPOSE 5000

# Set environment variables
ENV NODE_ENV=production
ENV PORT=5000

# Start the application
CMD ["node", "backend/server.js"]
