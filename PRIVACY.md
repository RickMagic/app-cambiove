# Política de Privacidad — CuantoVE

**Última actualización:** diciembre de 2026

En **CuantoVE** respetamos tu privacidad. Esta política explica de manera directa qué hace (y qué no hace) la aplicación con tu información.

## 1. Datos que recopilamos

**CuantoVE no recopila, almacena en servidores externos, vende ni comparte datos personales.**

- No requiere crear cuenta ni iniciar sesión.
- No incluye rastreadores, publicidad ni SDKs de analítica de terceros.
- No accede a contactos, cámara, micrófono, ubicación ni archivos de tu teléfono.

## 2. Almacenamiento local en tu dispositivo

Para ofrecer una experiencia rápida y funcionamiento sin conexión, la app guarda únicamente datos locales en tu teléfono (`localStorage`):

- Preferencias de interfaz (tema Claro/OLED, separadores numéricos, precisión de decimales, respuesta háptica, tasa manual opcional y preferencias de notificaciones locales).
- Caché temporal de las últimas cotizaciones e históricos consultados (y referencia local de la última tasa BCV/Euro para detectar cambios si activas las notificaciones).

Puedes eliminar estos datos en cualquier momento borrando el almacenamiento de la aplicación desde los ajustes de Android.

## 3. Permisos de Android

CuantoVE solicita únicamente dos permisos estándar de Android:

- **`android.permission.INTERNET`:** para consultar tasas de cambio actualizadas y nuevas versiones a través de conexiones cifradas **HTTPS** (`usesCleartextTraffic="false"`).
- **`android.permission.POST_NOTIFICATIONS`** *(opcional, Android 13+)*: únicamente si decides activar las notificaciones locales en **Ajustes** para recibir avisos cuando cambie el Dólar/Euro BCV o salga una nueva versión. Las verificaciones corren 100% de forma local mediante Android `WorkManager`, sin servidores propios ni Firebase.

## 4. Servicios públicos de terceros

Para mostrar cotizaciones actualizadas, la app realiza peticiones HTTPS directas desde tu dispositivo a las siguientes APIs públicas:

- **DolarApi Venezuela** (`https://ve.dolarapi.com`) — Tasas de referencia BCV (USD y EUR), Paralelo e históricos.
- **CriptoYa** (`https://criptoya.com`) — Cotización pública USDT/VES (Binance P2P).
- **Yadio** (`https://api.yadio.io`) — Histórico referencial P2P USDT/VES.
- **GitHub Releases API** (`https://api.github.com`) — Consulta pública opcional para verificar si existe una versión más reciente de la app.

Al realizar estas consultas, dichos proveedores reciben la información técnica estándar de cualquier petición web (como tu dirección IP) sujeta a sus respectivas políticas de privacidad. CuantoVE no envía identificadores personales ni mantiene servidores intermedios propios.

## 5. Aviso legal

CuantoVE es una herramienta informativa de código abierto e independiente. **No está afiliada, respaldada ni asociada con el Banco Central de Venezuela (BCV), Binance, DolarApi, CriptoYa ni Yadio.** Las cotizaciones mostradas son meramente referenciales y el usuario es responsable de verificar las tasas antes de realizar cualquier operación financiera.

## 6. Contacto y transparencia

El código fuente completo es auditable públicamente en:
https://github.com/RickMagic/app-cuantove
