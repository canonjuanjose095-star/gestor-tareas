# Gestor de tareas

Aplicación web de una sola pantalla para registrar tareas y volver a consultarlas después de reiniciar el backend. FastAPI valida y expone la API, MySQL conserva los registros y React consume la API mediante el proxy de Vite.

## Requisitos

- Python 3.10 o superior
- MySQL Server 8 en ejecución
- Node.js y npm

## Configuración de MySQL

Desde MySQL Workbench o una sesión administradora, ejecuta `backend/schema.sql`. Luego crea un usuario limitado a las operaciones de esta aplicación:

```sql
CREATE USER 'gestor_app'@'127.0.0.1' IDENTIFIED BY 'CAMBIA_ESTA_CLAVE';
GRANT SELECT, INSERT ON gestor_tareas.tareas TO 'gestor_app'@'127.0.0.1';
```

Si la cuenta ya existe, usa otro nombre en ambas sentencias y en `backend/.env`. Crea ese archivo local con estas variables; reemplaza la contraseña y no la publiques:

```dotenv
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=gestor_tareas
DB_USER=gestor_app
DB_PASSWORD=CAMBIA_ESTA_CLAVE
```

El archivo `.env` está excluido de Git.

## Iniciar la API

En una terminal:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```

La API queda disponible en `http://127.0.0.1:8000`. La documentación interactiva está en `http://127.0.0.1:8000/docs`.

## Iniciar React

En una segunda terminal, desde la raíz del proyecto:

```powershell
cd frontend
npm install
npm run dev
```

Abre la dirección que muestra Vite. El proxy configurado en `vite.config.js` envía `/api` a FastAPI.

## Verificación del flujo y persistencia

1. Abre la aplicación y confirma que se muestra la lista de MySQL.
2. Agrega una tarea. La API responde con estado `201` y el ID asignado por MySQL.
3. En Workbench, consulta `SELECT id, titulo FROM tareas ORDER BY id;` y compara el ID con la respuesta.
4. Detén y vuelve a iniciar FastAPI. Recarga React: la tarea debe continuar en la lista.
5. En `/docs`, prueba `GET /api/tareas`, `POST /api/tareas` con `{"titulo":"Probar la API"}` y `POST /api/tareas` con `{"titulo":"   "}` (debe responder `422`).

## Estructura

```text
gestor_tareas/
├── backend/
│   ├── app/                # API, conexión y modelos
│   ├── schema.sql          # Base de datos y tabla
│   ├── requirements.txt
│   └── .env                # Credenciales locales, excluidas de Git
└── frontend/
    ├── src/                # Interfaz React
    └── vite.config.js      # Proxy de desarrollo hacia FastAPI
```

## Evidencias

El documento `docs/Evidencias_Gestor_de_Tareas.docx` resume la implementación y contiene las capturas de la interfaz tras reiniciar FastAPI y del resultado de la consulta SQL en MySQL.
