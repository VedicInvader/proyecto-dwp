# ILLUMINATTE – Sistema de Punto de Venta para Componentes Electrónicos

**Proyecto:** Desarrollo Web Profesional – Ingeniería en Desarrollo y Gestión de Software
**Universidad:** Universidad Tecnológica de Durango
**Grupo:** 9° "A"
**Docente:** Ing. Pedro Said Vara Chacón

**Integrantes:**

- González Espino Marco Antonio
- Rivas García Gregorio
- Rosales García Matías Manuel
- Walkup Nevárez Cristopher Fano

**Aplicación desplegada:** <https://illuminatte.freedev.app/>

---

## Descripción del proyecto

ILLUMINATTE es una aplicación web integral para la gestión de un punto de venta de componentes electrónicos. Permite administrar autenticación de usuarios, catálogo de componentes, inventario, clientes, ventas y reportes.

Está construida con una arquitectura de microservicios usando Spring Boot, MySQL, RabbitMQ y un frontend en JavaScript y CSS. Incluye autenticación con JWT, validación de datos, dockerización completa, pruebas automatizadas, pipeline CI/CD y despliegue en la nube.

## Características principales

- Autenticación y autorización con JWT.
- Registro de usuarios administradores.
- CRUD de componentes electrónicos y tipos de componentes.
- Búsqueda de componentes por valor, nombre y encapsulado.
- Gestión de inventario: existencias, stock mínimo y descuento automático al vender.
- Registro de clientes.
- Procesamiento de ventas con detalle de productos.
- Generación de reportes de ventas.
- Frontend responsivo con tema claro/oscuro.
- API Gateway como punto único de entrada.
- Integración con API externa: **[especificar cuál]**.
- Comunicación asíncrona entre microservicios mediante RabbitMQ.

## Arquitectura

El frontend se comunica únicamente con el API Gateway, que redirige cada solicitud al microservicio correspondiente. Los servicios comparten una base de datos MySQL y se comunican mediante REST y RabbitMQ.

```text
Frontend (JavaScript + CSS)
        │
        ▼
   API Gateway (Spring Boot)
        │
        ├── auth-service       (8081)
        ├── catalog-service    (8082)
        ├── inventory-service  (8083)
        ├── sales-service      (8084)
        ├── customers-service  (8085)
        └── reports-service    (8086)
        │
        ▼
   MySQL + RabbitMQ
```

## Tecnologías utilizadas

| Capa            | Tecnología                                          |
| --------------- | --------------------------------------------------- |
| Frontend        | HTML5, CSS3, JavaScript (Vanilla)                   |
| Backend         | Java 17, Spring Boot, Spring Security, Spring Data JPA |
| API Gateway     | Spring Cloud Gateway                                |
| Base de datos   | MySQL 8                                             |
| Mensajería      | RabbitMQ                                            |
| Autenticación   | JWT (JSON Web Tokens)                               |
| Contenedores    | Docker, Docker Compose                              |
| CI/CD           | GitHub Actions                                      |
| Despliegue      | Freedev (frontend y backend)                        |

## Estructura del repositorio

```text
proyecto-dwp/
├── .github/
│   └── workflows/
│       └── ci.yml
├── iluminatte/
│   ├── frontend/
│   │   ├── img/
│   │   ├── js/
│   │   ├── index.html
│   │   └── styles.css
│   └── microservices/
│       ├── api-gateway/
│       ├── auth-service/
│       ├── catalog-service/
│       ├── inventory-service/
│       ├── sales-service/
│       ├── customers-service/
│       ├── reports-service/
│       └── docker-compose.yml
├── .env.example
├── endpoints.txt
└── README.md
```

## Cómo ejecutar el proyecto

### Requisitos previos

- Docker y Docker Compose instalados.
- Git.
- (Opcional) Java 17 y Maven, si se ejecutan los servicios sin Docker.

### 1. Clonar el repositorio

```bash
git clone https://github.com/VedicInvader/proyecto-dwp.git
cd proyecto-dwp
```

### 2. Configurar variables de entorno

Copia el archivo de ejemplo y edita los valores:

```bash
cp .env.example .env
```

Variables requeridas:

