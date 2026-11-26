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

## Registro y panel gerente

En la pantalla de acceso se puede crear una cuenta con nombres, apellidos, correo y contraseña, o continuar con Google. Una cuenta nueva comienza como `customer`; si Supabase tiene activada la confirmación de correo, la persona debe confirmar su dirección antes de iniciar sesión.

El panel gerente solo permite invitar cuentas nuevas como `cashier` o `admin`, o cambiar el rol de una cuenta existente buscándola por correo. La lista muestra únicamente cuentas con acceso de Caja o Administración.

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

Si ejecutaste una versión anterior de `schema.sql`, ejecuta primero [`manager-role-migration.sql`](./manager-role-migration.sql) **por separado** en SQL Editor y espera a que termine. Luego vuelve a ejecutar el `schema.sql` actualizado. La migración del tipo enum debe confirmarse antes de ejecutar el resto del esquema.

El registro, el inicio de sesión con correo y Google, la lectura de perfiles/roles y la asignación de roles por gerente están conectados a Supabase Auth. Los pedidos, el catálogo administrable, caja y la ubicación en tiempo real aún no están integrados a la app: actualmente siguen usando datos locales o de demostración.

El costo de delivery configurado en `place_order` es S/ 5, igual al valor actual de la interfaz.
