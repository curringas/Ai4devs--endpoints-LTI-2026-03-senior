# Modelo de Datos — LTI

## Diagrama Entidad-Relación

```mermaid
erDiagram
    Candidate {
        Int id PK
        String firstName
        String lastName
        String email UK
        String phone
        String address
    }
    Education {
        Int id PK
        String institution
        String title
        DateTime startDate
        DateTime endDate
        Int candidateId FK
    }
    WorkExperience {
        Int id PK
        String company
        String position
        String description
        DateTime startDate
        DateTime endDate
        Int candidateId FK
    }
    Resume {
        Int id PK
        String filePath
        String fileType
        DateTime uploadDate
        Int candidateId FK
    }
    Company {
        Int id PK
        String name UK
    }
    Employee {
        Int id PK
        String name
        String email UK
        String role
        Boolean isActive
        Int companyId FK
    }
    InterviewType {
        Int id PK
        String name
        String description
    }
    InterviewFlow {
        Int id PK
        String description
    }
    InterviewStep {
        Int id PK
        String name
        Int orderIndex
        Int interviewFlowId FK
        Int interviewTypeId FK
    }
    Position {
        Int id PK
        String title
        String description
        String status
        Boolean isVisible
        String location
        String jobDescription
        String requirements
        String responsibilities
        Float salaryMin
        Float salaryMax
        String employmentType
        String benefits
        DateTime applicationDeadline
        Int companyId FK
        Int interviewFlowId FK
    }
    Application {
        Int id PK
        DateTime applicationDate
        Int currentInterviewStep FK
        String notes
        Int positionId FK
        Int candidateId FK
    }
    Interview {
        Int id PK
        DateTime interviewDate
        String result
        Int score
        String notes
        Int applicationId FK
        Int interviewStepId FK
        Int employeeId FK
    }

    Candidate ||--o{ Education : "tiene"
    Candidate ||--o{ WorkExperience : "tiene"
    Candidate ||--o{ Resume : "tiene"
    Candidate ||--o{ Application : "postula"
    Company ||--o{ Employee : "emplea"
    Company ||--o{ Position : "publica"
    InterviewFlow ||--o{ InterviewStep : "contiene"
    InterviewFlow ||--o{ Position : "define flujo de"
    InterviewType ||--o{ InterviewStep : "tipifica"
    Position ||--o{ Application : "recibe"
    Application ||--o{ Interview : "genera"
    Application }o--|| InterviewStep : "está en paso"
    InterviewStep ||--o{ Interview : "es tipo de"
    Employee ||--o{ Interview : "conduce"
```

---

## Descripción de Entidades

### Candidate
El perfil del candidato. `email` es único. Agrega educación, experiencia laboral y CVs como relaciones 1-N. Es el único aggregate con endpoints REST implementados actualmente.

### Education / WorkExperience / Resume
Datos adjuntos a un candidato. `Resume` almacena la ruta en disco del CV subido. `uploadDate` se establece en el momento del guardado.

### Company
Empresa contratante. Una empresa tiene empleados (entrevistadores) y posiciones abiertas.

### Employee
Empleado de una empresa que actúa como entrevistador. `isActive` indica si está disponible.

### InterviewType
Catálogo de tipos de entrevista (ej. "Screening", "Técnica", "Cultural Fit"). Reutilizable en múltiples flujos.

### InterviewFlow
Define una secuencia de pasos de entrevista. Una posición tiene un único `InterviewFlow` asignado.

### InterviewStep
Paso individual dentro de un flujo. `orderIndex` define la secuencia. Referencia a un `InterviewType`.

### Position
Oferta de trabajo. `status` por defecto `Draft`. `isVisible` controla si aparece en el portal público. Tiene un `InterviewFlow` que determina qué pasos de entrevista se aplicarán a los candidatos.

### Application
Vincula un `Candidate` con una `Position`. `currentInterviewStep` es FK a `InterviewStep` e indica en qué fase del proceso está el candidato.

### Interview
Registro de una entrevista concreta. Tiene `result` (texto libre), `score` (entero) y `notes`. Vincula `Application`, `InterviewStep` y `Employee`.

---

## Historial de Migraciones Prisma

Las migraciones se encuentran en `backend/prisma/migrations/`.

### `20240528082702_` — Núcleo de candidatos
Crea las tablas iniciales del sistema: `Candidate`, `Education`, `WorkExperience`, `Resume`. Establece el índice único en `Candidate.email` y las FK con restricción `ON DELETE RESTRICT`.

```sql
CREATE TABLE "Candidate" (
    "id" SERIAL NOT NULL,
    "firstName" VARCHAR(100) NOT NULL,
    "lastName" VARCHAR(100) NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone" VARCHAR(15),
    "address" VARCHAR(100),
    CONSTRAINT "Candidate_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Candidate_email_key" ON "Candidate"("email");
-- + Education, WorkExperience, Resume con FK a Candidate
```

### `20240528085016_` — Modelo de empresa y proceso de selección
Añade toda la infraestructura de empresa: `Company`, `Employee`, `InterviewType`, `InterviewFlow`, `InterviewStep`, `Position`, `Application`, `Interview`.

```sql
CREATE TABLE "Company" (...);
CREATE TABLE "Employee" (...);
CREATE TABLE "InterviewType" (...);
CREATE TABLE "InterviewFlow" (...);
CREATE TABLE "InterviewStep" (...);
CREATE TABLE "Position" (...);
CREATE TABLE "Application" (...);
CREATE TABLE "Interview" (...);
```

### `20240528110522_` — Columna `status` en Application (revertida)
Añade columna `status TEXT NOT NULL` a `Application`.

> Esta migración fue revertida por la siguiente.

### `20240528140846_` — Eliminación de `status` en Application
Elimina la columna `status` de `Application`. El estado del candidato en el proceso se representa a través de `currentInterviewStep` (FK a `InterviewStep`), no con un campo de texto independiente.

---

## Schema Prisma (estado actual)

Archivo: [`backend/prisma/schema.prisma`](../backend/prisma/schema.prisma)

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")  // definido en .env raíz
}

generator client {
  provider      = "prisma-client-js"
  binaryTargets = ["native", "debian-openssl-3.0.x"]
}
```

> `binaryTargets` incluye `debian-openssl-3.0.x` para soporte en contenedores Linux (Docker).
