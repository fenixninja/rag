---
description: Reglas obligatorias de diseño, responsive fluido (360px a 2560×1440/4K), audio y calidad para este subdominio de corporate.fenix.ninja.
---

# Reglas de Proyecto — corporate.fenix.ninja

## 1. Identidad visual estricta (`fenix.ninja`)
- **Paleta única:** `#0F0F0F` (fondo), `#F2F2F0` (texto principal), `rgba(242, 242, 240, 0.68)` (texto secundario) y **`#F25C1F`** (único color de acento naranja fénix).
- **Prohibido:** introducir otros colores de acento (azul, cian, verde, ámbar, rosa, morado) en CSS, HTML, SVGs o imágenes.
- **Tipografías:** `Ethnocentric` (títulos `h1–h3`), `Inter` (cuerpo), `JetBrains Mono` (botones, chips, KPIs, código, metadatos).
- **Cache-busting:** incrementar `?v=YYYYMMDDx` en `index.html` tras cada cambio en CSS o JS.

## 2. Sistema Responsive Fluido (`fenix-shell`, de `360px` a `2560×1440` / 4K)
- **Contenedor fluido único (`.fenix-shell`):**
  - `width: 100%; max-width: min(1840px, 95vw); margin-inline: auto; padding-inline: clamp(14px, 2.2vw, 40px);`
  - Prohibido encerrar el layout en `1240px / 1280px` fijos que desperdician la mitad de un monitor `2560×1440` o ultrawide.
  - `html, body { overflow-x: clip; }` y `padding-inline` compatible con `env(safe-area-inset-*)` en móvil.
  - Mantener párrafos largos en `max-width: 72ch` para lectura cómoda en pantallas anchas.
- **5 tramos de densidad obligatorios:**
  - `<= 640px` (móvil): 1 columna (KPIs en 2 columnas compactas), tipografía fluida `clamp()`, reproductor de audio compacto.
  - `641–1024px` (tablet): 2 columnas.
  - `1025–1599px` (portátil / Full HD): 2–3 columnas.
  - `>= 1600px` (QHD `2560×1440`): 3–4 columnas en tarjetas/prompts/glosario y layouts asimétricos en simuladores (`1fr 1.35fr`).
  - `>= 2200px` (Ultrawide / 4K): escala base fluida (`clamp(15px, 0.2vw + 13px, 18px)`) para evitar texto microscópico.
- **Header táctico compacto (`<= 64px`) + Menú Drawer en `<= 1024px`:**
  - La cabecera `sticky` debe medir siempre **`<= 64px`** (patrón `europa.fenix.ninja`). Prohibido headers `sticky` de `130–210px` o bloques hero gigantes encima de la navegación.
  - En `<= 1024px`, las páginas con pestañas colapsan la navegación a un botón hamburguesa / selector + **drawer desplegable** claro con la sección activa visible.
- **SVGs y tablas legibles en ambos extremos:**
  - En móvil, nunca encoger SVGs anchos a escala `< 0.55×` (texto ilegible): mantener un `min-width` legible dentro de `.svg-wrap` / `.table-wrap` con scroll horizontal táctil e indicador visual (`← desliza →`).
  - En `1920px–2560px`, los SVGs escalan al 100% de su contenedor con nitidez.

## 3. Audio Briefings y Copywriting (`eleven_v4`)
- Guiones en español natural para el oído: prohibido pronunciar siglas toscas (`ROI-AI`, `PDF`, `HTML`, URLs crudas).
- Reproductor minimalista: botón Play/Pause (`#F25C1F`) + micro-ecualizador 3 barras (`.voice-eq`) + título limpio + barra 60 fps + controles `-10s / +10s / 1x–2x / CC / Texto`. Prohibido mostrar `VOZ FENIX` o pills `HOVER / FOCUS`.

## 4. Verificación obligatoria antes de subir cambios
- Ejecutar auditoría Playwright en **6 resoluciones**: `360×800`, `390×844`, `768×1024`, `1280×720`, `1920×1080` y **`2560×1440`**.
- Requisitos de aprobación: `docOverflow <= 0`, header sticky `<= 68px`, `0` SVGs ilegibles (`scale < 0.55` sin scroll), `0` errores JS (`pageerror`).


## 5. Sistema Visual Ejecutivo — Cristal Ahumado & Blueprint Táctico (`fenix.ninja`)
- **Tokens exactos:** `--bg-elevated: rgba(16, 16, 18, 0.56)`, `--bg-card: rgba(22, 22, 26, 0.46)`, `--border: rgba(242, 242, 240, 0.11)`, `--border-accent: rgba(242, 92, 31, 0.48)`, `--text-muted: rgba(242, 242, 240, 0.68)`, `--glass-bevel: inset 0 1px 0 rgba(242, 242, 240, 0.08)`, `--glass-blur: blur(18px) saturate(118%)` (`blur(10px)` en `<= 960px`).
- **Textura física:** `body::before` fijo (`z-index: -1`, `isolation: isolate` en `body`) con `src/whitenoise.png` (`220px`) + micro-rejilla `64px` (`rgba(242, 242, 240, 0.022)`, `mix-blend-mode: soft-light`, `pointer-events: none`).
- **Tarjetas Blueprint Táctico:** corchetes `14×1px / 1×14px` via `background-image` (`#F25C1F` arriba-izquierda, neutro abajo-derecha), activando los 4 corchetes + barrido diagonal `rgba(242, 92, 31, 0.07)` en `:hover`. Subtarjetas internas más ligeras (`rgba(15, 15, 18, 0.36)`).
- **Geometría y copy de botones:** `border-radius: 8px` en chips/badges/filtros (no `999px`); filtros de 1 palabra, botones de tarjeta de máx. 2–3 palabras sin emojis.
- **Indicadores `#F25C1F`:** `@keyframes fenixPulse` en puntos de estado (respetando `prefers-reduced-motion: reduce`).
