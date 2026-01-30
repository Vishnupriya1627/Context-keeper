FROM node:18-alpine

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy all code
COPY . .

# Tell Docker we use port 5000
EXPOSE 5000

# Start the server
CMD ["node", "src/server.js"]
# ```

# 5. Press **Ctrl+S** to save

# ### 3.3 Create .dockerignore for Server

# **In the `server` folder:**
# 1. Right-click `server` folder
# 2. New File → `.dockerignore`
# 3. Paste:
# ```
# node_modules
# .git
# .env
# npm-debug.log