FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
# The app uses tsx to run the TypeScript source directly
EXPOSE 80
CMD ["npm", "run", "start"]
