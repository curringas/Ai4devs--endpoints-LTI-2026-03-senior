# Estructura de Carpetas — LTI

```
Ai4devs--endpoints-LTI-2026-03-senior/
│
├── .env                        # Variables de entorno: credenciales DB, DATABASE_URL
├── docker-compose.yml          # PostgreSQL en Docker (usa vars de .env)
├── package.json                # Scripts raíz (no tiene dependencias propias)
├── VERSION                     # Versión del proyecto
├── CLAUDE.md                   # Guía para Claude Code
│
├── docs/                       # Documentación del proyecto
│   ├── prd.md                  # Product Requirements Document
│   ├── data-model.md           # Schema, diagrama ER y migraciones
│   ├── architecture.md         # Tipo de arquitectura y decisiones de diseño
│   ├── folder-structure.md     # Este archivo
│   └── testing.md              # Estrategia y localización de tests
│
├── backend/
│   ├── package.json            # Dependencias y scripts del backend
│   ├── tsconfig.json           # Configuración TypeScript (target ES6, outDir dist/)
│   ├── jest.config.js          # Configuración Jest: preset ts-jest, env node
│   ├── .eslintrc.js            # ESLint con reglas Prettier
│   ├── .prettierrc             # Formateo de código
│   ├── api-spec.yaml           # OpenAPI 3.0 spec (endpoints implementados)
│   │
│   ├── prisma/
│   │   ├── schema.prisma       # Definición del modelo de datos completo
│   │   ├── seed.ts             # Datos iniciales para desarrollo
│   │   └── migrations/         # Historial de migraciones SQL
│   │       ├── 20240528082702_ # Migración 1: Candidate, Education, WorkExperience, Resume
│   │       ├── 20240528085016_ # Migración 2: Company, Employee, InterviewFlow, Position, Application, Interview
│   │       ├── 20240528110522_ # Migración 3: Añade status a Application (revertida)
│   │       └── 20240528140846_ # Migración 4: Elimina status de Application
│   │
│   ├── src/
│   │   ├── index.ts            # Bootstrap: Express app, middlewares, rutas, listen
│   │   │
│   │   ├── routes/
│   │   │   └── candidateRoutes.ts   # POST / y GET /:id → controllers
│   │   │
│   │   ├── presentation/
│   │   │   └── controllers/
│   │   │       └── candidateController.ts  # addCandidate, getCandidateById
│   │   │
│   │   ├── application/
│   │   │   ├── services/
│   │   │   │   ├── candidateService.ts     # Caso de uso: crear y buscar candidatos
│   │   │   │   └── fileUploadService.ts    # Multer: upload PDF/DOCX a ../uploads/
│   │   │   └── validator.ts               # Validaciones de entrada (regex + longitud)
│   │   │
│   │   └── domain/
│   │       └── models/
│   │           ├── Candidate.ts       # Active Record: save(), findOne() con includes profundos
│   │           ├── Education.ts       # Active Record: save()
│   │           ├── WorkExperience.ts  # Active Record: save()
│   │           ├── Resume.ts          # Active Record: save()
│   │           ├── Application.ts     # Active Record: save(), findOne()
│   │           ├── Interview.ts       # Active Record: save(), findOne()
│   │           ├── Position.ts        # Active Record: save(), findOne()
│   │           ├── Company.ts         # Modelo de dominio
│   │           ├── Employee.ts        # Modelo de dominio
│   │           ├── InterviewFlow.ts   # Modelo de dominio
│   │           ├── InterviewStep.ts   # Modelo de dominio
│   │           ├── InterviewType.ts   # Modelo de dominio
│   │           └── Resume.ts          # Modelo de dominio
│   │
│   └── dist/                   # Compilado TypeScript (generado por tsc, no versionar)
│
├── frontend/
│   ├── package.json            # Dependencias CRA + Bootstrap + Router
│   ├── tsconfig.json           # TypeScript config del frontend
│   │
│   ├── public/                 # Assets estáticos: index.html, favicon, manifest
│   │
│   ├── src/
│   │   ├── index.tsx           # Entry point React
│   │   ├── App.js              # Router: define rutas / y /add-candidate
│   │   ├── App.tsx             # (scaffolding CRA original, no en uso activo)
│   │   ├── App.css / index.css # Estilos globales
│   │   │
│   │   ├── assets/
│   │   │   └── lti-logo.png
│   │   │
│   │   ├── components/
│   │   │   ├── RecruiterDashboard.js  # Vista principal con card de acceso a candidatos
│   │   │   ├── AddCandidateForm.js    # Formulario multi-sección de candidato
│   │   │   └── FileUploader.js        # Componente de subida de CV
│   │   │
│   │   └── services/
│   │       └── candidateService.js    # Llamadas API al backend (POST, GET candidates)
│   │
│   └── build/                  # Build de producción (generado, no versionar)
│
└── uploads/                    # Archivos CV subidos (generado en runtime, no versionar)
```

## Notas

- El directorio `uploads/` se crea automáticamente en la raíz del proyecto cuando se sube el primer archivo CV. No está incluido en el repositorio.
- `backend/dist/` es el output de `tsc` y no debe versionarse (está en `.gitignore`).
- Los directorios `node_modules/` en `backend/` y `frontend/` tampoco se versionan.
- La app real del frontend usa `App.js` (con React Router y componentes). `App.tsx` es el scaffolding original de CRA y no está montado en el router activo.
