# 🚀 Post Backend - NestJS Microservices

## 📋 Requisitos
*Tener instalado **Docker Desktop** (o Docker Engine + Compose).*

## 🛠️ Iniciar de Cero (Desarrollo Local)

Levantar este ecosistema es directo; Docker se encarga de empaquetar tu base de datos PostgreSQL y tu código NestJS.

**1. Levantar el proyecto:**
Abre tu terminal en esta carpeta y ejecuta este único comando:
```bash
docker compose -f local-docker-compose.yml up -d --build
```
*(`up -d` deja todo corriendo en segundo plano sin bloquear tu terminal).*

**2. Verifica que todo funciona:**
* Tu código responderá en: **http://localhost:3001**
* Accede a la documentación (Swagger) visual en: **http://localhost:3001/api/docs**

---

## 🔄 Sincronización de Código vs Contraseñas

* **Modificar Código:** Cualquier edición que hagas a tus archivos TypeScript (`.ts`) se reflejará instantáneamente sin que hagas nada. (Hot-Reloading activo).
* **Modificar el `.env` (IMPORTANTE):** Docker **NO** lee los cambios en el archivo `.env` en tiempo real. Si agregas o cambias variables de entorno, es obligatorio reiniciar para que las lea:

Ejecuta esto para inyectar tus nuevas variables:
```bash
docker compose -f local-docker-compose.yml up -d
```

* **Agregar Librerías / Dependencias (Nuevas):** El archivo `Dockerfile.dev` está configurado para ejecutar `npm install` automáticamente cada vez que el contenedor arranca. Por lo tanto, normalmente solo necesitas reiniciar el contenedor:

  ```bash
  docker compose -f local-docker-compose.yml up
  ```

  Si por alguna razón la librería sigue sin detectarse, puedes forzar una limpieza total de los volúmenes de módulos mediante:

  ```bash
  docker compose -f local-docker-compose.yml down -v
  docker compose -f local-docker-compose.yml up --build
  ```

---

## 🛑 Apagar Entorno
Para detener los contenedores (esto NO borrará tu base de datos):
```bash
docker-compose -f local-docker-compose.yml stop
```

---

## ⚡ EXTRA: Solución de Problemas Comunes

### 1️⃣ Error: `no configuration file provided: not found`
Este error ocurre cuando Docker no encuentra el archivo de configuración.
*   **Causa:** Docker busca `docker-compose.yml` por defecto, pero nosotros usamos `local-docker-compose.yml`.
*   **Solución:** Usa siempre el flag `-f`: `docker compose -f local-docker-compose.yml up -d`.

### 2️⃣ Discrepancia de Nombres (En el mismo YAML)
El nombre interno en `services` debe ser **idéntico** al de la sección `volumes`.
*   **Configuración Correcta:**
    ```yaml
    services:
      database:
        volumes:
          - local_db_data:/var/lib/postgresql/data # <--- COINCIDENCIA EXIGIDA
    ...
    volumes:
      local_db_data:
        name: triviago_local_db_volume
    ```

### 3️⃣ Colisión de Nombres (Entre Proyectos Distintos) 💣
**¡IMPORTANTE!** El `name:` del volumen debe ser **único** en toda tu computadora.
*   **El Problema:** Si tienes otro proyecto de Docker que también usa el nombre `triviago_local_db_volume`, ambos intentarán escribir en el mismo espacio.
*   **Resultado:** La base de datos "explota", los datos se corrompen y los permisos fallan.
*   **Solución:** Asegúrate de que cada proyecto tenga un nombre de volumen único y descriptivo.

### 🧹 Limpieza Profunda (Paso Obligatorio)
Si cambias nombres de volúmenes, debes "limpiar" los anteriores:
1. **Bajar con limpieza:** `docker compose -f local-docker-compose.yml down -v`
2. **Borrar volumen manual:** `docker volume rm triviago_local_db_volume`
3. **Reiniciar:** `docker compose -f local-docker-compose.yml up -d`
