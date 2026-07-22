# EnergyOS - Personal Performance Operating System

EnergyOS is an offline-first personal performance operating system designed to measure discipline, habits, productivity, and personal growth through daily tasks, self-reflection questionnaires, and advanced analytics.

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ and npm

### Installation
```bash
npm install
npm run dev
```

### Docker Deployment
For containerized deployment, see [DOCKER_SETUP.md](./DOCKER_SETUP.md) for complete Docker instructions.

```bash
# Build and run with Docker
docker-compose up -d

# Access at http://localhost:8080
```

## 📚 Documentation

- [EnergyOS_Resume.md](./EnergyOS_Resume.md) - Complete project overview in Obsidian format
- [ENERGYOS_AI_CONTEXT.md](./ENERGYOS_AI_CONTEXT.md) - Comprehensive AI context document
- [DOCKER_SETUP.md](./DOCKER_SETUP.md) - Docker deployment guide

## 🛠️ Technology Stack

- **Frontend:** React 19.2.7, TypeScript 6.0.2, Vite 8.1.1
- **Styling:** Tailwind CSS 4.3.3
- **Desktop:** Tauri v2 for native desktop applications
- **Storage:** IndexedDB via Dexie.js (offline-first)
- **Charts:** Recharts 3.9.2 for data visualization

## 📦 Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run lint     # Run linter
npm run preview  # Preview production build
```

## 🐳 Docker Support

This project includes Docker configuration for web deployment:

- **Production:** Multi-stage build with nginx
- **Development:** Development container with hot reload
- **Docker Compose:** Orchestration for easy deployment

See [DOCKER_SETUP.md](./DOCKER_SETUP.md) for detailed instructions.

## 📄 License

[License information to be added]

---

*Built with React + TypeScript + Vite*
