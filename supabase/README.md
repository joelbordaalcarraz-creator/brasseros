# Configuración de Supabase

## Mantener actividad en Supabase

El workflow [keep-supabase-active.yml](../.github/workflows/keep-supabase-active.yml) ejecuta diariamente una consulta de solo lectura a `public.products`, usando la clave pública anon y respetando RLS. Para activarlo, en GitHub abre **Settings → Secrets and variables → Actions → New repository secret** y agrega:

- `SUPABASE_URL`: URL del proyecto Supabase.
- `SUPABASE_ANON_KEY`: clave pública `anon`/publishable del proyecto. No uses `service_role`.

El workflow corre a las 12:17 UTC y también se puede iniciar manualmente desde **Actions → Keep Supabase active → Run workflow**. GitHub Actions debe estar habilitado y el workflow debe estar en la rama predeterminada. Para probarlo localmente, define esas dos variables de entorno y ejecuta `npm run supabase:keep-active`.

Esta consulta liviana puede evitar la pausa por inactividad en proyectos cuyo plan la aplica, pero no garantiza disponibilidad ni evita límites, mantenimiento o suspensión por otras causas.

## Google OAuth

1. En Google Cloud Console, crea un cliente OAuth de tipo **Web application**.
2. Copia el **Client ID** y el **Client secret** que Google genera. En Supabase, abre **Authentication → Sign In / Providers → Google**, habilita Google y pega esos valores. Supabase muestra el callback URL de tu proyecto, normalmente `https://<project-ref>.supabase.co/auth/v1/callback`; añádelo en Google Cloud como **Authorized redirect URI**.
3. En **Supabase → Authentication → URL Configuration**, establece como **Site URL** `https://brasseros.vercel.app`. En **Redirect URLs**, añade los orígenes web exactos que uses (`https://brasseros.vercel.app` y, para desarrollo, `http://localhost:8443`) y la URI nativa exacta `com.brasseros.app://auth/callback` para confirmación de correo y recuperación de contraseña. Hazlo en el mismo proyecto cuyo Project URL está en `VITE_SUPABASE_URL`. Evita comodines amplios. La URI autorizada en Google Cloud debe seguir siendo el callback de Supabase del paso 2, no la URI nativa.
4. En **Project Settings → API**, copia el Project URL y la clave pública `anon`/`publishable` al archivo `.env` de la raíz:

   ```dotenv
   VITE_SUPABASE_URL=https://tu-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-clave-publica
   VITE_GOOGLE_WEB_CLIENT_ID=tu-client-id-web.apps.googleusercontent.com
   ```

5. Guarda `.env` y reinicia el servidor de desarrollo. Abre la app, pulsa **Continuar con Google** y acepta la cuenta.

El Client ID y el Client secret de Google se configuran en Supabase, no en el frontend. Nunca pongas el `client secret` de Google ni la clave `service_role` en `.env` o en código de navegador. `.env` está excluido de Git; comparte solo `.env.example`.

La sesión de Supabase se almacena en `sessionStorage` del navegador/WebView, no en almacenamiento persistente. Se conserva al recargar la misma pestaña y durante el inicio de sesión OAuth, pero se elimina al cerrar la pestaña o terminar la instancia de la app; minimizarla o cambiar temporalmente a Maps/WhatsApp no cierra la sesión.

## Endurecimiento de autenticación y despliegue

`supabase/config.jsonc` endurece los valores predeterminados del entorno local: contraseñas de al menos 12 caracteres con letras y números, confirmación de correo, reautenticación para cambiar la contraseña, límite de intentos de inicio/registro y sesiones con expiración por tiempo e inactividad. Estos valores **no actualizan el proyecto alojado**. En el Dashboard de Supabase configura también una longitud mínima de 12, requisitos de letras y números, confirmación de correo (configura SMTP primero), límites de solicitudes razonables y expiración de sesión. **No habilites CAPTCHA todavía:** la app aún no genera ni envía el token CAPTCHA a Supabase; primero hay que integrarlo en el frontend. Activa la verificación de correo antes de permitir que usuarios nuevos entren. Mantén las URL de redirección de Auth limitadas a los orígenes reales, por ejemplo `https://brasseros.vercel.app` y, solo para desarrollo, `http://localhost:8443`; evita comodines amplios.

