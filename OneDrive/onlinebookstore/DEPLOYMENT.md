# Deployment Guide

This guide covers deploying the Online Bookstore application to production environments.

## 🎯 Deployment Overview

The application consists of three main components:
1. **Frontend** - React application (static files)
2. **Backend** - Node.js/Express API
3. **Database** - MongoDB

## 🏗️ Architecture Options

### Option 1: Separate Services (Recommended)
- Frontend: Netlify, Vercel, or AWS S3
- Backend: Heroku, Railway, or DigitalOcean
- Database: MongoDB Atlas

### Option 2: Single Server
- VPS/Server: DigitalOcean, Linode, or AWS EC2
- Web Server: Nginx
- Database: Self-hosted MongoDB or Atlas

### Option 3: Containerized (Docker)
- Platform: Docker Swarm, Kubernetes, or AWS ECS
- Database: MongoDB Atlas or containerized MongoDB

## 🌐 Frontend Deployment

### Netlify (Recommended for Frontend)

1. **Build the application**
   ```bash
   cd frontend
   npm run build
   ```

2. **Deploy to Netlify**
   ```bash
   # Install Netlify CLI
   npm install -g netlify-cli

   # Login to Netlify
   netlify login

   # Deploy
   netlify deploy --prod --dir=build
   ```

3. **Environment Variables**
   Set in Netlify dashboard:
   ```
   REACT_APP_API_URL=https://your-backend-domain.com/api
   ```

### Vercel

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Deploy**
   ```bash
   cd frontend
   vercel --prod
   ```

3. **Environment Variables**
   Set via Vercel dashboard or CLI:
   ```bash
   vercel env add REACT_APP_API_URL
   ```

### AWS S3 + CloudFront

1. **Build and Upload**
   ```bash
   cd frontend
   npm run build
   
   # Upload to S3 bucket
   aws s3 sync build/ s3://your-bucket-name --delete
   ```

2. **CloudFront Configuration**
   - Create CloudFront distribution
   - Set origin to S3 bucket
   - Configure for SPA (redirect all to index.html)

## 🚀 Backend Deployment

### Heroku (Easy Option)

1. **Prepare for Heroku**
   ```bash
   cd backend
   
   # Create Procfile
   echo "web: node server.js" > Procfile
   ```

2. **Deploy to Heroku**
   ```bash
   # Install Heroku CLI
   # Create Heroku app
   heroku create your-bookstore-api
   
   # Set environment variables
   heroku config:set MONGODB_URI="your-mongodb-connection-string"
   heroku config:set JWT_SECRET="your-production-jwt-secret"
   heroku config:set NODE_ENV=production
   heroku config:set FRONTEND_URL="https://your-frontend-domain.com"
   
   # Deploy
   git push heroku main
   
   # Seed database (optional)
   heroku run npm run seed
   ```

### Railway

1. **Deploy to Railway**
   ```bash
   # Install Railway CLI
   npm install -g @railway/cli
   
   # Login and deploy
   railway login
   railway deploy
   ```

2. **Configure Environment**
   Set variables in Railway dashboard:
   ```
   MONGODB_URI=your-mongodb-connection-string
   JWT_SECRET=your-production-jwt-secret
   NODE_ENV=production
   FRONTEND_URL=https://your-frontend-domain.com
   ```

### DigitalOcean App Platform

1. **Create App**
   - Connect GitHub repository
   - Select backend folder
   - Configure build and run commands

2. **Environment Variables**
   ```
   MONGODB_URI=your-mongodb-connection-string
   JWT_SECRET=your-production-jwt-secret
   NODE_ENV=production
   ```

### VPS/Server Deployment

