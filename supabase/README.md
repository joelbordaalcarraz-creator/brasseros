# Configuración de Supabase

## Google OAuth

1. En Google Cloud Console, crea un cliente OAuth de tipo **Web application**.
2. Copia el **Client ID** y el **Client secret** que Google genera. En Supabase, abre **Authentication → Sign In / Providers → Google**, habilita Google y pega esos valores. Supabase muestra el callback URL de tu proyecto, normalmente `https://<project-ref>.supabase.co/auth/v1/callback`; añádelo en Google Cloud como **Authorized redirect URI**.
3. En Supabase, abre **Authentication → URL Configuration** y establece como **Site URL** el origen de la aplicación. Añade a **Redirect URLs** cada origen utilizado, por ejemplo `http://localhost:8443/**` y `https://tu-dominio/**`.
4. En **Project Settings → API**, copia el Project URL y la clave pública `anon`/`publishable` al archivo `.env` de la raíz:

   ```dotenv
   VITE_SUPABASE_URL=https://tu-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-clave-publica
   ```

5. Guarda `.env` y reinicia el servidor de desarrollo. Abre la app, pulsa **Continuar con Google** y acepta la cuenta.

El Client ID y el Client secret de Google se configuran en Supabase, no en el frontend. Nunca pongas el `client secret` de Google ni la clave `service_role` en `.env` o en código de navegador. `.env` está excluido de Git; comparte solo `.env.example`.

## Google Maps y ubicación GPS

La app usa el GPS del navegador para obtener coordenadas solo después de que el cliente o repartidor pulsa el botón y autoriza el permiso. Google Maps muestra esas coordenadas y la ruta; no obtiene la ubicación del dispositivo por sí solo.

1. En Google Cloud Console, activa la facturación y habilita **Maps Embed API**.
2. Crea una API key y restríngela a **Websites (HTTP referrers)**, usando los orígenes reales de desarrollo y producción (por ejemplo `http://localhost:8443/*` y `https://tu-dominio.com/*`). Restringe también la key a **Maps Embed API**.
3. Añade `VITE_GOOGLE_MAPS_API_KEY` a `.env` y a las variables de entorno de Vercel. Es una key visible en el navegador: nunca la dejes sin restricciones ni la compartas por chat.
4. Ejecuta el `schema.sql` actualizado. El cliente puede adjuntar su ubicación al pedido; el gerente puede invitar el rol Repartidor; Caja o Administración asignan el pedido aceptado.
5. El gerente invita al repartidor desde su panel. Caja o Administración asignan el pedido aceptado a esa cuenta. El repartidor inicia el GPS al comenzar y puede detenerlo cuando quiera; el cliente ve la ubicación actualizada cada 10 segundos.

La geolocalización del navegador requiere HTTPS en producción y permiso explícito. Sin API key, el GPS sigue guardando coordenadas y se ofrece un enlace para abrirlas en Google Maps, pero no se muestra el mapa incrustado.
Por privacidad, Supabase conserva solo la última ubicación del repartidor por pedido y la elimina cuando el pedido se marca como entregado o se reasigna.

## Registro y panel gerente

En la pantalla de acceso se puede crear una cuenta con nombres, apellidos, correo y contraseña, o continuar con Google. Una cuenta nueva comienza como `customer`; si Supabase tiene activada la confirmación de correo, la persona debe confirmar su dirección antes de iniciar sesión.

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

## Catálogo, pedidos y caja

Ejecuta el `schema.sql` actualizado en SQL Editor antes de usar estas funciones. Además de las tablas, el esquema crea el bucket `product-images`, agrega el stock opcional de productos y las funciones seguras para crear pedidos, avanzar sus estados y cerrar caja. Si actualizas un proyecto existente, vuelve a ejecutar el esquema actualizado después de las migraciones indicadas arriba.

Configura `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en `.env` para desarrollo y en las variables de entorno de Vercel para producción. Solo utiliza la clave pública `anon`/`publishable` en el frontend. La función `manage-staff` debe estar desplegada para que el panel de gerente pueda invitar personal o asignar roles.

Con el esquema aplicado:

- Administración puede crear, editar y eliminar productos; las imágenes se suben al bucket público `product-images`. El stock vacío significa que no se controla inventario.
- Los clientes autenticados pueden crear pedidos. El precio y el stock se validan en la base de datos; el costo de delivery configurado es S/ 5.
- Caja y administración pueden actualizar manualmente los estados, asignar repartidores y registrar cierres. Los pedidos para recoger avanzan a «Listo para recoger».
- Los cambios de pedidos y stock se actualizan en tiempo real cuando la publicación `supabase_realtime` está disponible; también se puede actualizar la lista de pedidos manualmente.
- Yape, Plin, Visa y efectivo solo registran el método elegido. No hay cobro en línea ni asignación automática de repartidor.

Sin credenciales de Supabase la app conserva el modo de demostración local; esos pedidos no llegan al restaurante ni se comparten entre dispositivos.
