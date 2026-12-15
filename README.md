# NexaPay · Conexión de WhatsApp (Embedded Signup v4)

![Pantalla de conexión de WhatsApp con NexaPay](docs/screenshot.png)

## Resumen rápido

Esta pantalla le permite a un cliente B2B conectar su número de WhatsApp Business a NexaPay (el asistente de WhatsApp de fluXOne) con un solo botón: **"Conectar mi WhatsApp con Meta"**. Al tocarlo se abre la ventana oficial de Meta (Embedded Signup v4), el cliente elige su cuenta y su número, y la página recibe los datos de la conexión.

**Cómo correrla**

```bash
npm install
npm run dev
```

Se abre en `http://127.0.0.1:5173`. Capturas: [móvil](docs/screenshot-mobile.png) y [conexión confirmada](docs/screenshot-conectado.png). Para compilar: `npm run build`. Para las pruebas: `npm test`.

**Dónde conecta Pablo el backend**

1. Copia `.env.example` a `.env`.
2. Pon la URL de tu endpoint en `VITE_ONBOARDING_ENDPOINT`.
3. Cuando el cliente termina el registro en Meta, la página hace un `POST` con este cuerpo JSON:

```json
{
  "code": "código temporal de Meta",
  "waba_id": "...",
  "phone_number_id": "...",
  "business_id": "...",
  "company_name": "nombre que escribió el cliente (opcional)"
}
```

El backend cambia el `code` por el token del cliente (el app secret solo vive en el servidor). Los detalles están más abajo. Si `VITE_ONBOARDING_ENDPOINT` queda vacío, la página no hace POST y muestra una confirmación de prueba.

---

## fluXOne · Conexión de WhatsApp

Página para que un cliente B2B conecte su número de WhatsApp Business a NexaPay, el asistente de fluXOne, con el **Embedded Signup v4** de Meta.

El navegador abre el registro oficial, recibe el código temporal y los identificadores de la cuenta, y los envía al backend. El secreto de la app no vive aquí.

## Cómo levantarlo

Hace falta Node.js 20 o superior.

```bash
npm install
npm run dev
npm run build
npm test
```

`npm run dev` abre `http://127.0.0.1:5173`. `npm run build` revisa TypeScript y deja la página estática en `dist/`. `npm test` corre la suite (el flujo de Meta y la vista previa).

## Archivos principales

| Ruta | Qué es |
| --- | --- |
| `src/App.tsx` | Pantalla. No conecta el SDK. |
| `src/preview/` | Animación del celular y el nombre en vivo. |
| `src/meta/useEmbeddedSignup.ts` | Arranque de Embedded Signup y callback del SDK. |
| `src/meta/facebookSdk.ts` | Carga de `sdk.js` y `FB.init`. |
| `src/meta/loginOptions.ts` | Opciones de `FB.login` (`config_id`, `code`, `sessionInfoVersion: '3'`). |
| `src/meta/parseMessage.ts` | Mensajes `WA_EMBEDDED_SIGNUP` de la ventana de Meta. |
| `src/meta/onboardingClient.ts` | `POST` al backend con `code`, `waba_id`, `phone_number_id`, `business_id` y `company_name`. |
| `public/brand/` | Logos de NexaPay y fluXOne, y el render de vidrio. |

## Dónde conectar el callback de Meta

No hay que tocar la UI. El callback real del JavaScript SDK ya está en:

- Archivo: `src/meta/useEmbeddedSignup.ts`
- Función: `launch`, dentro del hook `useEmbeddedSignup`
- Punto exacto: la función interna `open`, en el primer argumento de `sdk.login`

```ts
sdk.login((response) => {
  const code = response.authResponse?.code?.trim() ?? '';
  // ...
}, embeddedSignupLoginOptions(metaConfig.configId));
```

Ese `(response) => { ... }` es el callback de Embedded Signup v4. Ahí llega `response.authResponse.code`. No lo muevas a `src/App.tsx` ni a `src/preview/`.

Los identificadores no vienen en ese callback. Llegan por `window.message` en el mismo archivo: el efecto que llama a `parseEmbeddedSignupMessage`. Cuando hay `code` y sesión, `completeRef` arma el cuerpo y llama a `postOnboarding` en `src/meta/onboardingClient.ts`.

Para el backend de Pablo basta definir `VITE_ONBOARDING_ENDPOINT` (o `NEXT_PUBLIC_ONBOARDING_ENDPOINT`). Si queda vacío, la página no hace POST y muestra la confirmación de prueba.

## Requisitos