1. **Server Setup**
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_16.x | sudo -E bash -
   sudo apt-get install -y nodejs
   
   # Install PM2
   sudo npm install -g pm2
   
   # Install Nginx
   sudo apt install nginx
   ```

2. **Application Setup**
   ```bash
   # Clone repository
   git clone <your-repo-url>
   cd onlinebookstore/backend
   
   # Install dependencies
   npm ci --only=production
   
   # Configure environment
   cp .env.example .env
   # Edit .env with production values
   ```

3. **PM2 Configuration**
   ```bash
   # Start application with PM2
   pm2 start server.js --name bookstore-api
   
   # Save PM2 configuration
   pm2 save
   pm2 startup
   ```

4. **Nginx Configuration**
   ```nginx
   server {
       listen 80;
       server_name your-api-domain.com;
       
       location / {
           proxy_pass http://localhost:5000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```

## 🗄️ Database Deployment

### MongoDB Atlas (Recommended)

1. **Create Cluster**
   - Sign up at [MongoDB Atlas](https://www.mongodb.com/atlas)
   - Create a cluster (free tier available)
   - Choose cloud provider and region

2. **Database Security**
   ```bash
   # Create database user
   # Set username and strong password
   # Grant readWrite access to database
   ```

3. **Network Access**
   ```bash
   # Add IP addresses that need access
   # For production: specific server IPs
   # For development: 0.0.0.0/0 (temporary)
   ```

4. **Get Connection String**
   ```
   mongodb+srv://username:password@cluster.xxxxx.mongodb.net/bookstore
   ```

### Self-Hosted MongoDB

1. **Install MongoDB**
   ```bash
   # Ubuntu/Debian
   sudo apt-get install -y mongodb
   
   # Start MongoDB service
   sudo systemctl start mongod
   sudo systemctl enable mongod
   ```

2. **Security Configuration**
   ```bash
   # Enable authentication
   # Edit /etc/mongod.conf
   security:
     authorization: enabled
   
   # Create admin user
   mongosh
   use admin
   db.createUser({
     user: "admin",
     pwd: "strong-password",
     roles: ["userAdminAnyDatabase"]
   })
   ```

3. **Backup Strategy**
   ```bash
   # Automated backup script
   #!/bin/bash
   DATE=$(date +%Y%m%d_%H%M%S)
   mongodump --uri="mongodb://localhost:27017/bookstore" --out="/backups/mongo_$DATE"
   ```

## 🔐 Security Configuration

### SSL/HTTPS Setup

1. **Obtain SSL Certificate**
   ```bash
   # Using Let's Encrypt (free)
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

2. **Nginx HTTPS Configuration**
   ```nginx
   server {
       listen 443 ssl http2;
       server_name your-api-domain.com;
       
       ssl_certificate /etc/letsencrypt/live/your-domain/fullchain.pem;
       ssl_certificate_key /etc/letsencrypt/live/your-domain/privkey.pem;
       
       location / {
           proxy_pass http://localhost:5000;
           # ... proxy headers
       }
   }
   ```

### Environment Security

1. **Production Environment Variables**
   ```env
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/bookstore
   JWT_SECRET=very-long-random-string-for-production
   FRONTEND_URL=https://your-frontend-domain.com
   
   # Strong rate limiting
   RATE_LIMIT_WINDOW_MS=900000
   RATE_LIMIT_MAX_REQUESTS=50
   ```

2. **Secrets Management**
   - Use environment variables, not hardcoded values
   - Consider using services like AWS Secrets Manager
   - Rotate secrets regularly

## 📊 Monitoring & Logging

### Application Monitoring

1. **Health Checks**
   ```bash
   # Set up health check endpoint monitoring
   curl https://your-api.com/api/health
   ```

2. **Error Tracking**
   - Integrate with Sentry, Bugsnag, or similar
   - Set up email alerts for critical errors

3. **Performance Monitoring**
   - Use New Relic, DataDog, or similar APM tools
   - Monitor database performance
   - Track API response times

### Log Management

1. **Structured Logging**
   ```javascript
   // Install winston
   npm install winston
   
   // Configure in server.js
   const winston = require('winston');
   const logger = winston.createLogger({
     level: 'info',
     format: winston.format.json(),
     transports: [
       new winston.transports.File({ filename: 'error.log', level: 'error' }),
       new winston.transports.File({ filename: 'combined.log' })
     ]
   });
   ```

2. **Log Aggregation**
   - Use services like Loggly, Papertrail, or ELK stack
   - Centralize logs from multiple instances

## 🔄 CI/CD Pipeline

### GitHub Actions Example

Create `.github/workflows/deploy.yml`:
```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '16'
          
      - name: Install dependencies
        run: |
          cd backend
          npm ci
          
      - name: Run tests
        run: |
          cd backend
          npm test
          
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{secrets.HEROKU_API_KEY}}
          heroku_app_name: "your-bookstore-api"
          heroku_email: "your-email@example.com"
          appdir: "backend"

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '16'
          
      - name: Install and build
        run: |
          cd frontend
          npm ci
          npm run build
          
      - name: Deploy to Netlify
        uses: nwtgck/actions-netlify@v1.2
        with:
          publish-dir: './frontend/build'
          production-branch: main
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
          NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

## 🧪 Production Testing

### Pre-Deployment Checklist

#### Backend
- [ ] All tests passing
- [ ] Environment variables configured
- [ ] Database connection verified
- [ ] CORS settings updated
- [ ] Rate limiting enabled
- [ ] Security headers configured
- [ ] Error handling tested

#### Frontend
- [ ] Build process successful
- [ ] API URL updated
- [ ] Error boundaries implemented
- [ ] Performance optimized
- [ ] SEO metadata configured

#### Database
- [ ] Production database created
- [ ] Sample data seeded (if needed)
- [ ] Indexes created
- [ ] Backup strategy in place
- [ ] Access controls configured

### Post-Deployment Testing

1. **API Testing**
   ```bash
   # Health check
   curl https://your-api.com/api/health
   
   # Test authentication
   curl -X POST https://your-api.com/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@bookstore.com","password":"admin123"}'
   
   # Test book retrieval
   curl https://your-api.com/api/books
   ```

2. **Frontend Testing**
   - Navigate through all pages
   - Test user registration and login
   - Test cart functionality
   - Test checkout process
   - Verify responsive design

3. **Integration Testing**
   - Complete user journey testing
   - Cross-browser compatibility
   - Performance testing
   - Security scanning

## 🔄 Maintenance

### Regular Tasks

1. **Database Maintenance**
   ```bash
   # Weekly database backup
   mongodump --uri="your-production-mongodb-uri"
   
   # Monitor database size and performance
   # Update indexes as needed
   ```

2. **Security Updates**
   ```bash
   # Update dependencies
   npm audit
   npm update
   
   # Check for security vulnerabilities
   npm audit fix
   ```

3. **Monitoring**
   - Review error logs weekly
   - Monitor API performance
   - Check database health
   - Verify backup integrity

### Scaling Considerations

1. **Horizontal Scaling**
   - Use load balancer (Nginx, AWS ALB)
   - Multiple backend instances
   - Session-less architecture (stateless)

2. **Database Scaling**
   - MongoDB replica sets
   - Read replicas for heavy read operations
   - Sharding for very large datasets

3. **CDN Integration**
   - Static assets via CDN
   - Image optimization
   - Global content distribution

## 🚨 Rollback Strategy

### Quick Rollback

1. **Frontend Rollback**
   ```bash
   # Netlify
   netlify rollback
   
   # Manual
   # Redeploy previous build
   ```

2. **Backend Rollback**
   ```bash
   # Heroku
   heroku rollback
   
   # Manual deployment
   git revert <commit-hash>
   git push origin main
   ```

3. **Database Rollback**
   ```bash
   # Restore from backup
   mongorestore --uri="your-mongodb-uri" /path/to/backup
   ```

## 📋 Environment Checklist

### Production Environment Variables

#### Backend (.env)
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/bookstore
JWT_SECRET=very-long-random-production-secret
JWT_EXPIRE=30d
FRONTEND_URL=https://your-frontend-domain.com
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=50
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-production-email@gmail.com
EMAIL_PASS=your-production-email-password
```

#### Frontend (.env.production)
```env
REACT_APP_API_URL=https://your-backend-domain.com/api
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_live_your_production_stripe_key
```

### Security Checklist
- [ ] HTTPS enabled on all services
- [ ] Strong JWT secret (32+ characters)
- [ ] Database authentication enabled
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Security headers configured
- [ ] Dependencies updated
- [ ] Secrets not in code
- [ ] Error messages don't expose sensitive info

## 🐳 Docker Deployment

### Docker Compose Setup

Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  frontend:
    build: 
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_API_URL=http://localhost:5000/api
    depends_on:
      - backend

  backend:
    build:
      context: ./backend  
      dockerfile: Dockerfile
    ports:
      - "5000:5000"
    environment:
      - MONGODB_URI=mongodb://mongo:27017/bookstore
      - JWT_SECRET=your-jwt-secret
      - NODE_ENV=production
    depends_on:
      - mongo

  mongo:
    image: mongo:5.0
    ports:
      - "27017:27017"
    volumes:
      - mongo_data:/data/db
    environment:
      - MONGO_INITDB_DATABASE=bookstore

volumes:
  mongo_data:
```

### Frontend Dockerfile
```dockerfile
# Build stage
FROM node:16-alpine as build
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=build /app/build /usr/share/nginx/html
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

### Backend Dockerfile
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 5000
USER node
CMD ["npm", "start"]
```

## 📈 Performance Optimization

### Backend Optimization
1. **Database Indexes**
   ```javascript
   // Run after deployment
   const { createIndexes } = require('./utils/dbHelpers');
   await createIndexes();
   ```

2. **Compression**
   - Gzip compression enabled
   - JSON response optimization

3. **Caching**
   - Redis for session storage
   - MongoDB query result caching

### Frontend Optimization
1. **Build Optimization**
   ```bash
   # Analyze bundle size
   npm run build
   npx serve -s build
   
   # Use bundle analyzer
   npx webpack-bundle-analyzer build/static/js/*.js
   ```

2. **CDN Configuration**
   - Static assets via CDN
   - Image optimization
   - Browser caching headers

## 🔍 Monitoring Setup

### Backend Monitoring
```javascript
// Add to server.js
const morgan = require('morgan');
app.use(morgan('combined'));

// Health metrics endpoint
app.get('/api/metrics', (req, res) => {
  res.json({
    uptime: process.uptime(),
    memory: process.memoryUsage(),
    timestamp: new Date().toISOString()
  });
});
```

### Database Monitoring
- MongoDB Atlas built-in monitoring
- Custom alerts for performance issues
- Backup monitoring

### Frontend Monitoring
- Google Analytics integration
- Error tracking with Sentry
- Performance monitoring with Web Vitals

## 📞 Support & Maintenance

### Deployment Support
- Document all deployment steps
- Create runbooks for common issues
- Set up monitoring and alerting
- Establish backup and recovery procedures

### Regular Maintenance
- Weekly security updates
- Monthly dependency updates
- Quarterly performance reviews
- Annual architecture reviews

This deployment guide should be updated as the application evolves and new deployment requirements emerge.
