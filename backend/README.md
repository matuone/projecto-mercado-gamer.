# Backend — Mercado Gamer

## Reglas de negocio

- **Edición:** solo estándar (rechaza deluxe/ultimate/etc. por nombre).
- **Moneda:** todo normalizado a **USD**.
- **Regiones:** Steam US + PSN AR + PSN US. Si no existe → **N/A** en esa región.
- **Alertas:** notificación **push** al celular (Expo), **una sola vez por cada precio nuevo** que cumpla `precio <= objetivo USD`.

## Variables (.env)

```env
PORT=4000
MONGODB_URI=mongodb://127.0.0.1:27017/mercado-gamer
PLATPRICES_API_KEY=        # opcional para PSN
PRICE_CHECK_INTERVAL_MS=900000
```

## Endpoints

### Steam (USD, estándar)

`GET /api/steam/price/1245620`

### Crear vigilancia

```http
POST /api/watches
{
  "title": "Elden Ring",
  "platform": "PS5",
  "condition": "usado",
  "targetPriceUsd": 30,
  "steamAppId": 1245620,
  "expoPushToken": "ExponentPushToken[...]"
}
```

Respuesta incluye `comparison.regions` con `steam`, `psn_ar`, `psn_us`.

### Registrar push token después

`PATCH /api/watches/:id/push-token`

### Forzar revisión de precios + alertas

`POST /api/watches/:id/check-prices`

### Ver estado

`GET /api/watches/:id`

## Lógica de notificación (resumen)

1. Precio actual en USD ≤ `targetPriceUsd`.
2. Si ese **mismo precio en centavos** ya fue notificado para esa fuente → **no** repite.
3. Si baja de 30 USD a 25 USD → notifica una vez por el cambio a 25.
4. Si sigue en 25 USD en la siguiente revisión → **no** notifica de nuevo.
