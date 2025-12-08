# Documentación de Requisitos No Funcionales de Seguridad

## Proyecto: Subscription Tracker API

---

## 📋 RNF Implementados

### 1. ✅ Sistema de Logs de Auditoría a Nivel de Aplicación

**Descripción**: Sistema completo de auditoría que registra todas las operaciones críticas de la aplicación.

**Implementación**:

- **Archivo**: `utils/audit-logger.js` y `middlewares/audit.middleware.js`
- **Características**:
  - Registro de timestamp en formato ISO 8601
  - Usuario que realiza la acción (ID y email)
  - Dirección IP del cliente
  - Método HTTP y ruta
  - Código de estado de la respuesta
  - User Agent
  - Datos sanitizados de la petición (sin contraseñas)

**Operaciones auditadas**:

- `USER_SIGNUP`: Registro de nuevos usuarios
- `USER_SIGNIN`: Inicio de sesión
- `USER_SIGNOUT`: Cierre de sesión
- `SUBSCRIPTION_CREATE`: Creación de suscripciones
- `PASSWORD_RESET_REQUEST`: Solicitud de recuperación de contraseña
- `PASSWORD_RESET`: Cambio de contraseña exitoso

**Ubicación del log**: `logs/audit.log`

---

### 2. ✅ Validación y Sanitización de Datos de Entrada

**Descripción**: Validación exhaustiva y sanitización de todos los inputs del usuario para prevenir ataques de inyección.

**Implementación**:

- **Archivo**: `middlewares/validation.middleware.js`
- **Biblioteca**: `express-validator`

**Validaciones implementadas**:

#### Autenticación (Sign Up):

- `name`: Trim, escape HTML, longitud 2-50 caracteres
- `email`: Normalización, validación de formato, trim
- `password`: Mínimo 8 caracteres, debe incluir mayúscula, minúscula, número y carácter especial

#### Autenticación (Sign In):

- `email`: Normalización y validación de formato
- `password`: Validación de presencia

#### Suscripciones:

- `name`: Trim, escape HTML, longitud 2-100 caracteres
- `price`: Validación de número positivo
- `billingCycle`: Valores permitidos: monthly, yearly, weekly
- `nextBillingDate`: Formato ISO 8601
- `description`: Escape HTML, máximo 500 caracteres

#### IDs de MongoDB:

- Validación de formato ObjectId válido

#### Recuperación de contraseña:

- `token`: Validación de longitud mínima
- `password`: Mismas reglas que en sign-up

---

### 3. ✅ Manejo de Cambio de Clave con Tokens Temporales

**Descripción**: Sistema seguro de recuperación de contraseña usando tokens que expiran en 1 hora.

**Implementación**:

- **Archivos**:
  - `controllers/auth.controller.js` (funciones `forgotPassword` y `resetPassword`)
  - `models/user.model.js` (campos `resetPasswordToken` y `resetPasswordExpires`)
  - `routes/auth.routes.js` (endpoints `/forgot-password` y `/reset-password`)

**Características de seguridad**:

- Token generado con `crypto.randomBytes(32)` (altamente seguro)
- Token hasheado con SHA-256 antes de almacenar en BD
- Expiración de 1 hora (3600000 ms)
- Respuesta genérica para no revelar si el email existe
- Email de confirmación al resetear contraseña
- Limpieza automática del token después de uso

**Flujo**:

1. Usuario solicita reset en `POST /api/v1/auth/forgot-password` con su email
2. Sistema genera token, lo hashea y guarda en BD con timestamp de expiración
3. Se envía email con enlace que contiene el token sin hashear
4. Usuario usa el enlace en `POST /api/v1/auth/reset-password` con token y nueva contraseña
5. Sistema valida token y expiración, actualiza contraseña y limpia token

---

### 4. ✅ Protección Contra OWASP Top 10

**Descripción**: Implementación de múltiples controles de seguridad para mitigar los riesgos del OWASP Top 10.

**Implementación**: `app.js`

#### A. Helmet.js - Headers de Seguridad HTTP

**Protege contra**: A05:2021 – Security Misconfiguration

