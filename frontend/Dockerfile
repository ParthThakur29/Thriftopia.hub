# Use a lightweight Node image
FROM node:22-alpine

WORKDIR /app

# Copy package files and install dependencies
COPY package*.json ./
RUN npm install

# Copy the rest of the frontend code
COPY . .

# Build the Next.js/React application
RUN npm run build

# Expose port 3000 (or whichever port your build serves on)
EXPOSE 3000

# Start the production server
CMD ["npm", "run", "preview", "--", "--host"]