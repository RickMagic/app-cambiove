# CambioVE

Conversor minimalista de monedas venezolanas (**Bolívares, Dólar BCV, USDT Binance P2P, Dólar Paralelo y Euro BCV**) con diseño inspirado en **iOS Human Interface Guidelines (HIG)**, modo claro (`#F2F2F7`) y modo oscuro **OLED puro** (`#000000`), empaquetado como **APK Android** con Capacitor 8.

## Descargar para Android (APK)

> **Descarga directa oficial (sin cuenta de GitHub):**
> 👉 [**Descargar última versión de CambioVE (GitHub Releases)**](https://github.com/RickMagic/app-cambiove/releases/latest)

### Cómo instalarla en tu teléfono Android
1. Entra al enlace de **Releases** y toca el archivo **`.apk`** (ej. `CambioVE-v1.0.1-release.apk`).
2. Abre el archivo descargado en tu teléfono.
3. Si es la primera vez que instalas una app fuera de Google Play, Android te pedirá habilitar *"Instalar apps desconocidas"* para tu navegador o gestor de archivos.
4. *(Opcional)* Puedes comprobar la integridad del archivo comparando su huella **`SHA-256`** publicada en el mismo Release (`SHA256SUMS.txt`).

---

## Características (`v1.0.1`)

- **Diseño estilo iOS HIG & Pantalla Completa Real:**
  - Tarjetas Bento con *Glassmorphism* (`backdrop-filter: blur(20px) saturate(180%)`), listas agrupadas *inset*, tipografía SF Pro / Inter local con `tabular-nums`, *iOS Segmented Control* con animación *spring* y tema **Auto / Claro / OLED**.
  - Adaptación automática *edge-to-edge* (detrás de cámara/notch y barra de gestos) para teléfonos pequeños, medianos, grandes, orientación horizontal y tablets (vista automática en 2 columnas desde `680px`).
- **Tasas en tiempo real + Caché Offline:**
  - **Dólar BCV, Dólar Paralelo y Euro BCV** desde [`ve.dolarapi.com`](https://github.com/enzonotario/dolarapi.com).
  - **USDT (Binance P2P)** desde CriptoYa (incluyendo Compra/Venta).
  - Caché local persistente para apertura instantánea y uso sin conexión.
- **Modelo «¿Qué me conviene?» + Todas las monedas:**
  - Dirección directa **`Dólares → Bs`** / **`Bolívares → $`** (con botón rápido **`Usar €`**).
  - Valores de referencia inmediatos al entrar (`1` en divisas, tasa BCV del momento en Bolívares).
  - Comparador cara a cara **`BCV Oficial` vs `USDT P2P`** con tarjeta de veredicto que calcula cuántos USDT necesitas y cuánto ahorras.
  - Lista agrupada completa de todas las monedas justo debajo, tocable para copiar con confirmación flotante.
- **Gráfica interactiva de tendencia (`7D / 30D`):**
  - Curva interactiva estilo *Apple Bolsa* para **`BCV`**, **`USDT`** y **`Paralelo`** (`ve.dolarapi.com` históricos + `api.yadio.io` P2P) con variación porcentual, mínimo/máximo y deslizamiento táctil por día.
- **Teclado propio deslizable + Accesos rápidos del pulgar:**
  - Píldoras de montos frecuentes (`$1 · $5 · $10 · $20 · $50 · $100` / `1$ BCV · 1k · 5k · 10k · 50k · 100k`) y barra inferior en vidrio esmerilado (`Escribir monto`, `⇄`, `Copiar`).
  - Al tocar el monto o **`Escribir monto`**, sube el **teclado numérico `4×4` propio de la app** sin abrir el teclado del sistema de Android.
- **Bottom Sheets arrastrables y Háptica Nativa:**
  - **Detalle de tasas:** brechas porcentuales y en bolívares, fuentes en vivo, Compra/Venta P2P y **tasa personalizada manual**.
  - **Ajustes:** tema (`Auto / Claro / OLED`), separadores (`1.234,56` vs `1,234.56`), precisión (`2` o `4` decimales), vibración háptica nativa (`@capacitor/haptics`) y aviso legal y de privacidad.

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
# APK de prueba (debug)
npm run apk:debug

# APK firmado de producción (requiere android/keystore.properties)
npm run apk:release
```

### Publicación automática en GitHub Releases

Al subir una etiqueta `v*` (por ejemplo `git tag v1.0.1 && git push origin v1.0.1`), el workflow [`.github/workflows/release-apk.yml`](.github/workflows/release-apk.yml) compila el APK, genera `SHA256SUMS.txt` y publica automáticamente el Release en GitHub.

Para que GitHub Actions firme los APK `release` automáticamente en la nube, añade estos 4 secretos en **Settings → Secrets and variables → Actions** del repositorio:
- `ANDROID_KEYSTORE_BASE64` (tu `.keystore` codificado en Base64)
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

## Privacidad y Transparencia

CambioVE **no recopila datos personales**, no usa rastreadores ni anuncios y solicita únicamente el permiso `INTERNET` (conexiones HTTPS únicamente). Consulta los detalles completos en [PRIVACY.md](PRIVACY.md).

## Aviso Legal

CambioVE es una aplicación independiente de código abierto con fines exclusivamente informativos. **No está afiliada, patrocinada ni avalada por el Banco Central de Venezuela (BCV), Binance, DolarApi, CriptoYa ni Yadio.** Las tasas mostradas son referenciales y provienen de APIs públicas de terceros; verifica siempre el monto final antes de efectuar cualquier transacción.

## Atribuciones y Fuentes

- Cotizaciones e históricos BCV / Paralelo / Euro: [DolarApi.com](https://github.com/enzonotario/dolarapi.com) por Enzo Notario (Licencia MIT).
- Cotización en vivo USDT/VES (Binance P2P): [CriptoYa](https://criptoya.com).
- Histórico referencial P2P USDT/VES: [Yadio](https://yadio.io).
- Tipografía de respaldo: [Inter Variable](https://rsms.me/inter/) (SIL Open Font License 1.1).
- Iconografía: [Lucide Icons](https://lucide.dev) (Licencia ISC).
- Empaquetado nativo: [Capacitor](https://capacitorjs.com) (Licencia MIT).

## Licencia

Distribuido bajo la **Licencia MIT**. Consulta el archivo [LICENSE](LICENSE) para más información.