- Node.js 20 o superior
- La app de Meta **ApiNexaFlux** (`2126149964842399`)
- La configuración de Embedded Signup para proveedor tecnológico (`2260814227984330`)
- Un dominio HTTPS donde se publique la página

Meta solo acepta dominios con HTTPS. Hay que agregar ese dominio en la app, en **Facebook Login for Business > Settings**, dentro de **Allowed domains** y **Valid OAuth redirect URIs**. También deben quedar activos el inicio de sesión con el JavaScript SDK, Client OAuth login, Web OAuth login y Enforce HTTPS.

`http://localhost` sirve para ver la página. El popup de Meta no completa el alta hasta que el dominio público esté autorizado.

## Variables de entorno

Copia `.env.example` a `.env`. Vite las lee al arrancar y al compilar. También acepta los nombres `NEXT_PUBLIC_*`.

| Variable | Alias | Default | Uso |
| --- | --- | --- | --- |
| `VITE_META_APP_ID` | `NEXT_PUBLIC_META_APP_ID` | `2126149964842399` | App ID de Meta (ApiNexaFlux) |
| `VITE_META_CONFIG_ID` | `NEXT_PUBLIC_META_CONFIG_ID` | `2260814227984330` | Configuración de Embedded Signup |
| `VITE_ONBOARDING_ENDPOINT` | `NEXT_PUBLIC_ONBOARDING_ENDPOINT` | vacío | URL del backend. Si queda vacía, la página confirma la sesión y no hace POST |

Cuando el backend esté listo:

```bash
VITE_ONBOARDING_ENDPOINT=https://default.globalflux.cloud/api/v1/whatsapp/embedded-signup
```

No pongas el app secret en estas variables. El secreto solo existe en el servidor.

## Desarrollo

```bash
npm install
npm run dev
```

Abre `http://127.0.0.1:5173`.

```bash
npm test
npm run build
npm run preview
```

`npm run build` ejecuta el chequeo de TypeScript y genera `dist/`. `npm run preview` sirve esa carpeta en `http://127.0.0.1:4173`.

## Publicar

La salida es estática. No hace falta un servidor de Node en producción.

1. Define las variables del entorno de producción.
2. Ejecuta `npm run build`.
3. Publica el contenido de `dist/` por HTTPS.
4. Autoriza ese dominio exacto en la app de Meta.
5. No envíes `Cross-Origin-Opener-Policy: same-origin`. Esa cabecera rompe la ventana de Meta.
6. No uses `Referrer-Policy: no-referrer`. Meta necesita ver el origen de la página.
7. Si agregas una Content-Security-Policy, permite `https://connect.facebook.net`, `https://www.facebook.com` y `https://web.facebook.com` en `script-src`, `frame-src` y `connect-src`.

Sitios razonables: `https://conectar.fluxone.com.co` o `https://www.fluxone.com.co/conectar`.

Si la página vive en un subpath, cambia `base` en `vite.config.ts` antes de compilar. Por ejemplo `base: '/conectar/'`. En la raíz del dominio, el default `base: '/'` es el correcto.

Ejemplo mínimo de nginx:

```nginx
server {
    server_name conectar.fluxone.com.co;
    root /var/www/fluxone-onboarding;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

El certificado TLS va delante de este bloque.

## Qué hace el navegador

1. Carga `https://connect.facebook.net/en_US/sdk.js`.
2. Inicializa `FB.init({ appId, autoLogAppEvents: true, xfbml: true, version: 'v25.0' })`.
3. Al hacer clic en **Conectar mi WhatsApp con Meta**, llama:

```js
FB.login(callback, {
  config_id,
  response_type: 'code',
  override_default_response_type: true,
  extras: {
    setup: {},
    featureType: '',
    sessionInfoVersion: '3',
  },
});
```

4. Escucha `message` y solo acepta `https://www.facebook.com` y `https://web.facebook.com`.
5. De `WA_EMBEDDED_SIGNUP` toma:
   - `FINISH`, `FINISH_ONLY_WABA` y `FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING`: `waba_id`, `phone_number_id`, `business_id`
   - `CANCEL`: `current_step`
   - `ERROR`: `error_message` (también muestra `error_code` y `session_id` si Meta los manda)
6. Junta `response.authResponse.code` con esos identificadores.
7. Si hay endpoint, hace el POST. Si no hay endpoint, muestra la confirmación en modo de prueba y enmascara el código por completo.

El código solo se devuelve si la persona hace clic en Finalizar. Cerrar la ventana en la última pantalla puede traer los identificadores sin código. En ese caso la página lo dice y no llama al backend.

El nombre de la empresa es opcional y se escribe antes del botón.

