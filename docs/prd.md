# PRD — LTI: Sistema de Seguimiento de Talento

## 1. Visión del Producto

LTI (Lead Talent Intelligence) es un **ATS (Applicant Tracking System)** full-stack diseñado para digitalizar y centralizar el proceso de reclutamiento. Permite a los equipos de Recursos Humanos gestionar candidatos, posiciones abiertas y flujos de entrevistas desde una única plataforma.

**Problema que resuelve:** Los equipos de RRHH gestionan candidatos con herramientas dispersas (hojas de cálculo, email, carpetas de archivos). LTI unifica el ciclo completo: captación → aplicación → entrevistas → decisión.

---

## 2. Usuarios y Roles

| Rol | Descripción | Acceso |
|-----|-------------|--------|
| **Reclutador** | Gestiona candidatos y posiciones | Dashboard, formulario de candidatos, carga de CVs |
| **Entrevistador (Employee)** | Participa en entrevistas | Registra resultados y puntuaciones de entrevistas |

---

## 3. Funcionalidades del Producto

### 3.1 Gestión de Candidatos (implementado)

- **Crear candidato** con datos personales, historial académico, experiencia laboral y CV adjunto (PDF/DOCX, máx. 10 MB)
- **Consultar candidato por ID** con todas sus relaciones (educación, experiencia, postulaciones, entrevistas)
- **Validaciones de entrada:** nombre (solo letras, 2–100 chars), email (formato estándar), teléfono español (6/7/9 + 8 dígitos), fechas (YYYY-MM-DD), dirección (máx. 100 chars)
- **Unicidad de email:** no se permiten duplicados en base de datos

### 3.2 Carga de Archivos (implementado)

- Upload de CVs en formato PDF o DOCX vía `POST /upload`
- Almacenamiento en disco local (`../uploads/`), nombre único por timestamp
- Limite de tamaño: 10 MB

### 3.3 Gestión de Posiciones (modelo preparado, endpoints pendientes)

- Posiciones vinculadas a empresas (`Company`) con flujo de entrevistas configurable
- Campos: título, descripción, ubicación, tipo de contrato, salario (mín/máx), beneficios, deadline de aplicación
- Estado gestionado: `Draft` → `Open` → `Closed`
- Visibilidad configurable (`isVisible`)

### 3.4 Flujo de Entrevistas (modelo preparado, endpoints pendientes)

- **InterviewFlow:** define la secuencia de pasos de entrevista para una posición
- **InterviewStep:** paso individual (ej. "Screening telefónico", "Prueba técnica") con orden y tipo
- **InterviewType:** categorización de tipos de entrevista reutilizables
- Los pasos están ordenados por `orderIndex`

### 3.5 Postulaciones (modelo preparado, endpoints pendientes)

- `Application` vincula Candidate + Position y registra en qué paso del flujo está el candidato (`currentInterviewStep`)
- Cada postulación puede tener múltiples `Interview` con resultado (`result`), puntuación (`score`) y notas

---

## 4. Interfaz de Usuario (Frontend)

| Ruta | Componente | Funcionalidad |
|------|-----------|---------------|
| `/` | `RecruiterDashboard` | Panel principal del reclutador, acceso a acciones |
| `/add-candidate` | `AddCandidateForm` | Formulario para crear un candidato con secciones de educación, experiencia y subida de CV |

**Stack:** React 18 + React Bootstrap 5 + React Router v6 + react-datepicker

---

## 5. API REST (estado actual)

| Método | Endpoint | Estado |
|--------|----------|--------|
| `POST` | `/candidates` | ✅ Implementado |
| `GET` | `/candidates/:id` | ✅ Implementado |
| `POST` | `/upload` | ✅ Implementado |
| `GET/POST` | `/positions` | 🔲 Pendiente |
| `PUT` | `/candidates/:id/stage` | ✅ Implementado |
| `GET` | `/positions/:id/candidates` | ✅ Implementado |

Especificación completa: [`backend/api-spec.yaml`](../backend/api-spec.yaml)

---

## 6. Requisitos No Funcionales

| Categoría | Requisito |
|-----------|-----------|
| **Puertos** | Backend: `3010`, Frontend: `3000` |
| **CORS** | Permitido solo desde `http://localhost:3000` |
| **Base de datos** | PostgreSQL 15+ vía Docker Compose |
| **Archivos** | Solo PDF/DOCX, máximo 10 MB |
| **Configuración** | Variables de entorno vía `.env` en raíz del proyecto |

---

## 7. Estado del Proyecto

El sistema cuenta con la base de datos completamente modelada y el ciclo de candidatos operativo end-to-end. Las entidades de Company, Position, InterviewFlow y Application están definidas en base de datos pero aún no tienen endpoints REST expuestos.

**Próximos pasos naturales:**
1. Endpoints CRUD para `Position`
2. Endpoint para listar candidatos por posición con su estado en el flujo
3. Endpoint para actualizar el paso de entrevista de una `Application`
4. Autenticación y control de acceso por rol
