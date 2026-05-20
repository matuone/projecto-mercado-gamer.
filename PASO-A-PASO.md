# Mercado Gamer — Paso a paso (Expo en tu celular)

## Paso 1: Node.js

1. Abrí https://nodejs.org y descargá la versión **LTS**.
2. Instalá con "Next" (dejá las opciones por defecto).
3. Cerrá y volvé a abrir la terminal (Git Bash o PowerShell).
4. Verificá:

```bash
node -v
npm -v
```

Deberías ver algo como `v20.x` o `v22.x`.

---

## Paso 2: Instalar dependencias del proyecto mobile

En la terminal:

```bash
cd "/c/Users/matia/OneDrive/Desktop/proyecto mercado gamer/mobile"
npm install
```

(Esperá a que termine sin errores.)

---

## Paso 3: Instalar Expo Go en el celular

- **Android:** Play Store → buscar **Expo Go** → instalar.
- **iPhone:** App Store → **Expo Go** → instalar.

---

## Paso 4: Misma red Wi‑Fi

- PC y celular en la **misma Wi‑Fi** (no uses solo datos en el celular).

---

## Paso 5: Arrancar el servidor de desarrollo

```bash
cd "/c/Users/matia/OneDrive/Desktop/proyecto mercado gamer/mobile"
npx expo start
```

- Aparece un **código QR** en la terminal o en el navegador.
- **Android:** abrí Expo Go → "Scan QR code" → escaneá.
- **iPhone:** Cámara o Expo Go → escaneá el QR.

Si no conecta, probá túnel:

```bash
npx expo start --tunnel
```

(La primera vez puede pedir instalar `@expo/ngrok`.)

---

## Paso 6: Probar que recarga

1. Dejá la app abierta en el celular.
2. En la PC, editá `mobile/App.js` (por ejemplo el título).
3. Guardá el archivo → el celular debería **actualizar solo**.

---

## Problemas frecuentes

| Problema | Qué hacer |
|----------|-----------|
| `npm` no reconocido | Reinstalá Node y reiniciá la terminal |
| No carga el QR | `npx expo start --tunnel` |
| Firewall Windows | Permitir Node.js en redes privadas |
| Falta icono/splash | Corré `npx expo install` o copiá assets del template oficial |

---

## Siguiente paso (cuando esto funcione)

- Carpeta `backend/` con Express + MongoDB.
- Pantallas: login, crear búsqueda, listado de ofertas.
