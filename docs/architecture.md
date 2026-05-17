# Arquitectura — LTI

## Tipo de Arquitectura

El backend implementa **Clean Architecture** (también conocida como Arquitectura Hexagonal o Ports & Adapters) con elementos de **Domain-Driven Design (DDD)**. Los dominios de negocio están aislados de los detalles de infraestructura (base de datos, HTTP), permitiendo cambiar cualquier adaptador sin tocar la lógica de negocio.

El frontend es una **Single Page Application (SPA)** desacoplada, que se comunica con el backend exclusivamente a través de la API REST.

---

## Diagrama de Capas (Backend)

```
┌──────────────────────────────────────────────────────┐
│                  HTTP (Express)                       │
│              src/routes/                             │  ← Adaptador de entrada
│         src/presentation/controllers/                │
├──────────────────────────────────────────────────────┤
│              Application Layer                        │
│         src/application/services/                    │  ← Casos de uso
│         src/application/validator.ts                 │
├──────────────────────────────────────────────────────┤
│                Domain Layer                           │
│           src/domain/models/                         │  ← Entidades + Active Record
├──────────────────────────────────────────────────────┤
│            Infrastructure Layer                       │
│          Prisma Client (PostgreSQL)                  │  ← Adaptador de salida
└──────────────────────────────────────────────────────┘
```

---

## Descripción de Capas

### Capa de Presentación (`presentation/controllers/`, `routes/`)
- Los **controllers** reciben peticiones HTTP, delegan al servicio y formatean la respuesta
- Las **routes** mapean verbos HTTP a controllers y son registradas en `index.ts`
- Principio: los controllers no contienen lógica de negocio ni acceden directamente a la base de datos

### Capa de Aplicación (`application/`)
- Los **services** orquestan el caso de uso completo: llaman al validador, instancian los modelos de dominio y coordinan las operaciones de persistencia en secuencia
- El **validator** (`validator.ts`) centraliza todas las reglas de validación de entrada con regex y restricciones de longitud (derivadas del schema de base de datos)
- Esta capa es independiente de HTTP y de Prisma

### Capa de Dominio (`domain/models/`)
- Las clases de dominio (`Candidate`, `Education`, `Position`, `Application`, `Interview`, etc.) modelan las entidades de negocio
- Implementan el patrón **Active Record**: cada entidad contiene sus propios métodos `save()` y `findOne()` que llaman a Prisma directamente
- Cada modelo instancia su propio `PrismaClient` — esto funciona en desarrollo, pero en producción escalaría hacia un singleton o repositorios externos

### Infraestructura
- **Prisma ORM** actúa como el adaptador de base de datos. El schema se define en `backend/prisma/schema.prisma`
- **Multer** gestiona la carga de archivos al disco (`../uploads/`)
- **Docker Compose** levanta PostgreSQL con las credenciales definidas en `.env`

---

## Flujo de una Petición (POST /candidates)

```
Cliente HTTP
    │
    ▼
Express Router (candidateRoutes.ts)
    │ req.body
    ▼
candidateService.addCandidate()          ← Application layer
    │
    ├─ validateCandidateData()            ← validator.ts
    │
    ├─ new Candidate(data).save()         ← Domain: Prisma INSERT
    │
    ├─ new Education(edu).save()  ×N      ← Domain: Prisma INSERT
    ├─ new WorkExperience(exp).save() ×N  ← Domain: Prisma INSERT
    └─ new Resume(cv).save()              ← Domain: Prisma INSERT
    │
    ▼
HTTP 201 { id, firstName, ... }
```

---

## Middleware Chain (index.ts)

```
express.json()          → parseo de body JSON
req.prisma = prisma     → inyección de PrismaClient en request (disponible para middlewares)
cors({ origin: 3000 })  → CORS permitido solo desde el frontend
/candidates router      → rutas de candidatos
/upload handler         → subida de archivos con multer
error handler global    → catch-all 500
```

> Nota: aunque `req.prisma` se inyecta, los modelos de dominio actuales instancian su propio `PrismaClient` internamente en lugar de usar el de la request.

---

## Frontend — SPA React

```
src/
  App.js               ← Router raíz: define rutas /  y /add-candidate
  components/
    RecruiterDashboard  ← Vista principal del reclutador
    AddCandidateForm    ← Formulario multi-sección (datos, educación, experiencia, CV)
    FileUploader        ← Componente de carga de archivos (usado dentro del formulario)
  services/
    candidateService.js ← Capa de acceso a API: abstrae las llamadas fetch/axios al backend
```

**Routing:** React Router v6, SPA sin SSR  
**UI:** React Bootstrap 5 (componentes), Bootstrap CSS  
**Comunicación:** `candidateService.js` centraliza todas las llamadas a `http://localhost:3010`

---

## Decisiones de Diseño Relevantes

| Decisión | Justificación |
|----------|---------------|
| Active Record en modelos de dominio | Simplicidad para MVP; cada entidad sabe persistirse sin repositorios separados |
| PrismaClient por modelo | Evita pasar dependencias entre capas en esta fase; tolerable en monolito pequeño |
| Validación en capa de aplicación | Separación entre reglas HTTP (controller) y reglas de negocio (validator) |
| `currentInterviewStep` como FK | El estado del candidato en el proceso se representa como puntero al paso, no como enum, permitiendo flujos configurables |
| Frontend en JS (no TSX) | Los componentes están en `.js`; solo el scaffolding inicial usa `.tsx` |
