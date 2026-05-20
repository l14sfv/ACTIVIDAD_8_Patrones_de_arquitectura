# Cliente — Gestión de Docentes

Frontend con **Vite + React**, gestionado solo con **pnpm** (sin npm).

## Requisitos

- Node.js 18+
- [pnpm](https://pnpm.io/installation) instalado
- Servidor backend en `../server` corriendo en el puerto **3001**

## PowerShell en Windows (importante)

Si escribes `pnpm` y sale *"la ejecución de scripts está deshabilitada"*, PowerShell está bloqueando `pnpm.ps1`. **Usa siempre la variante `.cmd`:**

```powershell
cd "c:\Users\Lenovo\Videos\Nueva carpeta\client"
pnpm.cmd install
pnpm.cmd approve-builds esbuild
pnpm.cmd dev
```

O ejecuta el arranque automático **desde la carpeta `client`** (en PowerShell el `.\` es obligatorio):

```powershell
cd "c:\Users\Lenovo\Videos\Nueva carpeta\client"
.\iniciar.cmd
```

Si ya tienes `node_modules` y no tienes pnpm:

```powershell
.\dev.cmd
```

## Comandos

```powershell
# Instalar dependencias (solo pnpm, no uses npm)
pnpm.cmd install

# Si pnpm 11 pide aprobar scripts de esbuild (solo la primera vez):
pnpm.cmd approve-builds esbuild

# Desarrollo (http://localhost:3000)
pnpm.cmd dev
# o: pnpm.cmd start

# Build de producción
pnpm build

# Vista previa del build
pnpm preview
```

## API

En desarrollo, las peticiones van a `/api/*` y Vite las redirige a `http://localhost:3001` (mismas rutas que el servidor: `GET/POST /docentes`, `PUT/DELETE /docentes/:id`).

## Arranque completo

Terminal 1 — servidor:

```bash
cd ../server
node index.js
```

Terminal 2 — cliente:

```powershell
cd "c:\Users\Lenovo\Videos\Nueva carpeta\client"
pnpm.cmd install
pnpm.cmd dev
```

### Si `pnpm` no se reconoce

```powershell
winget install pnpm.pnpm
```

Cierra y abre PowerShell de nuevo.

### Alternativa: permitir scripts (opcional)

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

Después de eso también funcionará el comando `pnpm` sin `.cmd`.
