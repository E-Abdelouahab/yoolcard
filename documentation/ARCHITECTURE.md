# YOOL Card System - Architecture Documentation

## Project Structure

```
yool-card-system/
├── 📁 backend/                    # API Node.js/Express
│   ├── 📁 src/
│   │   ├── 📁 config/            # Configuration (DB, JWT, sécurité)
│   │   ├── 📁 models/            # Models Sequelize
│   │   ├── 📁 controllers/       # Controllers des endpoints
│   │   ├── 📁 routes/            # Définition des routes
│   │   ├── 📁 middleware/        # Middleware (auth, validation, logs)
│   │   ├── 📁 services/          # Logique métier (génération QR, etc.)
│   │   ├── 📁 utils/             # Helpers, constants, validators
│   │   └── app.js               # Point d'entrée principal
│   ├── 📁 tests/                 # Tests unitaires et d'intégration
│   └── 📁 scripts/               # Scripts DB et données de test
│
├── 📁 frontend/                  # Interface React/TypeScript
│   ├── 📁 src/
│   │   ├── 📁 components/        # Composants réutilisables
│   │   ├── 📁 pages/             # Pages principales
│   │   ├── 📁 services/          # Appels API
│   │   ├── 📁 context/           # Context API (auth)
│   │   ├── 📁 hooks/             # Custom hooks
│   │   └── 📁 types/             # Types TypeScript
│
├── 📁 database/                  # Scripts SQL et migrations
│   └── init.sql                 # Script d'initialisation
│
└── 📁 documentation/             # Documentation du projet
```

## Technical Stack

- **Backend**: Node.js, Express, Sequelize ORM.
- **Frontend**: React, TypeScript, Vite, Axios, Tailwind CSS (optional/custom).
- **Database**: MySQL 8.0+.
- **Security**: JWT, Helmet, CORS, Express-validator.

## Database Schema

The database consists of the following main tables:
- `users`: Core user information.
- `user_roles`: Roles assignment (Admin, Student, etc.).
- `cards`: Access cards (QR/RFID).
- `card_events`: History of actions on cards.
- `activity_logs`: System activity logs.
- `workspaces` & `stations`: Workspace and station management (pre-prepared for Module 2).
