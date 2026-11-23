# CambioVE

Conversor minimalista de monedas venezolanas (**Bolívares, Dólar BCV, USDT Binance P2P, Dólar Paralelo y Euro BCV**) con diseño inspirado en **iOS Human Interface Guidelines (HIG)**, modo claro (`#F2F2F7`) y modo oscuro **OLED puro** (`#000000`), pensado para empaquetado como **APK Android** con Capacitor.

## Características actuales (Fases 1 – 5)

- **Diseño estilo iOS HIG:** Tarjetas Bento con *Glassmorphism* (`backdrop-filter: blur()`), listas agrupadas *inset*, tipografía SF Pro / Inter local con `tabular-nums`, *iOS Segmented Control* con píldora deslizante *spring* y tema **Auto / Claro / OLED**.
- **Tasas en tiempo real + Caché Offline:**
  - **Dólar BCV, Dólar Paralelo y Euro BCV** desde [`ve.dolarapi.com`](https://github.com/enzonotario/dolarapi.com).
  - **USDT (Binance P2P)** desde CriptoYa (incluyendo Compra/Venta).
  - Caché local persistente para apertura instantánea y uso sin conexión.
- **Conversor fluido en `100dvh`:**
  - Teclado numérico integrado `4×4` estilo calculadora iOS, intercambio rápido (`⇄`), toque para copiar con toast flotante y soporte de teclado físico.
  - Valores de referencia inmediatos al abrir (`1` en divisas, tasa BCV actual en Bolívares).
- **Bottom Sheets arrastrables y Háptica:**
  - **Detalle de tasas:** brechas porcentuales y en bolívares, fuentes en vivo y **tasa personalizada manual**.
  - **Ajustes:** tema, separadores (`1.234,56` vs `1,234.56`), precisión (`2` o `4` decimales) y vibración háptica nativa (`@capacitor/haptics`).

## Desarrollo local

```bash
npm install
npm run dev
```

Compilación de producción:

```bash
npm run build
```

## Próximo paso (Fase 6)

Empaquetado nativo Android con **Capacitor** para generar el archivo `.apk` instalable.
