# Entreno torso-pierna

App web instalable (PWA) en HTML, CSS y JavaScript sin dependencias ni compilación. Se publica tal cual en GitHub Pages desde `main`.

- `index.html`: estilos, catálogo de ejercicios (`C`), plan (`PLAN`) y toda la lógica.
- `esquemas.js`: figuras animadas. Expone `Fig`.
- `sw.js`: funcionamiento sin conexión. Si añades un archivo que la app necesite, inclúyelo en `CORE`.
- `fotos.json`: fotos en base64, por identificador de ejercicio. Van en un archivo para poder subir la app desde el móvil, sin carpetas.

## Reglas

- No cambies la clave `tp-bn-v1` de localStorage ni la forma de las sesiones sin migrar los datos: el historial solo existe en el móvil.
- No cambies los identificadores de ejercicios ya usados. El progreso se enlaza por ellos.
- No subas copias `copia-entreno-*.json`. El repositorio es público.
- Usa rutas relativas: la app se sirve desde un subdirectorio.
- Textos en español, cortos. Diseño en blanco y negro; el modo nocturno invierte los colores.
- Antes de dar un cambio por bueno, pruébalo en 390 × 844 px: empezar sesión, marcar una serie, recargar y abrir sin conexión.