El archivo [`vercel.json`](../vercel.json) define CSP y cabeceras HTTP defensivas para la aplicación desplegada. Si agregas otro proveedor externo, revisa y amplía solo las directivas CSP necesarias. Los valores `VITE_` son públicos; nunca pongas secretos de servidor en ellos.

## Google Maps y ubicación GPS

La app usa el GPS del navegador para obtener coordenadas solo después de que el cliente o repartidor pulsa el botón y autoriza el permiso. Google Maps muestra esas coordenadas y la ruta; no obtiene la ubicación del dispositivo por sí solo.

1. En Google Cloud Console, activa la facturación y habilita **Maps Embed API**.
2. Crea una API key y restríngela a **Websites (HTTP referrers)**, usando los orígenes reales de desarrollo y producción (por ejemplo `http://localhost:8443/*` y `https://tu-dominio.com/*`). Restringe también la key a **Maps Embed API**.
3. Añade `VITE_GOOGLE_MAPS_API_KEY` a `.env` y a las variables de entorno de Vercel. Es una key visible en el navegador: nunca la dejes sin restricciones ni la compartas por chat.
4. Ejecuta el `schema.sql` actualizado. El cliente puede adjuntar su ubicación al pedido; el gerente puede invitar el rol Repartidor; Caja o Administración asignan el pedido aceptado.
5. El gerente invita al repartidor desde su panel. Caja o Administración asignan el pedido aceptado a esa cuenta. El repartidor inicia el GPS al comenzar y puede detenerlo cuando quiera; el cliente ve la ubicación actualizada cada 10 segundos.

La geolocalización del navegador requiere HTTPS en producción y permiso explícito. Sin la API key de Maps, el GPS sigue guardando coordenadas y se ofrece un enlace para abrirlas en Google Maps, pero no se muestra el mapa incrustado.
Por privacidad, Supabase conserva solo la última ubicación del repartidor por pedido y la elimina cuando el pedido se marca como entregado o se reasigna.

## Tarifa de delivery por distancia

Los pedidos de delivery requieren que el cliente comparta su ubicación GPS. La función segura `customer-orders` consulta Google Routes desde el servidor usando como origen el local (`-13.158810620682432, -74.22369726780046`) y calcula la distancia de conducción por calles. La tarifa es S/ 5 hasta 1 km y aumenta S/ 1 por cada kilómetro iniciado adicional: por ejemplo, 1,01–2 km cuesta S/ 6. No hay un límite de distancia configurado. El recojo no necesita GPS ni cotización.

1. En Google Cloud Console, activa la facturación y habilita **Routes API**. Crea una API key restringida a esa API; no uses la key pública de Maps del navegador.
2. Guarda la key como secreto de Supabase y permite solo los orígenes reales de la app. Incluye el origen local si desarrollas desde esta máquina y los dominios de producción, sin rutas ni barras finales:

   ```sh
   supabase secrets set GOOGLE_ROUTES_API_KEY="tu-clave-de-routes" ALLOWED_ORIGINS="http://localhost:8443,https://tu-dominio.com"
   ```

3. Ejecuta el `schema.sql` actualizado en el SQL Editor de Supabase y despliega la función:

   ```sh
   supabase functions deploy customer-orders
   ```

La función requiere una sesión de cliente y usa `SUPABASE_SERVICE_ROLE_KEY` solo en el servidor para registrar el pedido; Supabase la proporciona automáticamente. Nunca incluyas esa clave ni `GOOGLE_ROUTES_API_KEY` en Vercel, `.env`, código del navegador o Git. La key de Maps Embed configurada como `VITE_GOOGLE_MAPS_API_KEY` es independiente y no sirve para cotizar rutas. Configura las mismas variables secretas y despliega la función en cada proyecto de Supabase utilizado.

Los nuevos despachos externos usan PIN de seis dígitos y lo muestran en Caja para comunicarlo al repartidor por un canal separado del enlace enviado por WhatsApp. Cinco intentos incorrectos bloquean temporalmente el PIN durante 15 minutos. Los PIN de cuatro dígitos de enlaces activos anteriores siguen aceptándose hasta cerrar esos pedidos. Los RPCs `courier_get_delivery_manifest_by_token` y `courier_update_delivery_status` comparten el límite de intentos; también se elimina el RPC anterior que permitía consultar la dirección solo con el token.