Headers configurados:

- `Content-Security-Policy`: Previene XSS limitando fuentes de recursos
- `X-Content-Type-Options`: Previene MIME sniffing
- `X-Frame-Options`: Protege contra clickjacking
- `Strict-Transport-Security (HSTS)`: Fuerza HTTPS por 1 año
- `X-XSS-Protection`: Protección adicional contra XSS

#### B. Express-Mongo-Sanitize - Prevención de NoSQL Injection

**Protege contra**: A03:2021 – Injection

Características:

- Reemplaza caracteres especiales de MongoDB (`$`, `.`) con `_`
- Log de intentos de inyección detectados
- Previene queries maliciosas como `{"$gt": ""}`

#### C. CORS Configurado

**Protege contra**: A05:2021 – Security Misconfiguration, A01:2021 – Broken Access Control

Configuración:

- Origin restringido al frontend definido en variables de entorno
- Métodos HTTP permitidos explícitamente
- Headers permitidos específicos
- Credenciales habilitadas de forma controlada

#### D. Límite de Tamaño de Payload

**Protege contra**: A04:2021 – Insecure Design

- Límite de 10MB para JSON y URL-encoded
- Previene ataques de denegación de servicio por payloads masivos

---

### 5. ✅ Protección contra Denegación de Servicio (DoS)

**Descripción**: Rate limiting y detección de bots implementado con Arcjet.

**Implementación**:

- **Archivos**: `config/arcjet.js` y `middlewares/arcjet.middleware.js`
- **Biblioteca**: `@arcjet/node`

**Características**:

- **Token Bucket**: 10 tokens de capacidad, recarga de 5 tokens cada 10 segundos
- **Bot Detection**: Bloquea bots automáticos, permite search engines
- **Shield**: Protección adicional en modo LIVE
- Respuestas HTTP apropiadas: 429 para rate limit, 403 para bots

---

### 6. ✅ Autenticación JWT

**Descripción**: Sistema de autenticación stateless usando JSON Web Tokens.

**Implementación**:

- **Archivos**: `middlewares/auth.middleware.js`, `controllers/auth.controller.js`
- **Biblioteca**: `jsonwebtoken`

**Características**:

- Tokens con expiración configurable (default: 1 día)
- Secreto almacenado en variables de entorno
- Verificación en cada petición protegida
- Header Authorization con esquema Bearer

---

### 7. ✅ Hashing de Contraseñas

**Descripción**: Almacenamiento seguro de contraseñas usando bcrypt.

**Implementación**:

- **Biblioteca**: `bcryptjs`
- Salt rounds: 10
- Las contraseñas nunca se almacenan en texto plano
- Comparación segura con `bcrypt.compare()`

---

### 8. ✅ Manejo Global de Errores

**Descripción**: Middleware centralizado para manejar errores sin exponer información sensible.

**Implementación**: `middlewares/error.middleware.js`

**Características**:

- Manejo específico de errores de Mongoose (CastError, ValidationError, DuplicateKey)
- Logs en consola para debugging
- Respuestas JSON estandarizadas
- No expone stack traces en producción

---

## 🧪 Casos de Prueba de Seguridad

### Caso 1: Logs de Auditoría

**Objetivo**: Verificar que todas las operaciones críticas se registran correctamente.

**Pasos**:

1. Registrar un nuevo usuario en `POST /api/v1/auth/sign-up`
2. Iniciar sesión en `POST /api/v1/auth/sign-in`
3. Crear una suscripción en `POST /api/v1/subscriptions`
4. Verificar el archivo `logs/audit.log`

**Resultado esperado**:

- Cada operación debe tener una entrada en el log
- Debe incluir: timestamp, userId, email, IP, método, ruta, statusCode
- Las contraseñas NO deben aparecer en el log

**Comando para verificar**:

```bash
cat logs/audit.log | tail -n 10
```

---

### Caso 2: Validación de Entrada - Contraseña Débil

**Objetivo**: Verificar que se rechacen contraseñas débiles.

**Pasos**:

1. Intentar registrarse con contraseña débil:

