# Sistema de Almacenamiento - Versión Web y Móvil

Este repositorio contiene la evolución del sistema de almacenamiento hacia una solución con acceso web y aplicativo móvil Android. La lógica principal del negocio se conserva en el backend, mientras que la interfaz móvil fue desarrollada para operar los módulos administrativos desde un dispositivo Android en formato APK.

## Estructura del proyecto

```text
backend/      API REST en Node.js + Express + MySQL
frontend/     Interfaz web en React + Vite
mobile-app/   Aplicación móvil en Expo + React Native
sql/          Script de creación de base de datos
assets/       Recursos gráficos del proyecto
```

## Módulos disponibles

La versión móvil implementa los siguientes módulos:

- Inicio de sesión
- Dashboard
- Clientes
- Equipos con historial
- Estados
- Órdenes de compra
- Órdenes de trabajo
- Usuarios y permisos
- Bitácora
- Notificaciones

## Tecnologías utilizadas

### Backend
- Node.js
- Express
- MySQL
- JWT
- Express Validator
- Helmet
- CORS

### Frontend web
- React
- Vite
- Axios

### Aplicación móvil
- Expo
- React Native
- Axios
- expo-secure-store
- expo-notifications
- expo-constants
- expo-device

## Requisitos previos

Antes de ejecutar el proyecto se recomienda contar con:

- Node.js y npm instalados
- MySQL o MySQL Workbench
- Android Studio con SDK configurado
- Expo Go para pruebas rápidas en celular
- Cuenta de Expo si se desea generar APK con EAS Build

## Configuración de base de datos

1. Crear la base de datos ejecutando el archivo:

```bash
sql/01_schema.sql
```

2. Verificar que el backend apunte a la base de datos correcta en su archivo `.env`.

## Ejecución del backend

Ubícate en la carpeta `backend` e instala dependencias:

```bash
npm install
```

Luego ejecuta:

```bash
npm run dev
```

Si deseas poblar datos iniciales:

```bash
npm run seed
```

## Ejecución del frontend web

Ubícate en la carpeta `frontend`:

```bash
npm install
npm run dev
```

## Ejecución de la aplicación móvil

Ubícate en la carpeta `mobile-app`:

```bash
npm install
```

Revisa el archivo `app.json` y actualiza la URL del backend en:

```json
"extra": {
  "apiUrl": "http://TU_IP:3000/api"
}
```

### Prueba rápida con QR

```bash
npx expo start --go
```

Si la red local presenta bloqueo, usa:

```bash
npx expo start --go --tunnel
```

### Prueba en Android Studio o dispositivo físico

```bash
npx expo run:android
```

## Generación del APK

El proyecto ya está preparado para generar APK usando EAS. En `mobile-app/eas.json` se encuentra el perfil de compilación para Android.

Comando sugerido:

```bash
eas build -p android --profile preview
```

## Notificaciones

La aplicación móvil maneja dos escenarios:

1. **Notificación local por consulta periódica** del endpoint `/api/notificaciones`.
2. **Notificación push** mediante Expo Push Service cuando existe `ExpoPushToken` registrado y la build es compatible.

## Recomendaciones para el repositorio

- No subir `node_modules`, `.expo`, `android`, `ios` ni archivos `.env`.
- Mantener separados los cambios de backend, frontend y móvil mediante commits descriptivos.
- Conservar el script SQL y la documentación técnica junto al código fuente.

## Estado del proyecto

El sistema se encuentra funcional para pruebas académicas y demostración de módulos móviles. Como mejora futura se recomienda incorporar pruebas automatizadas, despliegue HTTPS del backend y pipeline de integración continua para generación del APK.