Para actualizar un proyecto existente, ejecuta `courier-pin-security-migration.sql` en SQL Editor antes de desplegar el frontend actualizado. Para instalaciones nuevas, estos cambios también están incluidos en `schema.sql`.

## Registro y panel gerente

En la pantalla de acceso se puede crear una cuenta con nombres, apellidos, correo y contraseña, o continuar con Google. Una cuenta nueva comienza como `customer`; si Supabase tiene activada la confirmación de correo, la persona debe confirmar su dirección antes de iniciar sesión.

Android usa el selector nativo de Google Credential Manager y entrega el ID token directamente a Supabase; el acceso no abre Vercel ni un navegador. Para configurarlo, define `VITE_GOOGLE_WEB_CLIENT_ID` con el Client ID **Web** de Google y crea en el mismo proyecto de Google Cloud un cliente OAuth **Android** para el paquete `com.brasseros.app` y la huella SHA-1 de firma. Añade el Client ID Android junto al Client ID Web en **Supabase → Authentication → Sign In / Providers → Google → Client IDs**. Para builds de depuración, obtén la huella con `cd android` y `.\gradlew.bat signingReport`; para publicar, registra también la huella del certificado release/Play Store. El esquema `com.brasseros.app://auth/callback` sigue usándose para confirmación de correo y recuperación de contraseña.

El panel gerente permite invitar cuentas nuevas como `cashier`, `admin` o `delivery`, o cambiar el rol de una cuenta existente buscándola por correo. La lista muestra las cuentas de Caja, Administración y Reparto.

La creación y asignación se procesa en la función segura [`manage-staff`](./functions/manage-staff/index.ts). Esta verifica la sesión y el rol gerente en el servidor, y usa la clave de servicio solo dentro del entorno seguro de Supabase. Nunca copies esa clave al `.env` del frontend.

Después de vincular el proyecto con Supabase CLI, despliega la función y configura los orígenes permitidos:

```sh
supabase link --project-ref tu-project-ref
supabase secrets set ALLOWED_ORIGINS="http://localhost:8443,https://tu-dominio.com"
supabase functions deploy manage-staff
```

Reemplaza `tu-project-ref` y `https://tu-dominio.com` por los valores de tu proyecto. Los orígenes deben ser solo esquema, dominio y puerto, sin rutas ni `/**`. Supabase proporciona `SUPABASE_SERVICE_ROLE_KEY` a la función; no la añadas a variables `VITE_`. Para entregar invitaciones de forma confiable, configura también SMTP en **Authentication → SMTP Settings**.

El primer gerente se debe designar manualmente desde el SQL Editor, después de que esa persona se haya registrado y confirmado su correo:

```sql
update public.profiles
set role = 'manager'
where lower(email) = lower('gerente@tu-dominio.com');
```

Reemplaza el correo de ejemplo. A partir de entonces, el gerente puede invitar personal o asignar roles por correo desde el panel.

## Esquema y actualización

Para una instalación nueva, ejecuta [`schema.sql`](./schema.sql) en **SQL Editor**; incluye las tablas, permisos, el rol gerente y los productos iniciales. También crea perfiles `customer` para cuentas de Auth existentes que todavía no tengan perfil.

Si ejecutaste una versión anterior de `schema.sql`, ejecuta [`manager-role-migration.sql`](./manager-role-migration.sql) si tu esquema aún no tiene el rol gerente, [`delivery-role-migration.sql`](./delivery-role-migration.sql) si aún no tiene el rol repartidor y [`pickup-status-migration.sql`](./pickup-status-migration.sql) para agregar el estado de recojo. Ejecuta cada migración **por separado** en SQL Editor y espera a que termine antes de ejecutar el `schema.sql` actualizado. PostgreSQL debe confirmar los nuevos valores del enum antes de que las funciones del esquema los utilicen.

