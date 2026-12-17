# ISO TRAIN

Aplicación independiente para registrar entrenamientos isométricos. Construida con React 18, TypeScript y Vite, con interfaz dark y responsive (móvil primero).

## Requisitos

- Node.js 20 o compatible
- npm

## Ejecutar localmente

```bash
npm install
npm run dev
```

## Compilar para producción

```bash
npm run build
npm run preview
```

## Funcionalidad incluida

- Dashboard con objetivo semanal y resumen de actividad.
- Catálogo de ejercicios con búsqueda, detalle y selección.
- Temporizador para iniciar, pausar, reiniciar y guardar sesiones.
- Historial y métricas básicas de progreso.
- Perfil con selector de idioma español/inglés.
- Persistencia local mediante `localStorage`.

## Estado de sincronización

La aplicación funciona actualmente en modo local. La integración con Google Sheets todavía no está implementada; los datos no se sincronizan entre dispositivos ni usuarios.

Spreadsheet previsto: `1F__K4WpE7X9G9zGTWoLtv-baqTZzcKeVgCZibf3NLH8`.

Las variables de `.env.example` son únicamente una plantilla para la futura integración. No se deben publicar credenciales privadas ni hacer pública la hoja para habilitar la sincronización.