```bash
POST /api/v1/auth/sign-up
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "123456"
}
```

**Resultado esperado**:

- Status: 400 Bad Request
- Error indicando que la contraseña debe tener al menos 8 caracteres con mayúscula, minúscula, número y carácter especial

---

### Caso 3: Sanitización - Inyección NoSQL

**Objetivo**: Verificar que se previenen ataques de inyección NoSQL.

**Pasos**:

1. Intentar login con payload malicioso:

```bash
POST /api/v1/auth/sign-in
{
  "email": {"$gt": ""},
  "password": {"$gt": ""}
}
```

**Resultado esperado**:

- Los caracteres `$` deben ser reemplazados por `_`
- Login debe fallar con error de validación o credenciales incorrectas
- Warning en consola sobre sanitización

---

### Caso 4: Recuperación de Contraseña - Token Expirado

**Objetivo**: Verificar que los tokens expiran correctamente.

**Pasos**:

1. Solicitar reset: `POST /api/v1/auth/forgot-password`
2. En la base de datos, modificar `resetPasswordExpires` a una fecha pasada
3. Intentar usar el token: `POST /api/v1/auth/reset-password`

**Resultado esperado**:

- Status: 400 Bad Request
- Error: "Invalid or expired reset token"

---

### Caso 5: Rate Limiting

**Objetivo**: Verificar que se bloqueen múltiples peticiones rápidas.

**Pasos**:

1. Realizar 15 peticiones rápidas consecutivas a cualquier endpoint

**Resultado esperado**:

- Las primeras 10 peticiones: Status 200/201
- A partir de la petición 11: Status 429 Too Many Requests
- Mensaje: "Rate limit exceeded"

**Comando de prueba**:

```bash
for i in {1..15}; do curl http://localhost:5500/api/v1/auth/sign-in; done
```

---

### Caso 6: XSS Prevention

**Objetivo**: Verificar que se escapan caracteres HTML maliciosos.

**Pasos**:

1. Intentar registrarse con script en el nombre:

```bash
POST /api/v1/auth/sign-up
{
  "name": "<script>alert('XSS')</script>",
  "email": "test@example.com",
  "password": "SecurePass123!"
}
```

**Resultado esperado**:

- Usuario creado, pero con nombre escapado
- Al consultar usuario, el nombre debe ser: `&lt;script&gt;alert(&#x27;XSS&#x27;)&lt;/script&gt;`

---

### Caso 7: CORS Protection

**Objetivo**: Verificar que solo orígenes autorizados pueden acceder.

**Pasos**:

1. Desde un navegador, hacer petición desde un dominio no autorizado
2. Verificar headers de la respuesta

**Resultado esperado**:

- Header `Access-Control-Allow-Origin` debe contener solo el origen permitido
- Peticiones desde otros orígenes deben ser bloqueadas por el navegador

---

### Caso 8: JWT Token Validation

**Objetivo**: Verificar que tokens inválidos sean rechazados.

**Pasos**:

1. Intentar acceder a ruta protegida sin token:

```bash
GET /api/v1/subscriptions/user/123
```

2. Intentar con token inválido:

```bash
GET /api/v1/subscriptions/user/123
Authorization: Bearer invalid_token
```

**Resultado esperado**:

- Status: 401 Unauthorized
- Mensaje: "Unauthorized"

---

### Caso 9: Password Reset Token Security

**Objetivo**: Verificar que el token no puede ser reutilizado.

**Pasos**:

1. Solicitar reset y obtener token
2. Usar token para resetear contraseña (exitoso)
3. Intentar usar el mismo token nuevamente

**Resultado esperado**:

- Primera vez: Status 200, contraseña reseteada
- Segunda vez: Status 400, error de token inválido

---

### Caso 10: Headers de Seguridad (Helmet)

**Objetivo**: Verificar que los headers de seguridad están presentes.

**Pasos**:

1. Realizar petición a cualquier endpoint
2. Inspeccionar headers de respuesta

**Resultado esperado**:
Headers presentes:

- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY` o `SAMEORIGIN`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
- `Content-Security-Policy`

**Comando**:

```bash
curl -I http://localhost:5500/
```

---

## 🔐 Laboratorio de Hacking Ético

### Pruebas a Realizar

#### 1. SQL/NoSQL Injection

**Herramienta**: Manual con cURL o Postman
**Objetivo**: Intentar inyectar comandos en queries
**Payloads de prueba**:

- `{"$gt": ""}`
- `{"$ne": null}`
- `'; DROP TABLE users; --`

#### 2. Cross-Site Scripting (XSS)

**Herramienta**: Manual
**Objetivo**: Intentar inyectar scripts
**Payloads**:

- `<script>alert('XSS')</script>`
- `<img src=x onerror=alert('XSS')>`
- `<svg onload=alert('XSS')>`

#### 3. Broken Authentication

**Herramienta**: Manual
**Objetivo**: Intentar bypass de autenticación
**Pruebas**:

- Tokens modificados
- Tokens expirados
- Sin token
- Token de otro usuario

#### 4. Rate Limiting / DoS

**Herramienta**: Apache Bench o wrk
**Comando**:

```bash
# Apache Bench - 100 peticiones, 10 concurrentes
ab -n 100 -c 10 http://localhost:5500/api/v1/auth/sign-in
```

#### 5. Information Disclosure

**Herramienta**: Manual
**Objetivo**: Verificar que no se expone información sensible
**Verificar**:

- Stack traces en producción
- Mensajes de error detallados
- Versiones de software en headers

#### 6. HTTPS/TLS Configuration

**Herramienta**: SSL Labs / testssl.sh (si se despliega con HTTPS)
**Verificar**:

- Certificado válido
- Protocolos seguros (TLS 1.2+)
- Cipher suites seguros
- HSTS configurado

---

## 📊 Resumen de Cumplimiento

| RNF                     | Estado          | Prioridad | Cobertura |
| ----------------------- | --------------- | --------- | --------- |
| Logs de Auditoría       | ✅ Implementado | Alta      | 100%      |
| Validación de Entrada   | ✅ Implementado | Crítica   | 100%      |
| Reset de Contraseña     | ✅ Implementado | Alta      | 100%      |
| Protección OWASP Top 10 | ✅ Implementado | Crítica   | 80%       |
| Rate Limiting / DoS     | ✅ Implementado | Alta      | 100%      |
| Autenticación JWT       | ✅ Implementado | Crítica   | 100%      |
| Hashing de Contraseñas  | ✅ Implementado | Crítica   | 100%      |
| Manejo de Errores       | ✅ Implementado | Media     | 100%      |

---

## 🚀 Mejoras Futuras Recomendadas

1. **Autenticación de Doble Factor (2FA)**

   - Implementar TOTP con Google Authenticator
   - SMS como segunda opción

2. **CAPTCHA**

   - Integrar reCAPTCHA en formularios de login y registro

3. **SSL/TLS**

   - Configurar certificado SSL para HTTPS
   - Redirección automática HTTP → HTTPS

4. **Logs Centralizados**

   - Integrar con servicio como ELK Stack o DataDog
   - Alertas en tiempo real para actividades sospechosas

5. **Análisis de Vulnerabilidades**

   - Escaneos periódicos con OWASP ZAP o Burp Suite
   - Dependencias actualizadas con Snyk o Dependabot

6. **Backup y Recuperación**
   - Backups automáticos de base de datos
   - Plan de recuperación ante desastres

---

## 📝 Configuración Requerida

### Variables de Entorno (.env.local)

```env
# Frontend URL para CORS y emails
FRONTEND_URL=http://localhost:3000

# Email configuration (actualizar con credenciales reales)
EMAIL_PASSWORD=your_email_password
```

### Notas Importantes

- Los logs se almacenan en `logs/audit.log`
- Revisar regularmente los logs de auditoría
- Mantener las dependencias actualizadas
- Usar HTTPS en producción
- Configurar variables de entorno adecuadamente

---

**Fecha de Implementación**: Diciembre 2025  
**Versión**: 1.0  
**Estado**: ✅ Producción Ready
