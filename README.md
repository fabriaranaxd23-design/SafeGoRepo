# SafeGo - Aplicación Móvil de Seguridad para Pasajeros de Taxi

Proyecto Final - Curso Integrador I: Sistemas Software (UTP)

## 1. Arquitectura MVC + DAO
* **Backend (`/backend`):** API REST en Java 17 + Spring Boot 3 + PostgreSQL + Spring Security (JWT y BCrypt).
  * `model/`: Entidades JPA (`Usuario`, `ContactoEmergencia`, `Viaje`, `Alerta`).
  * `dao/`: Repositorios de acceso a datos con consultas parametrizadas seguras.
  * `controller/`: Controladores REST (`AuthController`, `SafeGoController`, `AdminController`).
  * `security/`: Filtro JWT, encriptación BCrypt y control de acceso por roles (`PASAJERO` y `ADMIN`).
* **Frontend (`/frontend`):** Interfaz móvil responsiva (HTML5, CSS3, JavaScript) conectada al backend vía HTTP + JWT.

## 2. Pasos de Instalación y Despliegue (Localhost fuera del IDE)

### Requisitos previos
* Java JDK 17+
* PostgreSQL 16 (pgAdmin 4)
* Node.js (para servir el frontend)

### Configuración de Base de Datos
1. Abrir **pgAdmin 4** y crear la base de datos `safego_db`.
2. Configurar las credenciales en `backend/src/main/resources/application.properties`.

### Ejecución en servidor local (fuera del IDE)
1. **Compilar y ejecutar Backend (Tomcat embebido en puerto 8080):**
   ```powershell
   cd backend
   mvn clean package -DskipTests
   java -jar target/safego.jar

Intgrantes:
- Arana Manco Fabrizzio Del Piero     U22305299
- Capa Moreno Fechner Jacob           U21225490
- Romero Angulo Alanis                U23247155
