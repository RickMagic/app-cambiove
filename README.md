# CambioVE

Conversor minimalista de monedas venezolanas (**Bolívares, Dólar BCV, USDT Binance P2P, Dólar Paralelo y Euro BCV**) con diseño inspirado en **iOS Human Interface Guidelines (HIG)**, modo claro (`#F2F2F7`) y modo oscuro **OLED puro** (`#000000`), empaquetado como **APK Android** con Capacitor.

## Características (Fases 1 – 6)

- **Diseño estilo iOS HIG:** Tarjetas Bento con *Glassmorphism* (`backdrop-filter: blur()`), listas agrupadas *inset*, tipografía SF Pro / Inter local con `tabular-nums`, *iOS Segmented Control* con píldora deslizante *spring* y tema **Auto / Claro / OLED**.
- **Tasas en tiempo real + Caché Offline:**
  - **Dólar BCV, Dólar Paralelo y Euro BCV** desde [`ve.dolarapi.com`](https://github.com/enzonotario/dolarapi.com).
  - **USDT (Binance P2P)** desde CriptoYa (incluyendo Compra/Venta).
  - Caché local persistente para apertura instantánea y uso sin conexión.
- **Modelo «¿Qué me conviene?» + Todas las monedas:**
  - Dirección directa **`Dólares → Bs`** / **`Bolívares → $`** (con opción rápida **`Usar €`**).
  - Comparador cara a cara **`BCV Oficial` vs `USDT P2P`** con tarjeta de veredicto que calcula cuántos USDT necesitas y cuánto ahorras.
  - Lista agrupada completa de todas las monedas justo debajo, tocable para copiar.
  - Teclado numérico integrado `4×4` estilo calculadora iOS siempre fijo abajo (`100dvh`).
- **Bottom Sheets arrastrables y Háptica Nativa:**
  - **Detalle de tasas:** brechas porcentuales y en bolívares, fuentes en vivo y **tasa personalizada manual**.
  - **Ajustes:** tema (`Auto / Claro / OLED`), separadores (`1.234,56` vs `1,234.56`), precisión (`2` o `4` decimales) y vibración háptica nativa (`@capacitor/haptics`).
- **Empaquetado Android APK (Capacitor 8):**
  - Barra de estado nativa sincronizada con el tema Claro/OLED (`@capacitor/status-bar`).
  - Ícono adaptativo vectorial y Splash Screen nativo (Claro `#F2F2F7` / OLED `#000000`).
  - Seguridad HTTPS (`usesCleartextTraffic="false"`).

## Desarrollo local

```bash
npm install
npm run dev
```

Compilación web de producción:

```bash
npm run build
```

## Compilar APK Android

### Compilación local (JDK 21 + Android SDK)

```bash
# Construir web + sincronizar Capacitor + generar APK debug
npm run apk:debug
```

El archivo compilado queda en:
`android/app/build/outputs/apk/debug/app-debug.apk`

Si tienes tu teléfono Android conectado por USB con depuración USB activa:

```bash
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
```

### Compilación automática en GitHub Actions

Cada `push` a `main` ejecuta `.github/workflows/build-android-apk.yml` y genera el artefacto descargable **`CambioVE-debug-apk`**.

### Generar APK firmado de lanzamiento (`release`)

1. Crea tu keystore una sola vez:
   ```bash
   keytool -genkey -v -keystore cambiove-release.keystore -alias cambiove -keyalg RSA -keysize 2048 -validity 10000
   ```
2. Abre el proyecto en Android Studio (`npm run cap:open`) → **Build → Generate Signed App Bundle / APK → APK**, o configura `signingConfigs` en `android/app/build.gradle` y ejecuta `cd android && .\gradlew.bat assembleRelease`.
