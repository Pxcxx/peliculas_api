# Use a stable Debian-based Node image
FROM node:18-bullseye-slim

# Create app directory
WORKDIR /usr/src/app

# Install only production dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy app source
COPY . .

# Expose the API port
EXPOSE 3300

# Run the API
CMD ["node", "index.js"]
