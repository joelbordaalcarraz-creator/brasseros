# Brasseros

## Aplicación Android con Capacitor

La app web también se puede ejecutar como aplicación Android mediante Capacitor. Antes de compilar, crea `.env` a partir de `.env.example` y configura el URL de Supabase y la clave pública `anon`/`publishable`. Las variables `VITE_` se incorporan al cliente; nunca pongas aquí una clave `service_role` ni otros secretos de servidor.

Requisitos: Node.js 22 o superior, Android Studio con Android SDK y un dispositivo o emulador Android.

```sh
npm install
npm run cap:sync
npm run cap:open:android
```

En **Supabase → Authentication → URL Configuration → Redirect URLs**, agrega también `com.brasseros.app://auth/callback` para que la confirmación de correo y la recuperación de contraseña puedan volver a la app. Conserva los orígenes web de producción y desarrollo que ya uses. El inicio de sesión Android con Google usa el selector nativo y no depende de este callback.

En Android Studio, abre **Build → Build Bundle(s) / APK(s) → Build APK(s)** para generar un APK de prueba. Para distribuir en Google Play, usa **Build → Generate Signed Bundle / APK** y sigue el asistente para crear un Android App Bundle firmado.

Después de cambiar el frontend, ejecuta `npm run cap:sync` para recompilar la web y sincronizarla con Android. `npm run cap:run:android` también permite instalar y lanzar la app en un dispositivo conectado.

El GPS nativo se usa para la ubicación y el rastreo mientras la app está activa. Este primer paso no implementa rastreo continuo en segundo plano; para eso se requiere un servicio de ubicación en Android y permisos visibles para el usuario.