| Variable      | Descripción                          |
| ------------- | ------------------------------------ |
| `JWT_SECRET`  | Clave secreta para firmar los tokens JWT |
| `DB_USERNAME` | Usuario de MySQL                     |
| `DB_PASSWORD` | Contraseña de MySQL                  |

### 3. Levantar la aplicación con Docker Compose

```bash
cd iluminatte/microservices
docker compose up --build
```

Esto levanta:

- RabbitMQ en `localhost:5672` (consola de administración en `localhost:15672`).
- API Gateway en `localhost:8080`.
- Microservicios en los puertos `8081` a `8086`.

> **Nota:** la base de datos MySQL no se levanta con el compose. Debe estar corriendo en `172.17.0.1:3306`, o bien ajusta la URL de conexión en `docker-compose.yml`.

### 4. Abrir el frontend

Abre `iluminatte/frontend/index.html` en tu navegador o sírvelo con un servidor local:

```bash
cd iluminatte/frontend
python -m http.server 3000
```

Luego visita <http://localhost:3000>.

### 5. Acceder a la aplicación desplegada

URL de producción: <https://illuminatte.freedev.app/>

## Seguridad implementada

- **Autenticación con JWT:** los endpoints protegidos requieren el header `Authorization: Bearer <token>`.
- **Contraseñas hasheadas:** se utiliza BCrypt para almacenarlas.
- **Validación de datos:** DTOs con Bean Validation en los microservicios.
- **Variables sensibles:** `JWT_SECRET`, `DB_USERNAME` y `DB_PASSWORD` se gestionan mediante variables de entorno (`.env`), nunca en el código.
- **HTTPS:** el despliegue en Freedev utiliza HTTPS.

## Endpoints principales de la API

La documentación completa de endpoints está en [`endpoints.txt`](./endpoints.txt). Los principales son:

| Método | Endpoint          | Servicio           | Función              |
| ------ | ----------------- | ------------------ | -------------------- |
| POST   | `/auth/register`  | auth-service       | Registrar usuario    |
| POST   | `/auth/login`     | auth-service       | Iniciar sesión       |
| GET    | `/componentes`    | catalog-service    | Listar componentes   |
| POST   | `/ventas`         | sales-service      | Registrar venta      |
| GET    | `/inventario`     | inventory-service  | Consultar inventario |
| GET    | `/clientes`       | customers-service  | Listar clientes      |
| GET    | `/reports/ventas` | reports-service    | Reporte de ventas    |

## Pruebas automatizadas

El proyecto incluye pruebas unitarias y de integración con JUnit 5 y Spring Boot Test (y Mockito donde aplica).

Para ejecutarlas localmente, dentro de cada microservicio:

```bash
mvn test
```

## Pipeline CI/CD

El repositorio utiliza GitHub Actions para ejecutar automáticamente las pruebas en cada push a las ramas `main` y `develop`.

Archivo de workflow: [`.github/workflows/ci.yml`](./.github/workflows/ci.yml)

## Despliegue

- **Frontend:** desplegado en [Freedev](https://illuminatte.freedev.app/).
- **Backend / API Gateway:** desplegado en **[Freedev / otro servicio]**.
- **Base de datos:** MySQL gestionada en el entorno de producción.
- **Variables de entorno:** configuradas en el panel de Freedev (no expuestas en el repositorio).

[Evidencias de despliegue (Google Drive)](https://drive.google.com/drive/folders/1Pp72GewH04suQtb8OkfD-BY_xHWPLVLd?usp=sharing)

## Manual de usuario breve

1. **Iniciar sesión:** ingresa con tu usuario y contraseña en la pantalla de login.
2. **Dashboard:** visualiza un resumen general del sistema.
3. **Productos:** administra el catálogo de componentes electrónicos.
4. **Inventario:** consulta existencias y stock mínimo; el sistema descuenta automáticamente al vender.
5. **Clientes:** registra y consulta clientes.
6. **Ventas:** registra una venta seleccionando cliente, método de pago y componentes.
7. **Reportes:** consulta el historial y resumen de ventas.
8. **Cerrar sesión:** usa el botón de logout en la barra de navegación.
