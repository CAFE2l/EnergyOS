# Docker Setup for EnergyOS

This document provides comprehensive instructions for deploying EnergyOS using Docker containers.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
- [Configuration](#configuration)
- [Deployment Options](#deployment-options)
- [Development with Docker](#development-with-docker)
- [Troubleshooting](#troubleshooting)
- [Security Considerations](#security-considerations)

---

## 🎯 Overview

EnergyOS Docker setup provides containerized deployment for the web frontend of the application. This setup:

- **Production-ready:** Multi-stage build for optimized image size
- **Nginx-powered:** Fast static file serving with gzip compression
- **Health checks:** Built-in container health monitoring
- **Development support:** Separate development container configuration
- **Environment configuration:** Flexible environment variable management

### What's Included

- **Dockerfile:** Production multi-stage build
- **Dockerfile.dev:** Development container with hot reload
- **docker-compose.yml:** Orchestration for both production and development
- **nginx.conf:** Optimized nginx configuration for single-page applications
- **.dockerignore:** Optimized build context

---

## 🏗️ Architecture

### Container Architecture

```
┌─────────────────────────────────────────┐
│         Docker Host                     │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  EnergyOS Web Container         │   │
│  │  - Nginx (port 80)              │   │
│  │  - Static React build            │   │
│  │  - Health checks                │   │
│  └─────────────────────────────────┘   │
│           │                            │
│           │ Port 8080                  │
│           ▼                            │
│  ┌─────────────────────────────────┐   │
│  │  Browser / Client               │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

### Development Architecture

```
┌─────────────────────────────────────────┐
│         Docker Host                     │
│                                         │
│  ┌─────────────────────────────────┐   │
│  │  EnergyOS Dev Container        │   │
│  │  - Node.js + Vite dev server   │   │
│  │  - Hot module replacement      │   │
│  │  - Volume mounts for live dev   │   │
│  └─────────────────────────────────┘   │
│           │                            │
│           │ Port 5173                  │
│           ▼                            │
│  ┌─────────────────────────────────┐   │
│  │  Browser / Client               │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

---

## 📦 Prerequisites

### Required Software

- **Docker:** Version 20.10 or higher
- **Docker Compose:** Version 2.0 or higher

### Verify Installation

```bash
# Check Docker version
docker --version

# Check Docker Compose version
docker-compose --version
```

### System Requirements

- **RAM:** 2GB minimum (4GB recommended)
- **Disk Space:** 5GB minimum
- **CPU:** 2 cores minimum

---

## 🚀 Quick Start

### Production Deployment

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd EnergyOS
   ```

2. **Build and run with Docker Compose:**
   ```bash
   docker-compose up -d
   ```

3. **Access the application:**
   - Open browser to `http://localhost:8080`

4. **Check container status:**
   ```bash
   docker-compose ps
   docker-compose logs energyos-web
   ```

### Manual Docker Build

1. **Build the image:**
   ```bash
   docker build -t energyos-web:latest .
   ```

2. **Run the container:**
   ```bash
   docker run -d -p 8080:80 --name energyos energyos-web:latest
   ```

3. **Access the application:**
   - Open browser to `http://localhost:8080`

---

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the project root:

```env
# Firebase Configuration (optional)
FIREBASE_API_KEY=your_api_key
FIREBASE_AUTH_DOMAIN=your_auth_domain
FIREBASE_PROJECT_ID=your_project_id
FIREBASE_STORAGE_BUCKET=your_storage_bucket
FIREBASE_MESSAGING_SENDER_ID=your_sender_id
FIREBASE_APP_ID=your_app_id

# Application Configuration
NODE_ENV=production
```

### Port Configuration

To change the default port (8080), modify `docker-compose.yml`:

```yaml
services:
  energyos-web:
    ports:
      - "YOUR_PORT:80"  # Change YOUR_PORT to desired port
```

### Nginx Configuration

Customize `nginx.conf` for advanced use cases:

- **SSL/TLS:** Add SSL certificate configuration
- **CORS:** Modify for API access
- **Caching:** Adjust cache policies
- **Rate limiting:** Add rate limiting rules

---

## 🌐 Deployment Options

### Production Deployment

#### Option 1: Docker Compose (Recommended)

```bash
# Build and start
docker-compose up -d --build

# View logs
docker-compose logs -f energyos-web

# Stop services
docker-compose down

# Update deployment
docker-compose pull
docker-compose up -d
```

#### Option 2: Docker Swarm

```bash
# Initialize swarm
docker swarm init

# Deploy stack
docker stack deploy energyos -c docker-compose.yml

# Scale services
docker service scale energyos_energyos-web=3

# Remove stack
docker stack rm energyos
```

#### Option 3: Kubernetes

Create `k8s-deployment.yaml`:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: energyos-web
spec:
  replicas: 3
  selector:
    matchLabels:
      app: energyos-web
  template:
    metadata:
      labels:
        app: energyos-web
    spec:
      containers:
      - name: energyos-web
        image: energyos-web:latest
        ports:
        - containerPort: 80
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
---
apiVersion: v1
kind: Service
metadata:
  name: energyos-web
spec:
  selector:
    app: energyos-web
  ports:
  - protocol: TCP
    port: 80
    targetPort: 80
  type: LoadBalancer
```

Deploy to Kubernetes:

```bash
kubectl apply -f k8s-deployment.yaml
```

### Cloud Deployment

#### Docker Hub

1. **Build and tag:**
   ```bash
   docker build -t your-username/energyos-web:latest .
   ```

2. **Push to Docker Hub:**
   ```bash
   docker push your-username/energyos-web:latest
   ```

3. **Pull and run:**
   ```bash
   docker pull your-username/energyos-web:latest
   docker run -d -p 8080:80 your-username/energyos-web:latest
   ```

#### Cloud Platforms

- **AWS:** Use ECS, EKS, or App Runner
- **Google Cloud:** Use Cloud Run or GKE
- **Azure:** Use Container Instances or AKS
- **DigitalOcean:** Use App Platform

---

## 💻 Development with Docker

### Development Container

Start the development environment:

```bash
# Start development container
docker-compose --profile dev up -d

# View logs
docker-compose logs -f energyos-dev

# Access container shell
docker-compose exec energyos-dev bash
```

### Live Development

The development container supports:
- **Hot Module Replacement:** Changes reflect immediately
- **Volume Mounts:** Source code synced with host
- **Dev Tools:** Full npm/node.js tooling

### Development Workflow

1. **Make code changes on host machine**
2. **Changes automatically reflected in container**
3. **Access dev server at `http://localhost:5173`**
4. **Stop when done:**
   ```bash
   docker-compose --profile dev down
   ```

---

## 🔧 Troubleshooting

### Common Issues

#### Container Won't Start

```bash
# Check logs
docker-compose logs energyos-web

# Check container status
docker-compose ps

# Rebuild without cache
docker-compose build --no-cache
docker-compose up -d
```

#### Port Already in Use

```bash
# Find process using port 8080
lsof -i :8080

# Kill process or change port in docker-compose.yml
```

#### Build Failures

```bash
# Clean build
docker system prune -a

# Rebuild
docker-compose build --no-cache
```

#### Permission Issues

```bash
# Fix file permissions
sudo chown -R $USER:$USER .

# Or run Docker with proper user permissions
```

### Health Check Failures

```bash
# Check container health
docker inspect --format='{{.State.Health.Status}}' energyos-web

# Manual health check
docker exec energyos-web wget -O- http://localhost/
```

### Performance Issues

```bash
# Check resource usage
docker stats energyos-web

# Increase resource limits in docker-compose.yml
```

---

## 🔒 Security Considerations

### Image Security

1. **Use specific base image versions:**
   ```dockerfile
   FROM node:20-alpine AS builder
   FROM nginx:1.25-alpine
   ```

2. **Scan for vulnerabilities:**
   ```bash
   docker scan energyos-web:latest
   ```

3. **Minimize attack surface:**
   - Use minimal base images (alpine)
   - Remove unnecessary tools
   - Run as non-root user if possible

### Runtime Security

1. **Don't run as root:**
   ```dockerfile
   RUN addgroup -g 1001 -S nodejs
   RUN adduser -S nodejs -u 1001
   USER nodejs
   ```

2. **Read-only filesystem:**
   ```yaml
   services:
     energyos-web:
       read_only: true
       tmpfs:
         - /tmp
   ```

3. **Resource limits:**
   ```yaml
   services:
     energyos-web:
       deploy:
         resources:
           limits:
             cpus: '0.5'
             memory: 512M
   ```

### Secrets Management

Never commit sensitive data:

- Use environment variables for secrets
- Use Docker secrets for sensitive data
- Don't include `.env` files in images
- Use `.dockerignore` to exclude sensitive files

### Network Security

```yaml
services:
  energyos-web:
    networks:
      - energyos-network
    # Don't expose unnecessary ports
    ports:
      - "127.0.0.1:8080:80"  # Only expose to localhost
```

---

## 📊 Monitoring and Logging

### Container Logs

```bash
# View logs
docker-compose logs energyos-web

# Follow logs
docker-compose logs -f energyos-web

# Logs with timestamps
docker-compose logs -t energyos-web
```

### Health Monitoring

```bash
# Check health status
docker inspect --format='{{json .State.Health}}' energyos-web

# Continuous health checks
watch -n 5 'docker inspect --format="{{.State.Health.Status}}" energyos-web'
```

### Metrics Collection

Consider adding:
- **Prometheus:** For metrics collection
- **Grafana:** For visualization
- **ELK Stack:** For log analysis

---

## 🔄 Updates and Maintenance

### Updating the Application

```bash
# Pull latest code
git pull

# Rebuild and restart
docker-compose up -d --build

# Clean up old images
docker image prune -f
```

### Backup and Recovery

```bash
# Backup container
docker commit energyos-web energyos-backup:$(date +%Y%m%d)

# Export container
docker export energyos-web > energyos-backup.tar

# Import container
docker import energyos-backup.tar energyos-restored:latest
```

### Cleanup

```bash
# Stop all services
docker-compose down

# Remove volumes
docker-compose down -v

# Remove images
docker image rm energyos-web:latest

# System cleanup
docker system prune -a
```

---

## 📚 Additional Resources

### Documentation Links

- [Docker Documentation](https://docs.docker.com)
- [Docker Compose Documentation](https://docs.docker.com/compose)
- [Nginx Configuration](https://nginx.org/en/docs/)
- [React Production Build](https://react.dev/learn/adding-react-to-your-website#productionizing-your-code)

### Related Project Documentation

- [[EnergyOS_Resume]] - Complete project overview
- [[ENERGYOS_AI_CONTEXT.md]] - AI context document
- [[README.md]] - Basic project information

---

## 🤝 Contributing

When making changes to Docker setup:

1. Test both production and development configurations
2. Update this documentation accordingly
3. Ensure security best practices are followed
4. Test on multiple platforms if possible

---

## 📝 Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-07-21 | Initial Docker setup with production and development configurations |

---

*Last Updated: 2026-07-21*
*Maintained by: EnergyOS Development Team*