## Payload hacia el backend

`POST` con `Content-Type: application/json` y `credentials: omit`.

```json
{
  "code": "AQB...",
  "waba_id": "123456789012345",
  "phone_number_id": "109876543210987",
  "business_id": "998877665544",
  "company_name": "Andes Logística"
}
```

| Campo | Origen | Notas |
| --- | --- | --- |
| `code` | `response.authResponse.code` | Un solo uso. Meta documenta una vida de unos 5 minutos. Intercámbialo al recibir el POST. No lo guardes en claro y no lo regreses al navegador. |
| `waba_id` | sesión de Meta | Identificador de la cuenta. En el modelo actual de Meta también designa la Messaging account. Puede ser `null` solo si el evento llegó incompleto. |
| `phone_number_id` | sesión de Meta | Número elegido. `null` si la persona terminó sin número (`FINISH_ONLY_WABA`) o si el evento no lo trae. |
| `business_id` | sesión de Meta | Portafolio comercial. Puede ser `null`. |
| `company_name` | el formulario | Texto recortado a 120 caracteres. Cadena vacía si no lo escribieron. |

Las cinco llaves van siempre. Los identificadores ausentes llegan como `null`, no se omiten.

Responde `2xx` cuando la cuenta quede guardada. Si algo falla, un JSON con `message`, `error` o `detail` en string se muestra tal cual, recortado. Ejemplo:

```json
{ "message": "No se pudo registrar el número" }
```

Habilita CORS para el origen de la página, el método `POST` y la cabecera `Content-Type`. La página espera como máximo 20 segundos.

## Las tres llamadas Graph API

Hazlas de servidor a servidor, con la versión `v25.0`, que es la misma con la que la página inicializa el SDK. Si más adelante subes el SDK, sube también estas rutas.

El token que devuelve el intercambio es el business token del cliente. Guárdalo cifrado, junto con `company_name`, `business_id`, `waba_id`, `phone_number_id` y la fecha. No lo escribas en logs.

### 1. Cambiar el code por un token

```http
GET https://graph.facebook.com/v25.0/oauth/access_token?client_id={APP_ID}&client_secret={APP_SECRET}&code={CODE}
```

No envíes `redirect_uri`. La respuesta esperada es:

```json
{
  "access_token": "{BUSINESS_TOKEN}",
  "token_type": "bearer"
}
```

La URL lleva el secreto y el code. No la imprimas completa en logs.

### 2. Suscribir la app a los webhooks del WABA

```http
POST https://graph.facebook.com/v25.0/{waba_id}/subscribed_apps
Authorization: Bearer {BUSINESS_TOKEN}
```

Respuesta esperada: `{ "success": true }`.

Con eso, los webhooks de esa cuenta llegan al callback ya verificado de la app. Conviene tener activa la suscripción a `account_update` antes de salir a producción: Meta la dispara cuando alguien termina el registro.

### 3. Registrar el número y guardar `phone_number_id`

Si `phone_number_id` viene vacío, no llames a register. Guarda la cuenta y deja el número pendiente.

Si viene con valor, registra el número para Cloud API:

```http
POST https://graph.facebook.com/v25.0/{phone_number_id}/register
Authorization: Bearer {BUSINESS_TOKEN}
Content-Type: application/json

{
  "messaging_product": "whatsapp",
  "pin": "<PIN_6_DIGITOS>"
}
```

El PIN es la verificación en dos pasos del número. Genérenlo ustedes y guárdenlo de forma segura, asociado a ese `phone_number_id`.

Respuesta esperada: `{ "success": true }`.

Si Graph responde que el número ya estaba registrado, persiste el `phone_number_id` igual. Eso puede pasar con un número que ya vivía en la app de WhatsApp Business (`FINISH_WHATSAPP_BUSINESS_APP_ONBOARDING`): en ese caso no hace falta register.

## Antes de producción

- El webhook de la app está verificado y recibe `account_update`.
- El dominio HTTPS de esta página está en Allowed domains y en Valid OAuth redirect URIs.
- El endpoint responde `2xx` y tiene CORS para ese origen.
- El cliente agrega un método de pago en el WhatsApp Manager si va a enviar mensajes por su cuenta: [ayuda de Meta](https://www.facebook.com/business/help/488291839463771).

## Modo de prueba

Sin `VITE_ONBOARDING_ENDPOINT` no hay POST. La página muestra `waba_id`, `phone_number_id` y el portafolio, marca el código como recibido y lo oculta por completo. El texto avisa que la sincronización con el servidor queda pendiente de la URL de registro.