Si la app muestra `Could not find the function public.staff_create_courier_delivery_link(...) in the schema cache`, ejecuta el `schema.sql` completo y actualizado en el SQL Editor del proyecto Supabase conectado a la app. El esquema crea la función con los argumentos `p_order_id`, `p_token_hash` y `p_pin_hash`, y al final solicita la recarga de la caché de PostgREST. Para verificar que quedó creada:

```sql
select pg_get_function_arguments(p.oid)
from pg_proc as p
join pg_namespace as n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname = 'staff_create_courier_delivery_link';
```

El resultado debe mostrar `p_order_id bigint, p_token_hash text, p_pin_hash text`. Si no devuelve filas, confirma que ejecutaste el esquema en el mismo proyecto Supabase cuyo URL usa la app.

## Catálogo, pedidos y caja

Ejecuta el `schema.sql` actualizado en SQL Editor antes de usar estas funciones. Además de las tablas, el esquema crea el bucket `product-images`, agrega el stock opcional de productos y las funciones seguras para crear pedidos, avanzar sus estados y cerrar caja. Si actualizas un proyecto existente, vuelve a ejecutar el esquema actualizado después de las migraciones indicadas arriba.

Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en `.env` para desarrollo y en las variables de entorno de Vercel para producción. Solo utiliza la clave pública `anon`/`publishable` en el frontend. La función `manage-staff` debe estar desplegada para que el panel de gerente pueda invitar personal o asignar roles.

Con el esquema aplicado:

- Administración puede crear, editar y eliminar productos. Las imágenes JPG, PNG y WebP se convierten en el navegador a WebP, se redimensionan como máximo a 1600 px y se comprimen intentando quedar en 350 KB; la Edge Function solo acepta WebP válido de hasta 5 MB y Storage no permite cargas directas desde el navegador. El borrado sigue restringido a administradores; las URL públicas de imágenes son accesibles a cualquier persona.

Para aplicar la validación y aceptar solo imágenes WebP, despliega la función actualizada:

```sh
supabase functions deploy product-images
```
- Las imágenes predeterminadas se sirven desde `public` como WebP y se incluyen directamente en Git, sin Git LFS, para que Vercel pueda publicarlas; las imágenes personalizadas usan el bucket público y muestran una imagen local de respaldo si su URL no carga.
- Los clientes autenticados pueden crear pedidos con un celular de 9 dígitos. Para delivery, la dirección, la referencia y la ubicación GPS son obligatorias; el servidor calcula el costo por ruta y la base de datos valida el precio y el stock. El recojo no cobra envío.
- Caja y administración pueden aceptar pedidos, gestionar recojos y registrar cierres. Para delivery, Caja puede crear un enlace privado para el motorizado; este marca la recogida y la entrega desde su página.
- Las direcciones y coordenadas se guardan en una tabla privada separada. El cliente y el motorizado con cuenta asignada o enlace pueden consultarlas; Caja y Administración no las reciben en sus consultas de pedidos.
- Los cambios de pedidos y stock se actualizan en tiempo real cuando la publicación `supabase_realtime` está disponible; también se puede actualizar la lista de pedidos manualmente.
- Yape, Plin, Visa y efectivo solo registran el método elegido. No hay cobro en línea ni asignación automática de repartidor.

Sin credenciales de Supabase la app conserva el modo de demostración local; esos pedidos no llegan al restaurante ni se comparten entre dispositivos.

## Enlaces privados para motorizados externos

Al solicitar un motorizado por WhatsApp, la app genera un código de pedido y una URL con un token aleatorio. La URL permite ver la dirección y marcar «Pedido recogido» y «Pedido entregado»; no requiere que el motorizado cree una cuenta. Cada pedido tiene su propio código y enlace, por lo que pueden estar activos varios a la vez; generar un enlace para otro pedido no afecta los existentes. El token se guarda como hash en Supabase y el enlace queda invalidado al entregar el pedido. Si Caja regenera el enlace del mismo pedido, el enlace anterior deja de funcionar.

El enlace es una credencial de acceso: cualquier persona que lo reciba o a quien se reenvíe podrá ver los datos de entrega hasta que el pedido se finalice. WhatsApp abre un mensaje preparado; Caja elige el contacto y lo envía. Ejecuta el `schema.sql` actualizado en SQL Editor para crear estas funciones y separar de forma segura las direcciones de pedidos existentes.
