# Mein Deutsch

Curso de alemán A1–B2 por temas y por gramática, en español y alemán.

Contenido en `content/` (alemán de la interfaz en `content/de.txt`); tras editarlo, ejecuta `node build.mjs`.

El progreso se guarda en un repositorio privado aparte (`deutsch-datos`). La clave de Gemini y el token de GitHub se quedan en cada dispositivo.

Tipografía Inter (SIL OFL), iconos Lucide (ISC), código QR con qrcode-generator (MIT).

Verbos: `content/9-verbos.txt` (datos) y `verbos.js` (conjugador). Traducciones al español: `content/10-traducciones.txt` y `content/11-ejemplos.txt`; `build.mjs` avisa si falta alguna.

## Metas

`metas/` reúne las demás apps (dinero, comida, peso, gym, correr, estudios y ropa) con la misma estructura de menús. Se abren desde el icono de arriba a la izquierda.

- `metas/app.js`: pantallas y acciones. `metas/sync.js`: datos, sincronización, lectura de fotos con Gemini y clima. `metas/ui.js`: hojas, desplegables, calendario y gestos. `metas/idioma.js`: alemán de la interfaz.
- Los datos van a `metas.json` y `fotos/` en `deutsch-datos`, nunca a este repositorio. Usa el acceso y la clave que ya guardó Mein Deutsch en cada dispositivo.
- Al cambiar archivos, sube el número de `C` en `sw.js` y el de `WEBV` en `pull.js` (deben ser iguales).
- Clima: Open-Meteo. Iconos: Lucide (ISC).
