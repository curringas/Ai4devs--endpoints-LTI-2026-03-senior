# Testing — LTI

## Estado Actual

El proyecto tiene tests escritos para el endpoint `GET /positions/:id/candidates`. Los demás endpoints (`POST /candidates`, `GET /candidates/:id`, `POST /upload`) no tienen tests aún.

---

## Backend

### Configuración

| Fichero | Contenido |
|---------|-----------|
| `backend/jest.config.js` | `preset: 'ts-jest'`, `testEnvironment: 'node'` |
| `backend/package.json` | Script `"test": "jest"` |

**Framework:** Jest 29 + ts-jest  
**Entorno:** Node.js (no browser)  
**TypeScript:** Transpilado en tiempo real por ts-jest, sin paso de compilación previo

### Tests existentes

```
backend/src/tests/
  positionService.test.ts        ← Unit tests del servicio getPositionCandidates (8 tests)
  positionCandidates.test.ts     ← Integration tests HTTP GET /positions/:id/candidates (6 tests)
  candidateStageService.test.ts  ← Unit tests del servicio updateCandidateStage (7 tests)
  candidateStage.test.ts         ← Integration tests HTTP PUT /candidates/:id/stage (11 tests)
```

### Dónde añadir tests

```
backend/src/tests/          ← Tests de la capa de servicio y HTTP
backend/src/**/*.test.ts    ← Jest recoge automáticamente cualquier archivo *.test.ts
backend/src/**/*.spec.ts    ← También recoge *.spec.ts
```

### Patrón de mocking establecido

- **Unit tests de servicio** → mock de `../infrastructure/database` (singleton Prisma)
- **Integration tests HTTP** → mock de `@prisma/client` (previene conexión DB en todos los modelos) + mock del módulo de servicio
- `NODE_ENV=test` (establecido automáticamente por Jest) previene que `app.listen()` ocupe el puerto durante los tests

### Ejecutar tests

```sh
# Todos los tests
cd backend && npm test

# Un archivo concreto
cd backend && npx jest src/tests/candidate.test.ts

# Con nombre de test específico
cd backend && npx jest --testNamePattern "should create a candidate"

# En modo watch
cd backend && npx jest --watch
```

### Qué testear (prioridad)

1. **`application/validator.ts`** — Unidad pura, sin dependencias externas. Cubre todos los casos de validación de nombres, email, teléfono, fechas, dirección, educación, experiencia y CV.

2. **`application/services/candidateService.ts`** — Integración con Prisma (requiere base de datos de test o mock de PrismaClient). Prueba el flujo completo de creación con relaciones.

3. **`presentation/controllers/candidateController.ts`** — Test de integración HTTP con `supertest` + Express app exportada desde `index.ts`.

### Ejemplo de test de validador (unidad)

```typescript
// backend/src/tests/validator.test.ts
import { validateCandidateData } from '../application/validator';

describe('validateCandidateData', () => {
  it('should throw on invalid email', () => {
    expect(() => validateCandidateData({ firstName: 'Ana', lastName: 'García', email: 'not-an-email' }))
      .toThrow('Invalid email');
  });

  it('should pass with valid minimal data', () => {
    expect(() => validateCandidateData({
      firstName: 'Ana',
      lastName: 'García',
      email: 'ana@example.com'
    })).not.toThrow();
  });
});
```

### Test de integración HTTP (con supertest)

```typescript
// backend/src/tests/candidates.integration.test.ts
import request from 'supertest';
import { app } from '../index';  // app se exporta desde index.ts

describe('POST /candidates', () => {
  it('should return 400 on invalid email', async () => {
    const res = await request(app)
      .post('/candidates')
      .send({ firstName: 'Ana', lastName: 'García', email: 'bad' });
    expect(res.status).toBe(400);
  });
});
```

> `supertest` no está instalado en el proyecto. Instalarlo con: `cd backend && npm install --save-dev supertest @types/supertest`

---

## Frontend

### Configuración

El frontend usa Create React App, que incluye Jest + React Testing Library preconfigurado.

```sh
cd frontend && npm test    # Corre tests en modo watch interactivo
```

**Framework:** Jest + React Testing Library (`@testing-library/react`)  
**Nota:** El `package.json` del frontend referencia `jest.config.js` pero ese archivo no existe en el proyecto actualmente (usa la configuración embebida de `react-scripts`).

### Dónde añadir tests

```
frontend/src/components/__tests__/   ← Convención para tests de componentes
frontend/src/components/*.test.js    ← Alternativa junto al componente
frontend/src/services/*.test.js      ← Tests del servicio de API (mock fetch)
```

### Componentes a testear (prioridad)

1. **`AddCandidateForm.js`** — Formulario complejo; testear validaciones de UI, submit y estados de carga
2. **`candidateService.js`** — Mock de `fetch`, verificar que llama a los endpoints correctos con el payload correcto
3. **`RecruiterDashboard.js`** — Test de renderizado y navegación (React Router)

---

## Cobertura Recomendada

| Capa | Tipo de test | Herramienta |
|------|-------------|-------------|
| `validator.ts` | Unidad | Jest |
| `candidateService.ts` | Integración (con DB de test) | Jest + Prisma test DB |
| Controllers / Routes | Integración HTTP | Jest + Supertest |
| Componentes React | Componente | React Testing Library |
| Servicios frontend | Unidad (mock fetch) | Jest |
