# CLAUDE.md — A&J Real Estate Group · Rebuild Web (Webflow → Next.js)

> **Documento maestro del proyecto.** Léelo completo al inicio de cada sesión.
> Es la fuente única de verdad sobre qué construimos, cómo y por qué.

---

## ⚠️ REGLAS DE TRABAJO (LEER PRIMERO — NO NEGOCIABLES)

1. **Mantén este `CLAUDE.md` actualizado.**
   Con **cada cambio mayor** que se ordene (nueva página, cambio de stack, nueva
   integración, cambio de arquitectura, decisión importante), **actualiza este
   documento antes o junto con el código**. La sección `## 📒 CHANGELOG DEL PROYECTO`
   debe reflejar todo lo que el proyecto va acumulando. Si un cambio invalida algo
   escrito aquí, corrígelo aquí también. Este archivo debe poder explicarle el
   proyecto completo a alguien que llega de cero.

2. **No inundes el repo de commits ni PRs.**
   Trabaja **por fases** (ver `## 🗺️ PLAN POR FASES`). Cada fase = **una unidad de
   trabajo cohesiva = idealmente un solo commit/PR**. Agrupa cambios relacionados.
   No hagas un commit por archivo ni un PR por cada ajuste menor. Solo lo necesario.
   Prefiere completar una fase entera y luego commitear, en lugar de fragmentar.

3. **Pregunta antes de suponer.**
   Si en cualquier requisito, decisión de diseño, integración o acción importante
   te falta información o hay ambigüedad que afecte el resultado, **PREGUNTA**.
   No inventes contenido, datos, endpoints, credenciales, ni decisiones de UX
   importantes. Para acciones de bajo riesgo y reversibles, usa defaults sensatos
   y déjalos anotados. Para acciones importantes (estructura, datos reales,
   integraciones, forms que envían correo, deploy), confirma primero.

---

## 🎯 OBJETIVO DEL PROYECTO

Recrear el sitio web actual de **A&J Real Estate Group** (hoy en **Webflow**,
`ajrealestateva.com`) como una aplicación moderna en **Next.js 15**, mejorando
performance, SEO y mantenibilidad, y agregando **soporte bilingüe EN/ES**.

- **Tipo de trabajo:** Réplica fiel del diseño actual **+ pulido** de detalles
  (tipografía, espaciado, responsive, accesibilidad, velocidad). No es un rediseño
  total: el look & feel se mantiene, pero ejecutado mejor.
- **El CRM personalizado YA existe** y es independiente de este sitio. Este proyecto
  es **solo el sitio público / marketing**. Los listados de propiedades son
  **estáticos por ahora**, pero la capa de datos se diseña para poder conectarse
  al CRM o a un CMS más adelante sin reescribir la UI.

### Identidad de marca (debe reflejarse en todo el sitio)
A&J Real Estate Group es una marca inmobiliaria **bilingüe y familiar** para
familias en Virginia y Carolina del Norte (foco en **Hampton Roads**). Tono:
cálido, confiable, centrado en la familia, comunitario, moderno y cercano.
Audiencias clave: familias, familias militares, hogares hispanos, compradores
primerizos, clientes de reubicación.

---

## 🧱 STACK TÉCNICO

| Capa | Tecnología | Notas |
|---|---|---|
| Framework | **Next.js 16.2.9 (App Router)** | `create-next-app@latest` instaló 16. 100% App Router. Server Components por defecto. Turbopack. Convención `proxy.ts` (ex-`middleware.ts`) |
| Lenguaje | **TypeScript** | Estricto (`strict: true`) |
| Estilos | **Tailwind CSS v4** | CSS-first: `@theme` en `globals.css`. Sin `tailwind.config.js`. |
| i18n | **next-intl** | Routing `[locale]`, EN/ES, `localePrefix: "always"` |
| Iconos | **lucide-react** | Consistencia visual |
| Imágenes | **next/image** | Optimización automática |
| Formularios | **React Hook Form + Zod** | Validación tipada |
| Envío de forms | **ITMANO CRM** (solo `/contact-us`) | Webhook server-to-server: `POST https://app.itmano.com/api/contact/chn_qv8uhxg9qizl/submit` con header `x-contact-secret` (env `CONTACT_WEBHOOK_SECRET`). El cliente llama a `/api/contact-us` (route handler interno) — nunca al CRM directo. Newsletter y ContactSection NO se cablean. |
| Base de datos | **Supabase** | Anon key + RLS para listados y equipo. Forms NO van a Supabase. |
| MCP | **Vercel** (HTTP) + **Supabase** (npx) | `.mcp.json`. Token Supabase: `AJREG_SUPABASE_ACCESS_TOKEN` (User env). MCP sin `--read-only` — puede aplicar migraciones. |
| Deploy | **Vercel** | Preview por rama + producción. Team: "James Dylan's projects". |
| Node | 20 LTS+ | |

---

## 🗂️ ESTRUCTURA DE CARPETAS (objetivo)

```
/
├── CLAUDE.md                      ← este archivo
├── messages/                      ← traducciones i18n
│   ├── en.json
│   └── es.json
├── src/
│   ├── app/
│   │   └── [locale]/
│   │       ├── layout.tsx         ← layout global (TopBar, Navbar, Footer, Modal)
│   │       ├── page.tsx           ← Home
│   │       ├── houses/page.tsx
│   │       ├── contact-us/page.tsx
│   │       └── team/[slug]/page.tsx   ← páginas de equipo (template único)
│   ├── components/
│   │   ├── layout/                ← TopBar, Navbar, Footer, NewsletterModal
│   │   ├── home/                  ← Hero, WhoWeAre, Stats, Testimonials, SalesStories
│   │   ├── houses/                ← PropertyCard, ListingsGrid
│   │   ├── team/                  ← TeamMemberProfile
│   │   ├── forms/                 ← ContactForm, NewsletterForm
│   │   └── ui/                    ← botones, inputs, primitivos reutilizables
│   ├── data/
│   │   ├── listings.ts            ← propiedades (estático, tipado)
│   │   └── team.ts                ← miembros del equipo
│   ├── lib/                       ← utils, helpers
│   └── styles/globals.css
├── public/
│   └── images/                    ← assets migrados del CDN de Webflow
└── ...config (next, tailwind, tsconfig, etc.)
```

---

## 🌐 ESTRATEGIA i18n (EN/ES)

- Routing por segmento `[locale]`: `/en/...` y `/es/...`.
- Locales soportados: `en`, `es`. **Locale por defecto: `en`** (replica el sitio
  actual, que está en inglés). *Decisión revisable* — dado el fuerte foco hispano,
  evaluar `es` como default; **confirmar con el usuario antes de fijarlo.**
- Toggle EN/ES visible en la **Navbar** (y/o TopBar). Debe conservar la ruta actual
  al cambiar de idioma.
- **Todo el texto de UI vive en `messages/en.json` y `messages/es.json`.**
  Nada de strings hardcodeados en componentes.
- Las traducciones al español deben sonar **naturales y cálidas**, no traducción
  mecánica. Preservar `ñ`, acentos y tono *amable*.
- Los **testimonios actuales están en español** en el sitio real — mantenerlos como
  contenido (no traducir el testimonio del cliente), pero sí traducir los rótulos
  de UI alrededor.

---

## 🧩 INVENTARIO DE PÁGINAS Y COMPONENTES

### Páginas (rutas, todas bajo `[locale]`)
- `/` — **Home**
- `/houses` — **Listados** (estáticos por ahora)
- `/contact-us` — **Contacto**
- `/events/feel-good-social` — **Feel Good Giveaway** → formulario de rifa en inglés
  para abrir durante el evento, con calificación opcional y envío a ITMANO.
- `/events/christmas-gala/sponsors` — **Gala Christmas Party · Sponsors** → landing
  bilingüe para captar patrocinadores del evento de Navidad (5-dic-2026); solicitud →
  Google Sheet + email a Adriana (no va a ITMANO).
- `/events/christmas-gala` — **RSVP de invitados** → invitación privada gratuita
  bilingüe, confirmación automática en ITMANO; invitado principal + un acompañante
  adulto como máximo. Se comparte por enlace, sin sitemap/nav y con `noindex`.
- `/events/winter-gala` — **Winter Gala 2026: video y fotos** → página de recuerdo
  EN/ES para los asistentes (correo desde ITMANO); `/events/winter-gala/photos` tiene
  las 282 fotos y `/events/winter-gala/gift` es la tarjeta que abre un amigo. `noindex`, sin nav ni sitemap. `/events/christmas-gala` (RSVP)
  redirige aquí con un 307 desde el 2026-12-22.
- `/giveaway` — **Good For Her Giveaway by Melany Valencia** → página de una
  sola pantalla (título, descripción corta y formulario-boleto: nombre, correo,
  celular opcional, consentimiento de correo). Envío a ITMANO (canal
  `chn_tg9y844y2ef4`). No va en el nav ni en el sitemap (se comparte por QR/enlace;
  `noindex`). `/wellness` redirige aquí (primer nombre de la ruta).
- `/team/[slug]` — **Equipo** → `adriana-melendez`, `john-leonard`,
  `melany-valencia`, `viviane-chiu`
  *(Nota: en Webflow son páginas separadas; aquí se unifican en un template con
  data en `data/team.ts`. El contenido exacto de cada bio debe extraerse de las
  páginas actuales en la fase correspondiente.)*

### Componentes globales (layout)
- **TopBar** — email, ubicación (Virginia, North Carolina, USA), redes (IG, FB, WhatsApp)
- **Navbar** — logo, links (Home, Houses, dropdown "Our Team"), teléfono, **toggle EN/ES**
- **Footer** — logo, navegación, contacto, redes, copyright
- **NewsletterModal** — modal de captura ("Stay Ahead in Real Estate Trends!")

### Componentes Home
- **Hero** — titular, subtítulo, CTA, retrato del equipo (tiene variante mobile distinta — replicar ambas)
- **WhoWeAre** — "// Who We Are", bios resumidas del equipo + badges (idiomas, familia, asistencia)
- **Stats** — +100 casas, +20 familias, +10 años
- **TestimonialsCarousel** — 6 tarjetas (familias García, Vázquez, Maduro, Flores, Ramírez, Cuevas)
- **SalesStories** — "// Our Sales", 4 cards con botón de play (video/historia) + CTA "Find Your Home"
- **ContactSection** — "Get a FREE consultation" + form

### Componentes Houses
- **PropertyCard** — imagen, nombre, precio, dirección, sqft, recámaras, baños
- **ListingsGrid** — grilla de cards desde `data/listings.ts`

### Componentes Equipo
- **TeamMemberProfile** — template de perfil individual

---

## 🗃️ CAPA DE DATOS (estática, preparada para futuro)

Los listados y el equipo viven en `/data` como objetos tipados. Diseñar los tipos
pensando en que **mañana puedan venir del CRM o un CMS** sin tocar la UI (misma
forma de datos, solo cambia la fuente).

### Seed de listados (del sitio actual — `data/listings.ts`)
| Nombre | Precio | Dirección | Sqft | Rec | Baños |
|---|---|---|---|---|---|
| Oakmont Manor | $370,000 | 3033 Somme Avenue, Norfolk, VA | 2092 | 4 | 2/1 |
| Westfield House | $299,900 | 3154 Locust Avenue, Norfolk, VA | 1206 | 4 | 2 |
| Westfield House | $149,900 | 307 Central Avenue, Suffolk, VA | 840 | 3 | 1 |

> Confirmar con el usuario si estos 3 son los listados a mostrar o si hay una lista
> actualizada antes de hardcodearlos como definitivos.

### Equipo (`data/team.ts`)
Adriana Meléndez (líder, mamá de tres, experta VA/NC), John Leonard (Navy en
servicio activo), Viviane Chiu (ingeniera civil, trilingüe), Melany Valencia
(bilingüe, nueva mamá). *Bios completas: extraer de las páginas actuales.*

---

## 🎨 GUÍA DE DISEÑO Y MARCA

- **Fidelidad:** replicar el diseño de Webflow y pulir (espaciado consistente,
  jerarquía tipográfica, estados hover/focus, responsive impecable, accesibilidad).
- **Tipografía (confirmada):** **Montserrat** (principal — cuerpo/UI) + **EB
  Garamond** (secundaria — títulos/display). Cargadas vía `next/font` y expuestas
  como tokens `--font-body` / `--font-display`.
- **Colores (confirmados):** `#102037` navy (primario), `#597383` slate (azul
  secundario), `#49443e` taupe (neutro cálido), `#fff7f5` crema (fondo base),
  `#e9d8d0` blush (superficies suaves), `#c7a260` gold (acento). Fijados como
  design tokens en `globals.css` (escala navy + tokens nombrados).
- **Tono visual:** seguro, cálido, aspiracional pero realista, limpio y elegante
  (no llamativo). Momentos familiares reales, hogares cálidos, escenas comunitarias.

### Datos de marca / contacto (de referencia)
- Tel/WhatsApp: **(407) 715-9052** · `wa.me/message/QNHEYQ2V2MVLE1`
- Email: **adrysofirealestate@gmail.com**
  *(Ojo: el footer del sitio actual tiene un typo `adrisofirealestate@…` — usar el
  correcto.)*
- Instagram: `@adrysofi_realestate` · Facebook: `/adryrealestate`
- Cobertura: Virginia · North Carolina (foco Hampton Roads)
- Idiomas del equipo: Español · English · Português

---

## 🗺️ PLAN POR FASES

> **Una fase = una unidad de trabajo = idealmente un commit/PR.**
> Completa la fase, actualiza el CHANGELOG, luego commitea. Alinea con las
> ~3 sesiones de 5 h estimadas.

### 🔵 SESIÓN 1 — Fundación y layout
**Fase 0 — Setup**
Next.js 15 + TS + Tailwind + next-intl + estructura de carpetas + design tokens
(fuentes y colores extraídos del sitio real) + `messages/en.json` y `es.json` base.
**→ commit:** `chore: project setup + i18n scaffolding`

**Fase 1 — Layout global**
TopBar, Navbar (dropdown "Our Team" + toggle EN/ES), Footer, NewsletterModal.
**→ commit:** `feat: global layout (topbar, navbar, footer, modal)`

### 🟢 SESIÓN 2 — Home y listados
**Fase 2 — Home**
Hero (+ variante mobile), WhoWeAre, Stats, TestimonialsCarousel, SalesStories,
ContactSection. Todo con texto i18n.
**→ commit:** `feat: home page (all sections)`

**Fase 3 — Houses**
Capa de datos `data/listings.ts` + PropertyCard + ListingsGrid + hero de la página.
**→ commit:** `feat: houses listings page (static data)`

### 🟣 SESIÓN 3 — Equipo, contacto, pulido y deploy
**Fase 4 — Equipo + Contacto**
Template `team/[slug]` + 4 perfiles (extraer bios) + página `/contact-us`.
**→ commit:** `feat: team profiles + contact page`

**Fase 5 — Forms + SEO + responsive**
Wiring real de formularios (**confirmar destino primero**), metadata/OG por
página y locale, sitemap, favicon, pulido responsive y accesibilidad.
**→ commit:** `feat: form handling + seo + responsive polish`

**Fase 6 — Deploy + QA**
Deploy a Vercel, pruebas en preview, ajustes finales, revisión bilingüe.
**→ commit:** `chore: production deploy + QA fixes`

### 🔴 SESIÓN 4 — UI polish + nuevas páginas (en curso)
> Pendiente de completar antes del deploy.

**Mini-Fase 6a — Home UI polish**
- Hero: fondo `Hero_Home_Background.webp`, layout horizontal (texto izq / portrait der),
  portrait con aspect ratio horizontal para ver a todos los agentes, overlay gradiente.
- Eliminar skip-to-content link del layout (era poco intuitivo para el cliente).
- `WhoWeAre` — avatar placeholder (círculo con inicial) en cada tarjeta de agente.
- `Stats` — compacto + animación count-up con IntersectionObserver (client component).
- `TestimonialsCarousel` — avatar más grande, quote más compacto, más personalidad.
- `ContactSection` — patrón de puntos SVG sobre el fondo navy.
- `SalesStories` — bordes más redondeados.
- Global: bordes redondeados en todos los bloques (`rounded-2xl` en cards,
  `rounded-xl` en botones, `rounded-lg` en inputs).
**→ commit:** `feat: home ui polish (hero, stats, testimonials, rounded)`

**Mini-Fase 6b — Houses detail page**
- Extender tipo `Listing` con `description`, `features[]`, `gallery[]`, `status`,
  `neighborhood`, `yearBuilt`, `garageSpaces`, `lotSqft`.
- Componente `PropertyGallery` (client) con thumbnails + lightbox modal al hacer clic.
- Nueva ruta `/[locale]/houses/[id]/page.tsx`: hero con info + galería, descripción,
  features, floor plan placeholder, CTA (contactar / WhatsApp), related properties.
- `PropertyCard` → hace clic a la página de detalle; botón "Inquire" queda en detail.
- i18n `houses.detail.*` en EN/ES.
**→ commit:** `feat: property detail page with gallery lightbox`

**Mini-Fase 6c — Agent profile additions**
- Video placeholder en perfiles de agente (thumbnail + play, mismo patrón que
  SalesStories). Ubicado al inicio del hero de perfil.
- Sección "Free Resource" por agente: título, descripción y CTA a formulario.
- Nueva ruta `/[locale]/resources/[agentSlug]/page.tsx`: formulario multi-paso (3
  pasos: info personal → preguntas calificadoras → confirmación). Preguntas
  distintas por agente según su público objetivo. Envío al CRM ITMANO (channel ID
  pendiente de configurar por agente — se deja como `ITMANO_[SLUG]_CHANNEL_ID` env).
- Datos de resource por agente en `data/resources.ts`.
- i18n `resources.*` en EN/ES.
**→ commit:** `feat: agent video + free resource form pages`

**Mini-Fase 6d — Client check-in / lead status-update form**
- Nueva ruta `/[locale]/check-in`: formulario multi-paso tipo Typeform para
  clientes que ya están en contacto con el equipo, para que actualicen su estado
  (no está enlazada desde el nav — se comparte directo por los agentes, igual que
  `/resources/[slug]`). Layout centrado (sin banda hero navy), card blanca sobre
  fondo crema.
- Flujo: 1 pregunta a la vez con barra de progreso animada (`motion/react`,
  slide+fade entre pasos, dirección según avance/retroceso) — paso 0 = elegir
  Comprar/Vender (auto-avanza al elegir), pasos 1–5 = preguntas de calificación
  según la rama elegida (auto-avanzan al seleccionar opción), paso 6 = datos de
  contacto. Botón "Atrás" siempre disponible; cambiar de rama en el paso 0 borra
  las respuestas de la rama anterior.
- Preguntas de calificación (`data/checkIn.ts`) — **Comprar:** presupuesto,
  tiempo estimado de compra, tipo de propiedad, si ya trabaja con un agente,
  zona (VA/NC). **Vender:** tipo de propiedad, tiempo estimado de venta, valor
  estimado, si ya tiene un agente listando, ubicación de la propiedad.
- Paso final: nombre, apellido, correo y teléfono **obligatorios** (mensaje
  opcional); el input de teléfono muestra un prefijo fijo "+1" (extensión de
  EE. UU.) que se antepone al enviar. Validación con Zod (`lib/checkin-schema.ts`).
- CRM: nuevo canal ITMANO `chn_x5yxx15jt7wf` (mismo tipo "contact" + secreto
  compartido `CONTACT_WEBHOOK_SECRET` que ya usa Contáctanos — no uno nuevo).
  `lib/itmano.ts` ganó `submitCheckIn()` (+ helper interno `postContactWebhook`
  compartido con `submitContact()`) y `POST /api/check-in` reenvía con
  `form_answers[]` ({key, question, value, label}). Env var
  `ITMANO_CHECKIN_CHANNEL_ID` (default hardcodeado al canal de arriba) en
  `.env.example`. **Nota/asunción:** el CRM ofrece 3 formas de conectar este
  formulario (webhook Webflow, endpoint con secret, o intake público sin
  secret) — se eligió el endpoint con secret por reusar la arquitectura ya
  probada de Contáctanos; si los leads no llegan, verificar en el CRM si el
  canal espera el endpoint de intake público en su lugar.
- i18n `checkIn.*` + `meta.checkIn` en EN/ES. Agregada a `sitemap.ts`
  (prioridad baja, no es una página de descubrimiento).
**→ commit:** `feat: client check-in lead status-update form`

**Mini-Fase 6e — Newsletter (suscripción + archivo de ediciones)**
- Nueva ruta `/[locale]/newsletter`: banda navy con el formulario de suscripción
  (captación primero) + archivo de ediciones publicadas en **grilla uniforme**
  (2 columnas hasta `xl`, 3 desde ahí — con pocas ediciones, tres tarjetas
  estrechas parecen un estante vacío). Sin tarjeta destacada: un archivo es un
  estante de números, no una portada con nota principal.
- Nueva ruta `/[locale]/newsletter/[slug]`: `max-w-6xl` partido en **columna de
  artículo + aside pegajoso** (`lg:sticky`) con el formulario, que acompaña toda
  la lectura en vez de esperar después de las fuentes. La prosa mantiene una
  medida de 38rem y las **figuras** (placas de datos, imágenes, citas, avisos)
  ocupan el ancho completo de la columna y se salen del borde del texto: el
  espacio horizontal se lo quedan los números. Encabezado a ancho completo y
  fila de procedencia (publicado · datos al · nº de fuentes) bajo el dek.
- **Placas de datos:** en una edición real la mitad de los bloques son `stat` y
  llegan en rachas de 2 y 3, así que las consecutivas se agrupan en un solo panel
  (`sm:grid-cols-2`). Cada placa va: qué mide (versalitas) → el número (EB
  Garamond) → la variación, con la cita en la esquina. El paréntesis final del
  valor (`$415,000 (+5.1% interanual)`) se separa como segunda línea en vez de
  partir el titular a media frase; un valor largo baja de tamaño solo.
- El formulario tiene variante `stacked` (un campo por fila) para el aside, e
  ids por instancia (`useId`) porque la página y el modal pueden coexistir.
- **Suscripción → intake PÚBLICO de ITMANO** (canal `chn_aoad7icta5o2`):
  `POST /api/intake/<canal>/submit` **desde el navegador**. No lleva secreto — lo
  protegen el id no adivinable + honeypot + validación de schema — y `next.config.ts`
  ya reescribe `/api/intake/*` al CRM, así que la llamada sale **first-party** (sin
  CORS, sin bloqueadores). Es el mismo camino que usa el archivo alojado del propio
  CRM; **no** se creó una route handler interna (eso es para el webhook con secreto
  de Contáctanos y /check-in, que sí necesita servidor).
  Campos: `first_name`, `email`, `language`, `consent_text`, `source_url`,
  `visitor_id`, `edition_id?`, `website` (honeypot vacío).
- **`consent_text` es obligatorio** en un canal de tipo newsletter: sin él el CRM
  responde 400 `"Falta el consentimiento"` (RGPD art. 7.1 — hay que poder demostrar
  el consentimiento, y eso no se añade a posteriori). Se manda **la frase exacta que
  se ve junto a la casilla** (`newsletter.form.consent` en EN/ES), nunca un texto
  genérico escrito en el código: si se cambia el copy, cambia la prueba.
- **Ediciones ← Supabase del CRM** (`lib/newsletter.ts`, anon key, misma base que
  los listados): `tenant_id = tenant-aj`, `status = published`, **lista de columnas
  explícita** (`select("*")` da 401: el acceso anon está acotado por columna). Los
  borradores y lo degradado por facturación no existen para `anon`, no hay que
  filtrarlos. `category` **no** está concedida a anon — no se puede mostrar ni
  filtrar desde la web (cambio de grant del lado del CRM).
- El cuerpo se guarda como **bloques** (`heading`, `paragraph`, `list`, `image`,
  `quote`, `callout`, `stat`), nunca HTML: `EditionContent.tsx` los renderiza como
  React — **cero `dangerouslySetInnerHTML`** — y los `sourceIds` se pintan como
  marcas `[1]` enlazadas a la lista de fuentes.
- Idiomas: una edición puede tener variantes que comparten `translation_group_id`.
  `editionsForLocale()` muestra **una por grupo**, prefiriendo la del idioma del
  visitante y cayendo a la más reciente — una edición sólo en español se le sigue
  mostrando a un lector en inglés (un archivo vacío no sirve a nadie).
- **Medición:** `<ItmanoBeacon>` con el canal de newsletter en el archivo, y
  `EditionViewBeacon` en cada edición (`POST /api/newsletters/view`, `text/plain` +
  `keepalive`). Nuevo rewrite `/api/newsletters/*` → CRM en `next.config.ts`, por
  la misma razón first-party.
- **NewsletterModal cableado de verdad**: era un formulario falso ("sign-up isn't
  live yet"); ahora usa el mismo `NewsletterSubscribeForm` y enlaza al archivo.
  Se retiró la promesa de la "guía gratis" del copy (el canal da de alta a un
  suscriptor, no envía esa guía).
- Enlaces en **Navbar** (desktop + móvil) y **Footer**; `/newsletter` y cada
  edición publicada en `sitemap.ts`. ISR de 5 min en ambas rutas (el CRM no puede
  purgar la caché de este sitio). Env `NEXT_PUBLIC_ITMANO_NEWSLETTER_CHANNEL_ID`.
**→ commit:** `feat: newsletter page + edition archive from the CRM`

**Mini-Fase 6f — Tours 3D y multimedia en la ficha de propiedad**
- El CRM ganó la columna `properties.web_embeds` (jsonb, migración 113 del CRM):
  `[{url, provider, title, placement}]`. Guarda **sólo la url**, nunca el `<iframe>`
  que pega el agente — pintar ese HTML obligaría a un `dangerouslySetInnerHTML` en
  una página pública con la marca del cliente, y eso convierte a cualquiera que
  pueda editar una propiedad en alguien capaz de inyectar `<script>`.
- `lib/property-embeds.ts` (nuevo) es el **espejo de lectura** de
  `src/lib/services/property-embeds.ts` del CRM: revalida cada url contra la lista
  blanca de hosts (Zillow view-imx, Matterport /show, iGuide, YouTube, Vimeo,
  Google Maps /maps/embed) y normaliza (watch→embed, etc.). Se revalida aquí
  aunque el CRM ya lo haya hecho: es una base de otro producto y una url con un
  host inesperado no debe acabar en un iframe de esta web. También acepta el
  snippet `<iframe …>` completo por si la fila se editó a mano — de él sólo saca
  el `src`, que pasa por la misma lista blanca. Lo que no pasa la validación se
  descarta en silencio en vez de tumbar la ficha.
- `Listing.embeds` + `web_embeds` en la lista explícita de columnas de
  `lib/listings.ts` (el grant por columna a `anon` ya viene hecho del CRM).
- `components/houses/PropertyEmbeds.tsx` (server component) pinta la sección con
  el mismo chrome que las demás de la ficha (`rounded-xl bg-white p-6 shadow-sm
  ring-1 ring-navy-900/5`, título display navy): iframe propio en caja 16/9 (4/3
  para mapas), `loading="lazy"`, badge del proveedor y enlace "Abrir en {proveedor}"
  — la salida de emergencia si el proveedor se niega a que lo embeban y el recuadro
  queda en blanco. No renderiza nada si no hay embeds de ese tipo.
- Colocación según el `placement` que elige el agente en el CRM: `tour` →
  **"Recorrido virtual"**, justo después de "Sobre esta casa"; `extra` →
  **"Video y multimedia"**, antes de "Plano de planta".
- i18n `houses.detail.tourTitle` / `mediaTitle` / `embedOpen` (EN/ES).
**→ commit:** `feat: 3d tour and media embeds on the property page`

**Mini-Fase 6g — Feel Good Social giveaway campaign**
- Nueva ruta `/[locale]/events/feel-good-social`, con contenido de campaña
  intencionalmente en inglés incluso si se llega desde el locale español.
- La ruta dejó de promocionar o registrar asistencia al evento: ahora es una
  entrada compacta a la rifa para personas que ya están allí. No muestra fecha,
  hora, lugar, actividades ni afirma premio, reglas o mecánica no suministrados.
- Dirección visual “gift ticket in hand”: una sola superficie blush/frambuesa,
  regalo SVG geométrico y formulario progresivo de dos pasos, optimizado primero
  para teléfono. Las transiciones usan easing exponencial, el retorno al formulario
  hace scroll suave y `prefers-reduced-motion` elimina el desplazamiento espacial.
- Nombre y email son obligatorios; apellido y teléfono opcionales. La intención
  `buy | sell | invest | raffle_only` abre preguntas opcionales de plazo, zona,
  financiamiento, presupuesto, agente, motivación o listado. Las respuestas usan
  exactamente las claves y códigos puntuables de ITMANO (`timeline`, `area`,
  `financing`, `budget_amount`, `agent_status`, `sell_motivation`, `listing_status`).
- Envía desde el navegador al intake público `chn_xk4qyhwgff6e` por el rewrite
  first-party `/api/intake/*`, con honeypot vacío, `language: en`, `source_url` y
  `form_answers[]`.
- Medición de vistas obligatoria mediante `<ItmanoBeacon>` y el mismo channel ID.
  Env var: `NEXT_PUBLIC_ITMANO_FEEL_GOOD_SOCIAL_CHANNEL_ID`.

**→ commit:** `feat: redesign feel good social as giveaway`

**Mini-Fase 6h — Gala Christmas Party: landing de sponsors**
- Nueva ruta `/[locale]/events/christmas-gala/sponsors`, **bilingüe EN/ES**, con la
  navbar y el footer del sitio. Estructura "propuesta en capítulos": hero (titular,
  datos del evento, CTAs y video vertical a todo el ancho de la segunda columna) →
  **cuenta regresiva en vivo**, compacta y centrada con ornamentos laterales → clientes, negocios
  locales y comunidades latinas → presencia de marca (canvas conceptual interactivo +
  grabamos/editamos/se proyecta) → paquetes (tarjetas en móvil, **tabla comparativa**
  en `lg` con la columna Gold enmarcada) → cómo funciona → FAQ → formulario.
- Hechos de la campaña en `data/christmasGala.ts` (fechas, venue, precios, tickets,
  beneficios). **Evento: sábado 5-dic-2026, 7–11 PM** (el flyer dice "Friday" por
  error — el 5-dic-2026 es sábado). **Cierre de sponsors: 28-nov-2026 23:59 ET.**
  Video producido por A&J (grabación + edición) incluido desde $750 (Bronze, Silver,
  Gold). **`spotsLeft` es un número de exhibición pedido por el cliente — no hay cupo
  real**; se cambia en ese archivo.
- Interacción: barra fija inferior con el reloj + "Aplicar" que aparece al pasar el
  hero y se esconde sobre los paquetes y el formulario; cualquier "Aplicar a <nivel>"
  preselecciona ese nivel en el formulario (evento `gala:select-tier`) y también
  `?tier=gold` en un link compartido. Nieve en canvas solo en el hero (se pausa fuera
  de pantalla y queda fija con `prefers-reduced-motion`).
- Formulario (`components/events/gala/SponsorForm.tsx`, RHF + Zod
  `lib/sponsor-schema.ts`): paquete, negocio, industria, web, nombre, apellido,
  email, teléfono (obligatorio — Adriana llama), video sí/no ($750+), premio de rifa,
  mensaje, honeypot `fax`. **No se cobra en línea**: Adriana contacta a cada sponsor y
  acuerdan la forma de pago. Después del cierre el formulario muestra un estado
  "cerrado" y la API responde 410.
- **Destino: NO ITMANO** (los sponsors son socios, no leads; mezclarlos ensuciaría el
  pipeline y el scoring). `POST /api/sponsors` → **Google Apps Script web app** que
  añade una fila a la hoja "Solicitudes" (con columnas de seguimiento: Estado, Pago,
  Logo, Video, Notas) y **envía un email a Adriana** con `replyTo` al sponsor. Script
  y pasos de instalación: `integrations/google-apps-script/sponsor-applications.gs`.
  El secreto viaja en el body (Apps Script no lee headers) y nunca llega al navegador.
  Env (solo servidor): `SPONSOR_SHEET_WEBHOOK_URL`, `SPONSOR_SHEET_SECRET`. Sin ellas
  la API responde 503 y el usuario ve el error (no se pierde en silencio).
- i18n `christmasGala.*` (EN/ES). Agregada a `sitemap.ts`.
- **Video de invitación vertical 9:16** (`components/events/gala/InvitationVideo.tsx`,
  server wrapper + `InvitationPlayer` cliente): video a todo el ancho de la columna derecha del hero, con marco
  dorado doble; en móvil se limita a 24rem. Play navideño accesible y controles
  nativos tras iniciar. `<video playsInline>` con `object-contain` (un clip que no sea
  exactamente 9:16 recibe barras, no se recorta el logo del sponsor). La fuente es
  `galaEvent.invitationVideo` en `data/christmasGala.ts` (`{ src, poster? }`); mientras
  sea `null` se ve el slate "Muy pronto" en la misma caja 9:16, así que el layout no
  se mueve al publicar el video. **El .mp4 no se commitea al repo**: se aloja en Vercel
  Blob (H.264 + AAC, 1080×1920, 30 fps, ~3–4 Mbps, ≲30 MB) y se pega la URL absoluta en
  ese archivo. **Video publicado (2026-10-13):** `Final_Sponsor_2.mp4` en el Blob público
  del proyecto (1080×1920, 59 s, `moov` al inicio) con poster
  `public/images/events/christmas-gala-invitation-poster.webp` (fotograma a 3 s). Con
  poster el `<video>` usa `preload="none"`: la página no descarga nada del video hasta que
  alguien pulsa play (la salida de Blob se paga por visita). Se publica la versión web
  `Final_Sponsor_2_web.mp4` (27.9 MB, 3.8 Mbps, 30 fps); el original de 284 MB (38 Mbps,
  60 fps) sigue en el Blob pero ya no se referencia.
- **Tarjeta al compartir el link:** imagen 1200×630 por idioma
  (`public/images/events/christmas-gala-sponsors-og-{en,es}.jpg`): invitación crema,
  borde verde nocturno, marco dorado, pino y esferas; título, fecha, horario, recinto
  y cierre de patrocinio + `og:title`/`og:description` propios
  (`christmasGala.meta.share*`). URL absoluta al dominio de producción (WhatsApp ignora
  las relativas), así que en un preview de Vercel la imagen sólo aparece tras desplegar a
  producción. Generador: `scripts/og/christmas-gala-sponsors.py` (Pillow + fontTools + Brotli,
  dibujo vectorial a 3× → JPEG, fuentes EB Garamond/Montserrat de `.next`).
  Copy en `christmasGala.meta.invitation` EN/ES; URL con versión para actualizar
  caché de imagen. Regenerar después de un build si cambian los datos o el copy.
**→ commit:** `feat: christmas gala sponsor landing page`

**Mini-Fase 6h.1 — RSVP privado de invitados de Navidad (2026-10-20)**
- Ruta `/[locale]/events/christmas-gala`, ES/EN; entrada gratuita, solo adultos,
  vestimenta Formal/Gala y sin fecha límite de RSVP, confirmado por el usuario.
  No modifica la captación de sponsors ni reutiliza su video comercial.
- **Disponibilidad (2026-10-29):** límite confirmado de 100 personas; contador
  visible bajo los detalles con 43/100 puestos ocupados (actualizado el
  2026-11-28; antes 11/100). Valores en
  `galaEvent.guestCapacity` y `guestSpotsAvailable`, actualización manual sin
  sincronización con el CRM. Copy EN/ES, tipografía y dorado existentes;
  vestimenta «Formal/Gala» / «Formal/Gala attire».
- **Representación de cupos (2026-10-29):** «11/100 puestos ocupados» con
  números de vidrio hueco SVG, reflejos blancos y filamentos interiores separados,
  siguiendo la referencia de bombillas de vidrio del usuario; sustituye los puntos
  LED iniciales. `OccupancyLights` se renderiza en
  servidor con resumen accesible EN/ES. Color proporcional mediante hue HSL:
  120° verde al 0 %, 60° amarillo al 50 %, 0° rojo al 100 %. Reemplaza la cuadrícula
  de casillas; conserva el enlace al formulario, sin texto visible de espacios
  disponibles. Ancho fluido en móvil, sin animación.
- Invitación editorial verde nocturno/crema, marco dorado y `HolidaySprig`;
  nieve en canvas vía `next/dynamic` (estática con movimiento reducido), iconos
  lucide-react y `LazyMotion` para botón y confirmación. Tokens globales intactos.
- **Layout ajustado el 2026-10-20:** horizontal a todo el ancho, dos columnas
  sin límite exterior y altura mínima de viewport; nav, topbar y footer ocultos
  solo cuando existe `.gala-rsvp`, mediante selectores `body:has()`. Selector EN/ES
  independiente. En teléfono, invitación compacta y formulario en tarjeta blanca
  dentro de la superficie verde continua; horizontal conserva su columna crema
  completa. Nombres en dos columnas, inputs de al menos 44 px.
  QA adicional ES/EN a 1920×1080 y 844×390, además de los tamaños habituales;
  sin overflow, RSVP simulado y cambio de idioma correctos, sponsors conserva
  su navegación/footer. TypeScript y ESLint focalizado pasan.
- **Invitación móvil y OG (2026-10-20):** logo enlaza explícitamente a `/`.
  Datos organizados como invitación: fecha/horario/lugar en una sola fila,
  nombre del lugar enlazado al mapa (44 px) y textos de adultos/vestimenta
  Formal/Gala con iconos. Continúa el fondo verde alrededor de la tarjeta del form.
  OG/Twitter propios EN/ES, JPEG 1200×630 (~188/187 KB), URL absoluta versionada;
  crema con marcos dorados, pinos, esferas y logo original, copy de invitados sin
  precios ni cierre de patrocinio. `galaRsvp.share.*` / `meta.imageAlt` guardan el copy.
  Regenerar: `python scripts/og/christmas-gala-sponsors.py --audience rsvp`
  (sin argumento conserva sponsors; requiere fuentes del build y Pillow/fontTools/
  Brotli). Arte de código que reutiliza el generador existente, sin imagen generada.
  Verificados visualmente ambos JPEG y ES/EN desktop/móvil; TypeScript, ESLint y
  build completo pasan. El preview social público requiere publicar los assets.
- **Experiencia de apertura (2026-10-20):** primero aparece un sobre navideño
  que cubre el viewport (papel crema, pliegues, pino, sello vino/dorado A&J).
  `RsvpEnvelope` usa `LazyMotion` para desprender el sello, abrir la solapa en 3D,
  extraer una capa de carta y deslizar el sobre hacia abajo antes de revelar
  la invitación (~1.5 s); el botón nativo funciona por toque/clic/Enter/Espacio, bloquea
  dobles activaciones y pasa el foco al titular. `prefers-reduced-motion` elimina
  el giro y usa fundido breve. No guarda estado ni añade cookies; recargar vuelve
  a mostrar el sobre. Logo a `/` y selector EN/ES también en la portada.
- **Orden actual:** introducción → fecha/horario/lugar → formulario. Los datos
  quedan libres, centrados y sin borde/fondo envolvente; adultos y vestimenta
  Formal/Gala son textos sin apariencia de botones. En móvil, el formulario es
  una tarjeta blanca con padding 2.25rem × 1.5rem y radio 1rem dentro del fondo
  verde azulado. Horizontal recupera la columna crema de ancho completo, sin la
  tarjeta inset agregada después; título/subtítulo del form a la izquierda en
  horizontal y centrados en móvil.
  Desktop conserva los datos a la izquierda y el form a la derecha. Sin JavaScript se muestran los
  datos y un aviso para activarlo; el form permanece oculto para evitar un envío
  nativo accidental. Todos los nuevos textos viven en `galaRsvp.envelope.*` EN/ES.
- **Textura y detalles (2026-10-21):** grano de papel SVG de 256px con ruido
  determinista y repetible (`public/images/events/christmas-gala-paper-grain.svg`),
  superpuesto a pliegues y carta interior. Fecha, horario y lugar en la misma fila
  también en móvil; dirección debajo del nombre del recinto en su misma columna.
  Se elimina «Cómo llegar» y el nombre del
  recinto abre el mapa. Durante la extracción, el contenido ya está detrás pero
  permanece inert/aria-hidden; se libera el scroll y se enfoca el titular al final.
  Movimiento reducido omite giro, extracción y desplazamiento. Sin cambios al CRM.
- **QA de apertura:** ES/EN a 1440×900, 390×844 y 844×390; portada sin scroll,
  apertura, foco, orden móvil, tarjeta blanca, sin overflow ni errores de
  hidratación. Teclado y movimiento reducido pasan; RSVP simulado de 2 asistentes
  y fallback sin JavaScript verificados. Build, TypeScript y ESLint pasan.
- `RsvpForm` usa RHF + Zod (`lib/gala-rsvp.ts`): nombre obligatorio, apellido
  opcional, correo obligatorio, teléfono opcional y selector de 0/1 acompañantes.
  Máximo 2 asistentes por registro; no se piden datos del acompañante.
- Navegador → `/api/intake/chn_aylnf8qdyyhz/submit`, con honeypot `website` vacío,
  idioma y `source_url`. `form_answers` incluye `extra_guests` (0/1) y
  `total_attendees` (1/2), preguntas y etiquetas localizadas. Son claves propias
  admitidas por el contrato aportado, sin scoring ni preguntas inmobiliarias.
- Sin casilla ni campos de consentimiento publicitario por instrucción expresa:
  datos para gestionar participación en el evento, sin prometer correos automáticos.
  Solo una respuesta `ok: true` y `created` confirma el registro; `already_submitted`
  muestra estado específico sin afirmar que cambió el número de asistentes.
  Error/timeout conserva campos y permite reintento; bloqueo de envío concurrente.
- `ItmanoBeacon` usa `/intake.js` con el mismo canal y rewrites ya existentes;
  no hay nuevas variables de entorno ni secretos. Noindex/nofollow, fuera del nav
  y sitemap: privada por distribución del enlace, sin autenticación de invitados.
- Pruebas de esquema/payload en `gala-rsvp.test.ts`; QA con CRM interceptado,
  sin crear leads reales. La subida del contador en el panel CRM requiere revisión
  del equipo después de publicar.
- **Verificado:** TypeScript, ESLint focalizado, 3 pruebas node:test y build de
  producción completo (55 páginas). Navegador ES/EN a 1440×900 y 390×844, sin
  overflow horizontal ni errores de hidratación; validación, confirmación solo/con
  acompañante, duplicado, error con datos conservados, cambio de idioma en la
  misma ruta y nieve estática con movimiento reducido. `/intake.js` devuelve
  JavaScript y `window.itmano` existe. Envíos de QA interceptados localmente.

**Mini-Fase 6h.2 — Winter Gala: video y galería para asistentes (2026-12-22)**
- El evento se llamó **"Winter Gala"** (letrero, fondo de fotos y video), no "Gala
  Christmas Party"; la página usa ese nombre y la paleta real de la fiesta (azul
  noche, azul hielo, plata, dorado), aislada en `winter-gala.css`.
- **Datos:** `src/data/winterGala.ts` (capítulos, 52 destacadas, sponsors, guías) y
  `winterGalaPhotos.json` (282 fotos: medidas + miniatura borrosa). Los números son los
  del fotógrafo. Prueba: `winterGala.test.ts`.
- **Medios en Vercel Blob** (`ajrealestategroup-blob`, carpeta `events/winter-gala/`:
  `video/`, `photos/{id}-{640,1600}.webp`, `photos/{id}-2400.jpg`, `email/`). Ya van
  optimizados: se usa `<img srcset>` y no el optimizador de Next. Sin EXIF. Los
  originales (3.4 GB) no se suben ni se commitean. Para ver la página con archivos
  locales: `NEXT_PUBLIC_WINTER_GALA_MEDIA_BASE=http://127.0.0.1:3199`.
- **Concepto (rediseño del 2026-12-22):** el logo de A&J es una casa con ventana de
  arco. `ArrivalCover` muestra esa casa de noche (`GalaHouse`, HTML/SVG). Detrás del
  cristal escarchado gira una rueda con 11 fotos de la fiesta y el primer cuadro del
  video (`wheelPhotos`, motor en
  `frost-wheel.ts`: un solo canvas y un solo bucle; su geometría se repite en
  `cover.css`). Se limpia el cristal con el dedo, la rueda da una última vuelta, se
  detiene en ese cuadro, la ventana se abre y la cámara entra a la portada. Se ve una vez por sesión (`sessionStorage`), se salta con `#ancla` o `?foto=`
  (`arrival.ts`) y "Volver a entrar" la repite. El cierre vuelve a la casa desde afuera.
- **Portada = el video** (`HeroVideo.tsx`, decisión del usuario del 2026-12-23; los agentes
  van en el capítulo Anfitriones): un avance mudo de 12 s en bucle
  (`video/winter-gala-teaser.mp4`, 2.8 MB, sin textos ni pantallas divididas; empieza en el
  cuadro del poster) y, al tocarlo, el video completo con sonido en el mismo lugar. El
  completo no se descarga antes. Sin avance con movimiento reducido o ahorro de datos.
  Mientras se ve, "Cerrar video" y "Ver las fotos" siempre están a la vista (y Esc).
- **Anfitriones:** la foto grande es la 161, con los cuatro agentes (Adriana, John, Melany y
  Viviane, confirmado por el usuario).
- **Una idea por capítulo** (`Scenes.tsx`, `scenes.css`): `Prints` (fotos que caen a la
  mesa), `PhotoBooth` (los retratos comparten encuadre: el árbol queda y la gente cambia),
  `Drapes` (cortinas), `LongTable` (recorrido lateral), `WrappedGifts` (paquetes a cuadros
  como los de la rifa) y `DanceFloor` (dos filas que se cruzan al bajar). `Letter`: la
  carta sale del sobre del RSVP. Todo tiene versión quieta con movimiento reducido.
- **Visor** (`PhotoGallery.tsx`): la foto crece desde su sitio (View Transitions), tira de
  miniaturas, pase automático, teclado, deslizar, corazón, descargar y compartir.
  Favoritas en `localStorage` (`favorites.ts`), con filtro y descarga conjunta. Las
  miniaturas salen de una sola hoja (`thumbs.webp`, orden del manifiesto, 16 por fila):
  **si cambia el manifiesto hay que regenerarla**. `GalaDock`: Video, Fotos y Regalo.
- **Tarjeta de regalo** (`GiftStudio`, `lib/gala-gift.ts` + pruebas): reseña → nombres,
  mensaje y diseño → WhatsApp, correo, enlace o imagen (`gift-image.ts`, canvas local).
  Los pasos ya visitados se pueden volver a abrir sin perder lo escrito.
  El amigo la desenvuelve en `/events/winter-gala/gift`. Los nombres viajan **después
  del `#`**: nunca llegan al servidor. `LocaleSwitcher` conserva el `#`.
  - **La reseña se pide primero, pero no es obligatoria**, y el texto lo dice. Google
    prohíbe dar algo a cambio de reseñas: no convertirla en requisito.
  - El regalo es para el amigo; quien lo envía no recibe nada. No convertirlo en premio por
    recomendación. `showGiftSection = false` publica sin la sección.
- **Sponsors:** los seis de `sponsors` en `winterGala.ts`, en etiquetas colgantes.
- Tarjetas sociales: `python scripts/og/winter-gala.py <124-2400.jpg>` (página y regalo) o sin
  argumento (solo regalo). El enlace de regalo muestra una tarjeta con lazo saliendo de su sobre,
  dibujada con Chrome/Edge desde `scripts/og/winter-gala-gift.html`. Si cambia la imagen, subir
  `version` en `metadata.ts`: WhatsApp la recuerda por dirección.
- **Correo a los asistentes:** ITMANO solo envía texto (escapa el HTML), con emojis,
  `{{customer_name}}`, enlaces automáticos, baja y dirección postal. No prepararlo en HTML.
**→ commit:** `feat: winter gala recap page with video and photo gallery`

**Mini-Fase 6i — Good For Her Giveaway (evento de Melany)**
- **Historia:** nació como un quiz "Home Wellness Check" (6 preguntas + 4 pilares +
  estimación FHA) y el 2026-10-09 se convirtió en un **giveaway**: se eliminó TODO el
  quiz y queda solo el formulario de datos personales. Ruta final
  `/[locale]/giveaway`; `/en|es/wellness` redirige (302 en `next.config.ts`) para no
  romper enlaces ya compartidos (`/wellness` → `/en/giveaway`, el `?src=` se conserva).
- **Página:** un encabezado con el logo y el toggle EN/ES, una ilustración SVG de
  regalos (`GiftArt`: regalo rosa grande con listón dorado + dos pequeños, destellos y
  confeti), el título **"Enter the Good For Her Giveaway by Melany Valencia"** (ES:
  "Participa en el Giveaway Good For Her de Melany Valencia"; `hero.heading` lleva
  `<em>` y se lee crudo porque ICU lo trataría como etiqueta rica), una descripción
  corta y el formulario con forma de **boleto de rifa** (muescas laterales con
  `mask` + línea perforada). Al enviar, el boleto se reemplaza por "You're in, {name}!"
  y sale una ráfaga de confeti. Oculta TopBar/Navbar/Footer (patrón `:has()`).
- **Formulario:** nombre y correo obligatorios (el correo lo exige el contrato del
  CRM), celular opcional (+1, 10 dígitos si se escribe), casilla de consentimiento
  obligatoria sin premarcar, honeypot `website`. **Sin preguntas, sin preferencias de
  contacto y sin ningún mensaje de texto/WhatsApp.**
- **Términos cortos (solo correo):** "Acepto recibir correos ocasionales de A&J Real
  Estate Group con noticias y novedades (sin publicidad). Puedo cancelar la
  suscripción cuando quiera." (`giveaway.form.consent`). Se guarda como respuesta
  `email_news_consent` con la frase exacta como `label` y
  `yes|v<versión>|<idioma>|<timestamp>` como `value` (`giveawayConfig.consentVersion`;
  subirla si cambia el copy). No se afirma premio, reglas ni mecánica de sorteo.
- **CRM = ITMANO** (intake público, first-party por el rewrite `/api/intake/*`, sin
  secreto): `lib/giveaway/crm.ts` arma `first_name`, `last_name?`, `email`, `phone?`
  (`+1 xxx xxx xxxx`), `language` (idioma activo), `source_url`, honeypot vacío y
  `form_answers` (`email_news_consent`, `lead_magnet`). Sin `intent`: es un lead de
  evento (suma el `event_submission` del CRM). **Resiliencia:** la confirmación se
  muestra al instante y el envío va en segundo plano; si falla la red se guarda en
  `localStorage` (`ajreg.giveaway.pending.v1`) y se reintenta (2/5/15/45/120 s, máx. 5)
  y al volver `online`; mismo email = mismo lead en el CRM (sin duplicados).
- **Medición:** `<ItmanoBeacon channelPublicId="chn_tg9y844y2ef4">` (script local
  `/intake.js`); eventos `lm_*` por `lib/giveaway/track.ts` (dataLayer si existe).
  Env `NEXT_PUBLIC_ITMANO_GIVEAWAY_CHANNEL_ID`.
- **Diseño "peony bloom"** (blush/durazno/lavanda sobre crema A&J, tinta navy, acento
  rosa palo `#a8405c`, destellos dorados) y **librerías:** `@tsparticles/react` +
  `@tsparticles/slim` (pétalos cayendo; chunk aparte con `next/dynamic`, se monta con
  `requestIdleCallback` y NO se carga con `prefers-reduced-motion` ni `saveData`),
  `canvas-confetti` (`disableForReducedMotion`) y `motion` con `LazyMotion` (entrada
  de secciones y píldora del toggle de idioma). Animaciones CSS del regalo y destellos
  se apagan con movimiento reducido.
- **Idioma:** las dos lenguas viajan al cliente y el toggle cambia sin navegar.
  Prioridad: `?lang=` → `sessionStorage` → locale de la ruta. `?src=` se sanea y por
  defecto es `melany-event-2026-10-09`.
- `lib/affordability.ts` (FHA: precio ↔ pago mensual ↔ efectivo necesario, con
  `affordabilityConfig` y tests en `affordability.test.ts`) **se conserva sin uso**
  para el lead magnet `/hogar` de Adriana. Pendiente: actualizar `rate30` con el PMMS
  semanal cuando se use.
- Config: dominio `ajrealestateva.com` (QR → `https://ajrealestateva.com/giveaway?src=melany-event-2026-10-09`;
  **QR lo genera el usuario**).
**→ commit:** `feat: turn the wellness check into the good for her giveaway`

**Mini-Fase 6j — Calculadora familiar `/hogar` (lead magnet de Adriana)**
- Nueva ruta `/[locale]/hogar` (`/hogar?src=…` → `/es/hogar`, por un `redirects()` de
  `next.config.ts` que corre antes del proxy de idioma: el público es hispano, así que
  el español es el default aunque el teléfono esté en inglés; `?lang=en` lo cambia).
  Bienvenida → 4 preguntas (stepper de personas 1–10; ingreso, deudas y ahorro con
  prefijo `$` y chips) → formulario → resultado. Mismo patrón móvil que `/wellness`
  (375 px, botón principal `sticky` con `safe-area-inset-bottom`, áreas ≥ 48 px,
  inputs a 16 px, toggle ES/EN **sin navegar**, oculta TopBar/Navbar/Footer con `:has()`).
- **Motor** (`lib/hogar/engine.ts`, puro, 7 tests): reutiliza **`lib/affordability.ts`**
  (mismo modelo FHA/tasa/impuestos que `/wellness`; ahí viven todos los parámetros) y
  solo añade las bandas de pago por DTI — Tranquilo `min(25 %, 36 % − deudas)`, Cómodo
  `min(28 %, 36 % − deudas)`, Máximo `min(31 %, 43 % − deudas)` —, el efectivo
  necesario sobre el precio **ya redondeado** (hacia abajo a $5k), los dormitorios
  guía por tamaño de hogar (sin recomendar zonas: Fair Housing) y los próximos pasos
  (máx. 3). Fixture del brief (6000/400/15000/4 personas) → $185k · **$205k** · $230k,
  efectivo $13,325. Caso "ajustado" (banda cómoda < `MIN_MEANINGFUL_PRICE` = $50k o ≤ 0):
  nunca se muestra "$0"; sale el mensaje de plan con Adriana y **no** se manda
  `budget_amount` ni cifras de efectivo.
- **CRM = ITMANO, no Supabase** (el brief original hablaba de insertar en Supabase +
  scoring propio + notificación; el canal de evento del CRM ya asigna, puntúa y avisa).
  `lib/hogar/crm.ts` arma el contrato: `intent: "buy"` (activa el fit), `timeline` con
  los códigos del CRM, `budget_amount` = precio cómodo calculado, más `household_size`,
  `monthly_income`, `monthly_debts`, `savings`, `affordability_range`, `cash_needed`,
  `cash_gap`, `bedrooms_suggested`, `preferred_language`, `source_detail` (el `?src=`),
  `email_news_consent` (frase exacta + versión + idioma + timestamp) y `lead_magnet`.
  **No se manda `area`** (el brief no pregunta zona; sin ella el CRM deja `geo_fit` sin
  determinar, no resta puntos). **No se manda `financing`** (no se pregunta).
- **El correo es obligatorio** (el CRM exige `first_name` + `email`; el brief lo tenía
  opcional). **Términos cortos, solo correo:** "Acepto recibir correos ocasionales de
  A&J Real Estate Group con noticias e información útil sobre vivienda, sin publicidad.
  Puedo cancelar cuando quiera." (`hogar.form.consent`, versión `2026-10-09` en
  `hogarConfig.consentVersion`; subirla si cambia el copy). El equipo **no enviará
  texto, WhatsApp ni llamadas**: por eso el celular es **opcional** (solo se manda si
  se escribe y es válido) y el copy ya no promete que Adriana escribirá. El botón
  "Hablar con Adriana por WhatsApp" del resultado sigue (lo inicia la familia).
- **Resiliencia** (`lib/hogar/intake.ts`, módulo propio con su cola
  `ajreg.hogar.pending.v1`): el resultado se muestra al instante; el envío va en
  segundo plano y, si falla, se guarda y reintenta (2/5/15/45/120 s, máx. 5, y al
  volver `online`). Mismo email = mismo lead en el CRM. Honeypot `website`.
  `lib/hogar/` y `components/hogar/` **no importan** nada de `/wellness` salvo
  `wellnessConfig.brokerage` (un solo nombre legal para todos los lead magnets),
  `EqualHousingMark` y `track.ts`: los dos lead magnets se despliegan y cambian por
  separado.
- **Medición:** `<ItmanoBeacon channelPublicId="chn_qsf1vrmg8tsc">` (script local
  `/intake.js`, rewrite ya existente). Eventos `lm_*` por `lib/wellness/track.ts`
  con `agent: "adriana"` y el `src`.
- Config en `lib/hogar/config.ts` (canal, `defaultSrc` = `adriana-evento-familiar-2026-10-11`,
  WhatsApp de Adriana +1 407 715 9052, versión de consentimiento). Env
  `NEXT_PUBLIC_ITMANO_HOGAR_CHANNEL_ID`. i18n `hogar.*` (EN/ES).
- **Diseño "rótulo de feria bajo la carpa"** (rediseño 2026-10-09; el primero se
  juzgó feo y ordinario para un evento de familias latinas). El mundo visual es de
  campaña y **no** toca los tokens globales (ver `.impeccable/surfaces/` → contrato
  de dirección): campo **amarillo cempasúchil** `#f7b500` con tinta navy A&J, rosa
  mexicano `#c8185f` para acciones y elecciones, turquesa `#0a7a76` de apoyo y
  tableros crema con marco de filete navy. **Bowlby One** (solo esta ruta, vía
  `next/font`, `components/hogar/fonts.ts`) como voz de rotulista para titulares y el
  precio; Montserrat para todo lo legible. Arte propio en `HogarArt.tsx`: toldo a
  rayas con festón (tile SVG repetido), **banderines de papel picado como medidor de
  progreso** (5 banderas, accesible como `progressbar`), ilustración de la casita, y
  personitas que cuentan el hogar. El resultado es un **letrero que cuelga y se
  balancea**, con el precio pintado (cuenta hacia arriba) y **tres etiquetas
  colgantes** (Tranquilo/Cómodo/Máximo).
  **Bibliotecas:** `@tsparticles/slim` (`PapelParticles.tsx`, confeti de papel a la
  deriva, chunk aparte con `next/dynamic`, se monta con `requestIdleCallback` y no se
  carga con `prefers-reduced-motion` ni `saveData`), `canvas-confetti`
  (`celebrate.ts`, una ráfaga al colgar el letrero; `disableForReducedMotion`) y
  `motion` con `LazyMotion` (personitas, cuenta del precio). Cero dependencias nuevas
  (ya estaban por el giveaway).
- **PENDIENTE:** (1) nombre legal del brokerage (`wellnessConfig.brokerage.legalName`,
  compartido; hoy muestra "A&J Real Estate Group"); (2) actualizar `rate30` en
  `lib/affordability.ts` con el PMMS semanal más reciente (afecta también a `/wellness`);
  (3) QR: lo genera el usuario — apuntar a
  `https://ajrealestateva.com/hogar?src=adriana-evento-familiar-2026-10-11`;
  (4) lead de prueba real de punta a punta (no se envió ninguno).
**→ commit:** `feat: family affordability calculator lead magnet (adriana event)`

---

## 🔧 CONVENCIONES

- **Commits:** Conventional Commits (`feat:`, `fix:`, `chore:`, `refactor:`,
  `docs:`). Mensajes claros y en inglés. **Pocos y significativos.**
- **Ramas:** una rama por fase (`fase-2-home`, etc.) si se usan PRs; si no, commits
  directos por fase. No micro-PRs.
- **Componentes:** Server Components por defecto; `"use client"` solo cuando se
  necesite interactividad (modal, carousel, toggle, forms).
- **Sin strings hardcodeados:** todo texto visible pasa por i18n.
- **Accesibilidad:** roles ARIA en modal/carousel, alt en imágenes, focus visible.

---

## ❓ DECISIONES ABIERTAS (confirmar antes de implementar)
- [x] **Destino de los formularios** → CRM externo **ITMANO** vía `POST` JSON.
      Solo se implementa el **formulario de Contáctanos**; el resto NO se cablea.
      Endpoint: `POST https://app.itmano.com/api/intake/<PUBLIC_ID>/submit`
      (Contacto → `chn_qv8uhxg9qizl`). Body: `first_name`, `last_name`,
      `email` (req), `phone` (opc), `language` (es|en|pt), `intent`
      (compra|vende|invierte), `form_answers[]`. Manejar éxito/duplicado.
- [x] **Locale por defecto** → `en` (routing `localePrefix: "always"`: `/en`, `/es`).
- [x] **Rol de Supabase** → fuente de datos de **listados** y **equipo** (lectura
      pública vía anon key + RLS). Los formularios NO van a Supabase (van al CRM).
- [x] **Fuentes reales** → **Montserrat** (principal) + **EB Garamond**
      (secundaria). Ya cargadas vía `next/font`.
- [x] **Paleta exacta (hex)** → confirmada y fijada como tokens en `globals.css`:
      `#102037` navy, `#597383` slate, `#49443e` taupe, `#fff7f5` crema,
      `#e9d8d0` blush, `#c7a260` gold (acento).
- [~] **Assets/imágenes reales** — parcial: `public/images/Logo.PNG` y
      `Team_Portrait_2.webp` ya están en el repo. Para lo que falte (testimonios,
      thumbnails de Sales Stories, contacto, etc.) se usará placeholder y se
      reportará en el chat.
- [ ] Lista definitiva de listados de propiedades (seed actual = 3 del sitio).
- [ ] Contenido/bios finales de cada miembro del equipo.
- [ ] ¿Agregar blog/recursos para SEO en una fase futura?

---

## 📒 CHANGELOG DEL PROYECTO

- **2026-12-23** — **Winter Gala: tarjeta de regalo al compartir y firma.** Nueva imagen EN/ES
  para el enlace de regalo y carta firmada «de parte de toda la familia A&J Real Estate Group».

- **2026-12-22** — **Winter Gala: página de video y fotos; RSVP cerrado.** Ver
  **Mini-Fase 6h.2**. `/events/winter-gala`, `/photos` y `/gift` EN/ES, y redirección 307
  desde la invitación. Llegada animada por la ventana, una escena por capítulo, favoritas
  y tarjeta de regalo para compartir. Verificado: build, TypeScript, ESLint, pruebas y
  navegador a 1440×900 y 390×844 con medios locales. **Medios publicados en
  Vercel Blob el 2026-12-23** (849 archivos; todos los enlaces comprobados y la página
  probada con ellos en la versión compilada).

- **2026-11-28** — **Ocupación de la gala: 43/100.** `guestSpotsAvailable` pasa de
  89 a 57 en `data/christmasGala.ts`; el contador del RSVP muestra 43 ocupados.

- **2026-10-29** — **Vestimenta y ocupación de la gala.** Vestimenta «Formal/Gala»
  en ES y «Formal/Gala attire» en EN. Contador «11/100 puestos ocupados» con
  números de vidrio SVG, reflejos y filamentos brillantes; color proporcional
  de verde (0 %) a rojo (100 %), pasando por amarillo. Límite de 100 personas y
  89 espacios disponibles configurados manualmente; sin sincronización con CRM.
  No muestra el texto «89 disponibles». Conserva el diseño, enlace al formulario
  y ancho fluido en móvil. QA ES/EN a 1440×900 y 390×844 sin overflow horizontal;
  TypeScript, ESLint focalizado y build final completos pasan. Sin leads de prueba.

- **2026-10-21** — **Ajuste exclusivo del RSVP horizontal.** Banner agrupado
  en una columna flex centrada para mantener el espacio natural entre titular,
  subtítulo y fecha/horario/lugar, sin que las filas de grid los separen. Encabezado
  del formulario restaurado a la izquierda. En vertical, el contenedor usa
  `display: contents` y conserva orden, espaciado y alineación centrada existentes.
  QA ES/EN a 1440×900 y 390×844, TypeScript y ESLint focalizado pasan; no se
  repitió build completo por este ajuste de presentación.

- **2026-10-21** — **RSVP listo para rama de entrega.** Nombre del recinto y
  dirección agrupados en la misma columna junto a fecha y horario. Apertura del
  sobre acelerada de ~2.5 a ~1.5 segundos manteniendo la secuencia física y la
  alternativa de movimiento reducido. Rama `codex/christmas-gala-rsvp` basada
  en `origin/main`, con toda la landing e integración de invitados en un solo commit.

- **2026-10-21** — **RSVP: apertura física del sobre y ajustes de presentación.**
  Sello desprendido → solapa en perspectiva → carta extraída → sobre hacia abajo;
  textura de papel SVG sobre todos los pliegues. Fecha/horario/lugar en una fila,
  nombre del recinto abre el mapa y sin botón «Cómo llegar». Se restaura la columna
  crema horizontal; tarjeta móvil con más padding y esquinas suaves, títulos
  centrados. QA ES/EN desktop/móvil/horizontal, TypeScript y ESLint pasan.

- **2026-10-20** — **Sobre navideño interactivo para abrir el RSVP.** Portada de
  pantalla completa con sello de cera A&J y apertura animada con Motion, accesible
  por teclado y adaptada a movimiento reducido. Datos del evento antes del form,
  libres de recuadro y centrados; formulario blanco dentro del fondo verde azulado
  en ambos formatos. EN/ES, logo a inicio, fallback sin JS y QA de apertura incluidos.

- **2026-10-20** — **RSVP: formulario antes de los detalles en móvil.** El bloque
  del evento sigue al formulario en el DOM y en teléfono; conserva la composición
  de dos columnas en desktop. Fecha, horario, lugar y mapa centrados; adultos y
  vestimenta semiformal como textos organizados, sin apariencia de botones.

- **2026-10-20** — **Invitación RSVP: datos agrupados y tarjeta social propia.**
  Logo lleva a `/`; fecha y horario comparten una fila, lugar y botón de mapa
  ocupan el ancho, y adultos/vestimenta quedan en una franja con iconos. Nuevos
  OG EN/ES 1200×630 para WhatsApp y otras redes, con arte navideño y copy de
  invitados. Generador existente ampliado con `--audience rsvp`, metadatos
  absolutos y versionados. Build, TypeScript, ESLint y QA responsive pasan.

- **2026-10-20** — **RSVP a todo el ancho y móvil integrado.** Eliminado el límite
  exterior; desktop aprovecha el viewport, y móvil une la invitación compacta al
  formulario sobre el mismo fondo verde. Nav/topbar/footer ocultos solo en RSVP,
  con selector EN/ES propio. Verificación visual ES/EN en desktop, móvil, pantalla
  ancha y teléfono horizontal; sin overflow ni cambios al flujo del CRM.

- **2026-10-20** — **RSVP privado para la Gala de Navidad.** Nueva landing EN/ES
  `/events/christmas-gala`, invitación gratuita para adultos y vestimenta semiformal.
  Formulario a ITMANO `chn_aylnf8qdyyhz`, sin preguntas inmobiliarias ni publicidad;
  registra 0/1 acompañantes y 1/2 asistentes totales. Confirmación automática,
  duplicado y error diferenciados, medición first-party, noindex y sin sitemap.
  Diseño navideño con pino, marco dorado, nieve y Motion; documentación y pruebas
  del contrato incluidas. Ver **Mini-Fase 6h.1**.

- **2026-10-14** — **OG navideño como invitación elegante.** Nuevas imágenes EN/ES
  1200×630 con tarjeta crema, marco dorado, fondo verde, ramas de pino y esferas
  vino/verde. Logo y tipografías de la marca; fecha, horario y lugar como protagonistas.
  El patrocinio desde $350 y el cierre permanecen en una línea final. Generador
  reproducible con Pillow y fuentes del build; copy localizado y alt actualizados.
  URL OG/Twitter versionada `invitation-20261014`. Arte original de código, sin
  imágenes generadas ni activos externos.

- **2026-10-14** — **Ajustes de medios y audiencia de sponsors.** Thumbnail nuevo
  aportado por el usuario, convertido a WebP 720×1280 (~81 KB); reproductor cliente
  con botón de play navideño, controles nativos tras iniciar y mensaje de error.
  Cuenta regresiva compacta sin estrella ni texto de fecha límite, con ramas de
  pino y ornamentos laterales. Solo tres grupos ilustrados: clientes de A&J,
  comunidades latinas y negocios locales. `Final_Sponsor_3.mp4` comprimido fuera
  del repo a `Final_Sponsor_3_web.mp4`: H.264/AAC, 720×1280, 30 fps, faststart,
  15.4 MB frente a 387 MB. **Publicado en Blob y conectado:** `invitationVideo.src`
  apunta a `Final_Sponsor_3_web.mp4`, URL compartida por el usuario y verificada
  (HTTP 200, `video/mp4`, 15,395,315 bytes).

- **2026-10-13** — **Rediseño de sponsors de la gala.** Video vertical a todo el ancho
  de la segunda columna; cuenta regresiva centrada como sección independiente.
  Audiencia EN/ES ampliada a negocios locales y comunidades latinas en hero, SEO,
  sección de audiencia y FAQ. `BrandShowcase` reemplaza `RoomPlan`: canvas conceptual
  interactivo (pantalla, mesa y comunidad), sin representar la distribución del
  recinto. Motion con LazyMotion y reduced-motion; estilos de campaña aislados en
  `gala.css`: verde nocturno, marco dorado, luces navideñas, jerarquía editorial y
  refinamientos de paquetes, proceso, FAQ y formulario.

> Registrar aquí **cada cambio mayor** con fecha. Lo más reciente arriba.

- **2026-10-13** — **`AGENTS.md` para Codex.** Guía operativa corta en la raíz (comandos
  que funcionan con el `&` de la ruta de Windows, verificación, mapa del código, i18n,
  destino de cada formulario, secretos, medios pesados en Vercel Blob, git). `CLAUDE.md`
  sigue siendo el documento maestro; ambos se mantienen al día.

- **2026-10-09** — **Rediseño de `/hogar` ("rótulo de feria bajo la carpa") + términos cortos solo correo.**
  Ver **Mini-Fase 6j**. Nueva identidad visual pensada para familias latinas en un evento
  (toldo a rayas, banderines de papel picado como progreso, letrero pintado que cuelga
  con el precio y etiquetas colgantes), con partículas (`@tsparticles/slim`), confeti
  (`canvas-confetti`) y `motion`. Los términos pasan a una sola frase: solo recibir
  correos de noticias, sin publicidad; el celular es opcional y se retiró toda promesa
  de WhatsApp/SMS (el consentimiento se guarda como `email_news_consent`, versión
  `2026-10-09`). **Verificado:** TypeScript, ESLint, 11 tests, `next build`
  (`/es/hogar` y `/en/hogar` prerenderizadas) y en el navegador a 375 px y 1280 px:
  flujo completo ES/EN, validación, cuerpo enviado sin teléfono y con el nuevo
  consentimiento, precio dentro del letrero y sin desborde horizontal. Encontrado y
  corregido en la inspección: las banderas se apilaban (el `transform` CSS pisaba el
  de posición SVG). **No se envió ningún lead real de prueba.**

- **2026-10-09** — **El quiz "Home Wellness Check" se convierte en el "Good For Her Giveaway" (`/giveaway`).**
  Ver **Mini-Fase 6i**. Se eliminó el quiz completo (preguntas, pilares, estimación,
  página de costos ocultos) y se dejó una sola pantalla: título, descripción corta,
  ilustración de regalos y un formulario-boleto (nombre, correo, celular opcional). Los
  términos ahora son una frase corta solo sobre recibir noticias por correo (sin
  publicidad, sin SMS/WhatsApp). Mismo canal ITMANO `chn_tg9y844y2ef4`, misma cola de
  reintento offline y mismo beacon. `/wellness` redirige a `/giveaway`.
  **Verificado:** TypeScript, ESLint, 5 tests de `affordability`, `next build` y en el
  navegador a 375 px (validación y foco, cuerpo enviado al contrato, estado de éxito,
  redirección con `?src=`). **No se envió ninguna participación real de prueba.**

- **2026-10-08** — **Lead magnet "Home Wellness Check" (`/wellness`) para el evento de Melany.**
  Ver **Mini-Fase 6i**. Quiz móvil bilingüe de 6 preguntas que termina en un
  resultado de 4 pilares (ahorro, crédito, tu número, claridad), 3 próximos pasos y
  una estimación orientativa; el lead va al canal de evento de ITMANO
  (`chn_tg9y844y2ef4`) con intake público first-party, honeypot, beacon de vistas
  y cola de reintento offline. Módulo reutilizable `lib/affordability.ts` (para
  `/hogar`). **Verificado:** TypeScript, ESLint, 13 tests del motor (fixtures A/B/C),
  y en el navegador a 375 px: flujo EN y ES completo, `?lang=`, validación y foco,
  cuerpo enviado al contrato, fallo de red → resultado visible + cola →
  reintento al volver `online` sin cola residual, `window.itmano` presente.
  El esquema del canal se comprobó con un POST inválido (400 solo por
  `first_name`/`email`, lo demás acepta); **no se envió ningún lead real de prueba**.

- **2026-10-12** — **Video de invitación vertical (9:16) en el hero de la landing de sponsors.**
  Ver **Mini-Fase 6h**. El placeholder horizontal 16:9 pasa a un marco portrait y el
  hero lee `galaEvent.invitationVideo`; sin URL sigue mostrando "Muy pronto".
  **Verificado:** tsc/eslint sobre los archivos tocados y render real en `next dev` con un
  clip 720×1280 de prueba (ratio 0.5625 exacto, sin scroll horizontal a 390px, cuenta
  regresiva dentro de 900px a 1440×900). **Pendiente (usuario):** subir el video a Vercel
  Blob y pegar la URL (y un poster 9:16 opcional) en `data/christmasGala.ts`.
  **Actualización 2026-10-13:** URL del Blob y poster ya conectados (verificado en
  `next dev`: 1080×1920, 59 s, reproduce, 0 peticiones a Blob al cargar la página) y
  luego `src` cambiado a la versión recomprimida de 27.9 MB (mismos bytes que el archivo
  local; ffprobe: 1080×1920, 30 fps, 3.76 Mbps). Se puede borrar del Blob el original.

- **2026-10-01** — **Landing de sponsors para la Gala Christmas Party (`/events/christmas-gala/sponsors`).**
  Ver **Mini-Fase 6h**. Página bilingüe para que negocios locales soliciten un paquete
  (Gold $2,000 · Silver $1,250 · Bronze $750 · Community $350), con cuenta regresiva al
  28-nov, tabla comparativa, sección del video producido por A&J desde $750 y formulario
  que preselecciona el paquete. Las solicitudes van a un **Google Sheet + email a
  Adriana** vía Apps Script, no a ITMANO. **Verificado:** TypeScript, ESLint, `next build`,
  revisión visual desktop 1440×900 + móvil 390×844 (EN/ES), validación y foco, hand-off
  de paquete, API (400 inválido · 503 sin config · 200 honeypot descartado) y envío
  completo contra un mock que imita la redirección 302 de Apps Script.
  **Pendiente (usuario):** (1) crear la hoja, pegar el script, configurar `SHARED_SECRET`
  y `NOTIFY_EMAIL`, desplegar como Web app y poner `SPONSOR_SHEET_WEBHOOK_URL` /
  `SPONSOR_SHEET_SECRET` en Vercel y `.env.local`; (2) una solicitud real de prueba de
  punta a punta; (3) reemplazar los placeholders cuando estén el video de invitación y
  las fotos; (4) corregir "Friday" → "Saturday" en el flyer.

- **2026-09-15** — **`/events/feel-good-social` cambia de RSVP a entrada de rifa.**
  Se eliminó toda la información de fecha, horario, lugar y actividades porque la
  página se usa durante el evento. Ahora presenta un regalo SVG y un formulario
  progresivo de dos pasos pensado para teléfono. El segundo paso recoge intención
  y, cuando aplica, respuestas opcionales con las claves de scoring del CRM para
  compradores, vendedores e inversionistas; “Just the giveaway” no inventa una
  intención inmobiliaria. Conserva el canal, proxy first-party, honeypot y beacon.
  Ver **Mini-Fase 6g** para el detalle. **Verificado:** mensajes JSON, TypeScript,
  ESLint, `next build` (42 páginas), validación/foco, ramas buyer/seller y revisión
  visual desktop 1440×900 + móvil 390×844. No se envió una entrada ficticia al CRM.

- **2026-09-08** — **La ficha esconde el botón de PDF si la propiedad no tiene ficha en PDF.**
  Mismo criterio que los planos, aplicado al botón bajo la descripción: sin `detailPdfUrl`
  ya no se pinta la píldora apagada "Detalles disponibles próximamente" — ni el separador
  que la acompañaba — porque ofrecía algo que no se puede hacer. Borrada la clave i18n
  `houses.detail.downloadNotAvailable` en EN y ES. **Nota:** hoy las 10 propiedades
  publicadas de A&J tienen `detail_pdf_url`, así que ninguna llegaba a esa rama; el cambio
  es la regla y la limpieza del código muerto, no un arreglo visible.
  **Verificado:** `next build` + runtime contra el CRM real (`riverbend-twinhome` con PDF y
  2 planos, `oak-street-cottage` con PDF y 0 planos): el botón real sale en las dos y no
  queda ninguna píldora `cursor-not-allowed`.

- **2026-09-08** — **La ficha no muestra "Plano de planta" si la propiedad no tiene planos.**
  Antes la sección salía siempre y, sin imágenes, pintaba una tarjeta "Plano disponible
  próximamente" que ocupaba lo mismo que un plano real sin darle nada al visitante. Ahora
  la `<section>` entera va tras `floorPlans.length > 0` — mismo criterio que ya usan la
  descripción, las características y los embeds. `FloorPlanCarousel` perdió la prop
  `placeholder` y su rama vacía (queda un `return null` defensivo por si un llamador
  futuro lo monta sin imágenes); se borró la clave i18n `houses.detail.floorPlanPlaceholder`
  en EN y ES. De paso, `altPattern` se pasa con `t.raw()` como el resto de patrones con
  `{placeholders}`: con `t()` next-intl lanzaba `FORMATTING_ERROR` en cada render de la
  sección porque el mensaje lleva `{name}` y `{n}` y no se le daban valores.
  **Verificado:** `next build` + runtime en `next start` contra el CRM real — en las fichas
  sin planos la sección ya no aparece (EN y ES) y el "Recorrido virtual" sigue en su sitio.

- **2026-09-08** — **Tours 3D y multimedia en la ficha de propiedad.**
  Ver **Mini-Fase 6f** arriba. En resumen: se lee la columna `web_embeds` del CRM y
  la ficha construye su propio `<iframe>` a partir de la url ya validada contra una
  lista blanca de proveedores — nunca se pinta el HTML que pegó el agente. El tour
  3D va después de "Sobre esta casa" y el video/mapa antes de "Plano de planta",
  según el `placement` que el agente elige en el CRM. **Verificado:** `next build`
  (42 páginas, sin errores de tipos); el parser probado con 10 casos, entre ellos el
  snippet `<iframe>` de Zillow tal cual, entidades `&amp;` en el src, la ficha
  `/homedetails/` (no embebible), un host fuera de la lista, `javascript:` y un
  `<script>` pegado en el campo — los cinco últimos se descartan; y render real en
  `next start`/`next dev` inyectando un embed de prueba: el orden de secciones sale
  correcto en EN y ES y la sección se ve con el mismo chrome que el resto de la
  ficha. **Pendiente/a verificar por el usuario:** hoy las 10 propiedades publicadas
  tienen `web_embeds` vacío, así que la sección no aparece en ninguna todavía —
  cargar un tour desde el CRM para verlo en vivo.
- **2026-09-02** — **Newsletter: página de suscripción + archivo de ediciones servido desde el CRM.**
  Ver **Mini-Fase 6e** arriba para el detalle. En resumen: `/newsletter` (captación +
  archivo) y `/newsletter/[slug]` (lectura de la edición con fuentes citadas), ambas
  bilingües y con el diseño del sitio. La **suscripción** va al intake PÚBLICO de
  ITMANO (canal `chn_aoad7icta5o2`) directo desde el navegador a través del rewrite
  first-party que ya existía; manda `consent_text` con la frase exacta de la casilla,
  que el canal exige. Las **ediciones** se leen de la base del CRM con la anon key y
  lista de columnas explícita. El `NewsletterModal` (que era un formulario falso) ya
  envía de verdad. **Verificado:** `next build` (42 páginas; `/newsletter` y la
  edición publicada prerenderizadas en EN y ES con ISR de 5 min) + smoke test en
  `next start`: 200 en las cuatro URLs, 404 en un slug inexistente, sitemap con las
  entradas nuevas, y contra el CRM — envío sin `consent_text` → 400 "Falta el
  consentimiento" (confirma que el canal es de tipo newsletter) y envío con el
  honeypot relleno → 200 descartado en silencio. **Pendiente/a verificar por el
  usuario:** (1) una suscripción real de punta a punta (no se hizo para no crear un
  suscriptor de prueba en el CRM); (2) el copy no promete que las ediciones lleguen
  por correo — el CRM da de alta al suscriptor en la secuencia del canal, pero
  todavía no envía las ediciones por email; (3) si en el CRM se publican ediciones en
  inglés, deben compartir `translation_group_id` con su versión en español para que
  la web muestre una sola por idioma.

- **2026-07-30** — **Nuevo formulario `/check-in`: actualización de estado para clientes existentes.**
  Ver **Mini-Fase 6d** arriba para el detalle completo. En resumen: wizard multi-paso
  (una pregunta a la vez, barra de progreso animada con `motion/react`, back/forward),
  rama Comprar/Vender con 5 preguntas de calificación cada una, paso final de contacto
  (nombre, apellido, correo y teléfono obligatorios; prefijo `+1` fijo en el input de
  teléfono; mensaje opcional). Envía a un canal ITMANO nuevo (`chn_x5yxx15jt7wf`) vía
  el mismo endpoint "contact" con secret que ya usa Contáctanos (`submitCheckIn()` en
  `lib/itmano.ts`, ruta `POST /api/check-in`). Bilingüe EN/ES vía `next-intl` como el
  resto del sitio. **Verificado:** `next build` sin errores + smoke test en `next start`
  (carga de `/en/check-in` y `/es/check-in`, navegación de pasos, envío real contra el
  canal del CRM). **Pendiente/a verificar por el usuario:** confirmar en el dashboard de
  ITMANO que el canal `chn_x5yxx15jt7wf` efectivamente recibe los leads por el endpoint
  con secret elegido (ver nota en Mini-Fase 6d) — si no llegan, es cuestión de cambiar
  `lib/itmano.ts` para usar el endpoint de intake público en su lugar.

- **2026-07-13** — **Navbar con CTA de llamada, favicon real, hover cursor en cards y filtros en /houses.**
  **(A) Navbar:** eliminado el botón "Free Guide" (desktop y móvil) — el navbar ya no abre el
  NewsletterModal (el modal y su trigger en el Hero de la home siguen intactos). El teléfono ahora
  es el CTA principal: botón gold (`tel:`) con ícono y dot con `animate-ping`; en móvil es botón
  full-width. i18n: `nav.freeGuide` → `nav.callUs` (aria-label). **(B) Favicon:** `icons.icon`/
  `icons.apple` en `[locale]/layout.tsx` ahora apuntan a `/Favicon.png` (antes `/images/Logo.PNG`).
  **(C) Cursor effect:** `PropertyCard` convertido a client component (`useTranslations`); la imagen
  muestra una burbuja gold que sigue al cursor (flecha + "View/Ver", `lg:cursor-none`, posición vía
  DOM en `onMouseMove` sin re-renders; solo desktop). **(D) Filtros en /houses:** nuevo
  `components/houses/HousesExplorer.tsx` (client) reemplaza a `ListingsGrid` (eliminado): pills de
  estado (Todas/Disponible/En proceso/Vendida), selects de ciudad (derivada de los listados),
  recámaras mínimas (1–4+) y rango de precio (<$200K…$400K+), contador de resultados (`aria-live`),
  botón limpiar y estado vacío con reset. i18n `houses.filters.*` + `houses.card.viewLabel` (EN/ES).
  Verificado: `next build` (35 páginas) + runtime en `next start` (`/en/houses` 200 con filtros,
  navbar sin Free Guide, favicon presente).

- **2026-07-08** — **Listados servidos desde el CRM de ITMANO (jubilando el proyecto AJREG).**
  Los listados ahora son la única fuente de verdad en la base del **CRM de ITMANO**
  (`kvmjlrvlnhiarrqxulkr`, tenant `tenant-aj`), no en el proyecto Supabase propio.
  **(A) `lib/listings.ts`:** `getListings()` consulta `properties` con
  `.eq('tenant_id','tenant-aj').eq('published_to_web', true)` y **lista explícita de
  columnas** (el CRM restringe `anon` a columnas públicas vía grants por columna —
  migración 047 del CRM — así que `select('*')` da 401). `mapRow()` ajustado al
  contrato: `slug`→`id` (URL `/houses/<slug>`), `list_price`→`priceUsd`, `status`
  `in_process`→`pending`, `property_type` (enum) → etiqueta (los 3 seed conservan su
  etiqueta rica). Se mantiene el **fallback al seed estático**. **(B) `lib/team.ts`:**
  ahora **100% estático** desde `@/data/team` (el CRM modela el equipo como `agents`,
  no expuestos a `anon`); se eliminó la lectura de Supabase. **(C) Entorno/limpieza:**
  `.env.local` y `.env.example` apuntan al proyecto del CRM (solo anon key; se quitaron
  service-role y JWT del proyecto viejo — la web nunca usa service role); se eliminó el
  server **Supabase del `.mcp.json`** (la web ya no gestiona esquema) y el
  `supabase/schema.sql` obsoleto. **Verificado:** query REST con la anon key del CRM
  (200, 3 propiedades publicadas) + `next build` SSG (`/en/houses`, `/es/houses` y las
  3 páginas de detalle en ambos locales). **Pendiente (manual, del usuario):** (1)
  actualizar las env vars `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY`
  en **Vercel** al proyecto del CRM; (2) pausar/borrar el proyecto AJREG
  `qpthzbtltpzzgiqfjuuq` cuando producción ya lea del CRM sin incidencias.

- **2026-07-07** — **Perfiles de agente: video bilingüe, hero sin video, lead magnets reales + Contact Us → webhook ITMANO.**
  **(A) Video bilingüe:** `TeamMember.videoUrlEn` nuevo (override para locale EN; `videoUrl` = ES/default).
  Adriana: ES `fO5rhnHGeno`, EN `fMvN5jw4_sI`. `TeamMemberProfile` resuelve con `getLocale()`.
  `lib/team.ts#mapRow` mapea `video_url_en` con fallback al seed. **(B) Hero para agentes sin video:**
  `AgentHeroSection` (cliente, motion) reemplaza TODA la sección 1 del perfil cuando el agente no tiene
  video (John, Viviane, Melany): fondo navy-950 con glow radial gold, retrato full-column sin caja
  (`/images/hero-team/*_Portrait.webp`, mapeados por slug en el componente), nombre display 7xl, barra
  gold animada (scaleX), tagline, idiomas y CTAs con stagger. Adriana (con video) mantiene el layout
  anterior. **(C) Animaciones motion:** `ui/FadeInSection` (wrapper `whileInView` reutilizable) aplicado
  en bio, resource y "meet the rest" (stagger 70ms); `AgentVideoSection` con fade+scale y spring en play.
  **(D) Lead magnets:** `AgentResource.lpUrl` + `mockupImage` nuevos. CTA del resource section ahora es
  `<a target="_blank">` a la LP del funnel (`lm.ajrealestateva.com/...` por agente) — ya NO va al form
  interno `/resources/[slug]` (las rutas siguen existiendo). Mockups por agente en
  `/images/mockup/<nombre>-guide-cover.webp` (libres, sin caja, con drop-shadow y rotación animada;
  sección con fondo claro). i18n retitulado para coincidir con los funnels reales: john = "PCS Homebuyers
  Playbook", melany = "Your First Home in Hampton Roads", viviane = guía para familias brasileñas (título
  en portugués en ambos locales, coincide con el LM que está en portugués). **(E) Contact Us → webhook
  ITMANO nuevo:** `POST https://app.itmano.com/api/contact/chn_qv8uhxg9qizl/submit` con header
  `x-contact-secret` (env `CONTACT_WEBHOOK_SECRET`, en `.env.local` y Vercel — NUNCA en el repo).
  Body: `first_name`, `last_name?`, `email`, `phone?`, `reason` (buy|sell|invest ← mapeado de
  compra|vende|invierte), `message?` (≤2000), `language?` (es|en|pt). Nueva route
  `src/app/api/contact-us/route.ts` (valida con `contactSchema`, respuesta genérica al cliente sin
  exponer "issues"); `lib/itmano.ts` reescrito para el webhook; `ContactForm` ahora hace fetch a la
  route interna (sin reintentos automáticos; loading/éxito/duplicado/error; reset en éxito). El server
  action `contact-us/actions.ts` fue eliminado. Pendiente: pegar el valor real de
  `CONTACT_WEBHOOK_SECRET` en `.env.local` y configurarlo en Vercel.

- **2026-06-28** — **Sección Google Reviews en home page + bilingual description/features en DB.**
  **(A) Google Reviews:** nueva sección entre `<Stats />` y `<SalesStories />` en la home page.
  Datos estáticos en `src/data/googleReviews.ts` (5 reseñas representativas en ES/EN, tipo
  `GoogleReview` + `PlaceReviewData`). Componente `src/components/home/GoogleReviews.tsx`
  (`"use client"`) con: carousel responsive `useCardsPerSlide` (1/2/3 según viewport),
  animaciones via librería `motion` v12 (`AnimatePresence mode="wait"` + stagger de tarjetas),
  avatar por inicial, íconos de estrellas gold, ícono "G" de Google (SVG inline), badge de rating
  agregado, auto-rotate 7s con `prefers-reduced-motion`, prev/next + dots. i18n `home.googleReviews.*`
  (EN/ES). `brand.googleMapsUrl` añadido a `src/lib/brand.ts` (placeholder — actualizar con URL real).
  Instalado: `motion@^12.42.0`. **(B) Bilingual description/features en listados:**
  columnas `description_en`, `description_es`, `features_en`, `features_es`, `floor_plans`,
  `detail_pdf_url` añadidas a Supabase + seed. Tipo `Listing` extendido. `mapRow()` en
  `lib/listings.ts` mapea nuevas columnas con fallback al seed. Página de detalle (`houses/[id]`)
  usa `isEs` para servir contenido en el idioma correcto. Botón "Descargar Detalles" movido bajo
  descripción; condicional: link real si `detailPdfUrl`, sino pill "coming soon". **(C)
  `FloorPlanCarousel`:** nuevo componente cliente con prev/next, dots, contador y lightbox.
  **(D) en.json:** retradución completa (todo el contenido alineado con es.json actualizado).
  Pendiente: URL real de Google Maps → reemplazar `brand.googleMapsUrl`.

- **2026-06-22** — **Elevación de diseño "Moderno y Atrevido — Exaggerated Minimalism" completada.**
  10 tareas ejecutadas vía Subagent-Driven Development (SDD). Cambios en 12 archivos.
  **(1) globals.css:** keyframes `slideUp` / `slideUpFast`; `@source not "../../docs/**"` para excluir
  docs del escáner de Tailwind v4 (fix de clase bg-url generada por Tailwind). **(2) Eyebrow:**
  regla `h-0.5 w-12` (más gruesa/larga). **(3) Hero:** fondo `bg-navy-900` completo, headline
  `clamp(3.5rem,8vw,8rem)` EB Garamond, barra gold `h-1 w-20`, retrato `rounded-none lg:ring-2
  ring-gold/40`, CTAs `rounded-sm`. **(4) WhoWeAre:** tarjetas `bg-navy-950 rounded-sm` con
  `border-t-[3px]` por miembro (adriana=gold, john=slate, viviane=blush, melany=gold/70), rol como
  pill `bg-gold/15`, stagger 40ms. **(5) Stats:** números `clamp(4rem,9vw,9rem)` EB Garamond
  text-gold, etiqueta inline a la derecha, divisores `border-l border-gold/20`. **(6)
  TestimonialsCarousel:** sección `bg-navy-950`, comilla decorativa `"` text-[12rem] text-gold/8,
  avatar `bg-gold text-navy-950`, tarjeta `bg-navy-800`, controles `bg-navy-800`. **(7)
  SalesStories:** grid `lg:grid-cols-[1.4fr_1fr]`, primera tarjeta `aspect-[4/5]`, play button
  `bg-gold text-navy-950`, fondo `bg-taupe/15`. **(8) ContactSection:** barra gold `h-0.5 w-20`
  sobre headline, headline `text-4xl sm:text-5xl`, CTA `rounded-sm`. **(9) PropertyCard:** precio
  en cuerpo `font-display text-3xl`, badge FOR SALE `bg-gold rounded-sm`, specs con `·`, botón
  Inquire real con `hover:bg-gold`. **(10) TeamMemberProfile:** hero `bg-navy-900`, nombre
  `text-5xl lg:text-6xl text-cream`, rol como pill, avatar `bg-gold text-navy-950 text-7xl`,
  tagline como pull-quote `text-2xl italic`, tarjetas "meet the rest" dark con border-color.
  **Lenguaje visual uniforme:** `rounded-sm` en todos los CTAs y tarjetas estructurales;
  `rounded-full` solo en pills de idioma pequeños. Navbar y Footer también pulidos
  (`rounded-sm` en "Free Guide", separador `border-t-2 border-gold/25` en footer). Build SSG
  limpio (17 commits, 12 archivos). Spec: `docs/superpowers/specs/2026-06-22-design-elevation-spec.md`.
  Plan: `docs/superpowers/plans/2026-06-22-design-elevation.md`.

- **2026-06-22** — **Fase 5 (SEO + accesibilidad) completada.**
  **(A) Metadata/OG por página y locale:** `generateMetadata` en `[locale]/layout.tsx`
  (metadataBase `ajrealestateva.com`, title template `%s | A&J Real Estate Group`,
  OpenGraph con imagen `Team_Portrait_2.webp`, Twitter card, `alternates.languages`,
  favicon desde `Logo.PNG`) + `generateMetadata` individual en home (title absolute),
  houses, contact-us y team/[slug] (incluye nombre y rol del miembro). Claves `meta.*`
  en EN/ES. **(B) Sitemap + robots:** `src/app/sitemap.ts` (18 URLs: rutas estáticas
  × 2 locales + 4 slugs de equipo × 2 locales, con `alternates.languages`) +
  `src/app/robots.ts`. Pre-renderizados como `/sitemap.xml` y `/robots.txt`.
  **(C) Accesibilidad:** skip-to-content link (z-200, visible al foco, texto i18n
  `common.skipToContent` EN/ES) en el layout; `id="main-content"` en el wrapper
  principal; `<main>` wrapper en la home page; `scroll-padding-top: 4.5rem` en
  globals.css para el navbar sticky. Build: 19 rutas SSG + sitemap + robots.

- **2026-06-22** — **Fase 4 (Equipo + Contacto) completada.**
  **(A) `/contact-us`** — único formulario cableado, va al CRM **ITMANO**.
  Stack: **React Hook Form + Zod** (`lib/contact-schema.ts`, compartido cliente/
  servidor; mensajes de validación como claves i18n) + **Server Action**
  (`contact-us/actions.ts`) que revalida y delega en `lib/itmano.ts#submitContact()`
  (`POST https://app.itmano.com/api/intake/<channel>/submit`, canal contacto
  `chn_qv8uhxg9qizl`, override por env `ITMANO_CONTACT_CHANNEL_ID`). Campos:
  `first_name`, `last_name`, `email` (req), `phone` (opc), `language` (es|en|pt,
  default = locale), `intent` (compra|vende|invierte), `form_answers[]` (intent +
  mensaje opcional). Manejo de estados: **éxito** (panel de gracias + reset),
  **duplicado** (HTTP 409 o body que diga "already/duplicate/registrad…") y
  **error** genérico. Página con hero + form + aside de contacto (tel, email,
  cobertura, redes, WhatsApp). **(B) `/team/[slug]`** — template `TeamMemberProfile`
  + 4 perfiles SSG (`adriana-melendez`, `john-leonard`, `viviane-chiu`,
  `melany-valencia`); `generateStaticParams` + `notFound()` para slugs inválidos.
  Datos estructurados desde **`lib/team.ts#getTeamMembers()`** (lee tabla Supabase
  `team` con **fallback al seed**, mismo patrón que listings; ISR `revalidate=3600`);
  bios/taglines viven en i18n (`team.members.<nombre>.*`, párrafos vía `t.raw`).
  Foto con **placeholder** (inicial sobre gradiente) hasta tener retratos
  individuales. i18n `contact.*` y `team.*` + `common.portuguese` (EN/ES). **SQL:**
  `supabase/schema.sql` ampliado con tabla `public.team` (RLS lectura pública +
  seed de los 4). Verificado: **build SSG** (10 rutas nuevas) + **runtime** (200 en
  contact/team, 404 en slug inexistente). **Pendientes reportados:** (1) Supabase
  MCP sigue **Unauthorized** — no se pudo aplicar la migración; correr
  `supabase/schema.sql` en el dashboard. (2) Bios redactadas a partir de los datos
  conocidos (no verbatim del sitio actual). (3) Retratos individuales del equipo.
  (4) Forma exacta de `form_answers[]` del API ITMANO asumida `{question, answer}`.
- **2026-06-22** — **MCP Supabase actualizado:** eliminado `--read-only` de `.mcp.json`
  — ahora puede aplicar migraciones directamente vía `apply_migration`. Token
  `AJREG_SUPABASE_ACCESS_TOKEN` debe estar en el entorno al arrancar Claude Code
  (setx ya hecho; requiere reiniciar Claude Code para que el subprocess lo herede).
  Pendiente: correr `supabase/schema.sql` (vía MCP `apply_migration` o dashboard)
  para crear tabla `public.listings` y activar datos en vivo.
- **2026-06-22** — **Fase 3 (Houses) completada.** Página `/houses` (hero + grilla)
  con **capa de datos lista para Supabase**: `lib/listings.ts#getListings()` lee la
  tabla `public.listings` (anon key + RLS) y **cae al seed estático** si la tabla
  falta/está vacía/no responde, así la página siempre renderiza. **PropertyCard**
  (precio USD, dirección, specs camas/baños/sqft con íconos; imagen real si existe,
  si no **placeholder** con gradiente + ícono) y **ListingsGrid** (grilla responsive
  + estado vacío). i18n `houses.*` (EN/ES). ISR `revalidate=3600`. **Esquema SQL**
  documentado en `supabase/schema.sql` (CREATE TABLE + RLS de lectura pública + seed
  de las 3 propiedades). Verificado: build SSG (`/en/houses`, `/es/houses`) + runtime
  con fallback al seed.
- **2026-06-22** — **Fase 2 (Home) completada.** Secciones en
  `src/components/home/`: **Hero** (cliente — retrato del equipo, titular EB
  Garamond, CTA "Find your home"→/houses + "Free guide" que abre el modal vía
  `NewsletterProvider`), **WhoWeAre** (eyebrow, intro, badges idiomas/familia/
  asistencia, 4 tarjetas del equipo), **Stats** (+100 / +20 / +10 en banda navy),
  **TestimonialsCarousel** (cliente — 6 testimonios reales en español con autoplay
  pausable y reduced-motion, avatars placeholder por inicial), **SalesStories**
  (4 historias reales; media en **placeholder** hasta tener thumbnails) y
  **ContactSection** (banda navy con CTA a `/contact-us` + tel + WhatsApp; sin form
  inline, según la regla de cablear solo Contáctanos). Nuevo `NewsletterProvider`
  (contexto) para abrir el modal desde navbar y hero; `ui/Eyebrow` (firma de
  sección). Data real: `data/testimonials.ts`, `data/salesStories.ts`. i18n `home.*`
  ampliado (EN/ES). Contenido verbatim extraído del sitio actual. Verificado:
  build SSG + runtime (`/en`, `/es`). **Pendiente de assets:** avatars de
  testimonios y thumbnails de Sales Stories (hoy placeholder).
- **2026-06-22** — **Fase 1 (Layout global) completada.** Componentes en
  `src/components/layout/`: **TopBar** (email, cobertura, redes; oculto en móvil),
  **Navbar** (cliente — logo blanco `logo-white_2.webp`, links Home/Houses/Contact,
  dropdown "Our Team" con los 4 miembros, teléfono, botón "Free Guide" que abre el
  modal, **toggle EN/ES** que preserva ruta, menú móvil), **Footer** (logo, quick
  links, equipo, contacto, redes, copyright + ITMANO) y **NewsletterModal** (UI fiel
  con accesibilidad; **sin envío real** — muestra aviso y enlaza a Contacto, según
  decisión de no cablear forms salvo Contáctanos). Soporte: `components/ui/SocialLinks`
  (SVG de marca IG/FB/WhatsApp, lucide no trae brand icons), `lib/brand.ts` (datos de
  contacto, email correcto sin el typo del sitio actual). i18n extendido (nav, topbar,
  newsletter, footer, common) en EN/ES. Keyframes `fadeIn`/`popIn` en `globals.css`.
  Cableado en `[locale]/layout.tsx`. Verificado: build SSG + runtime (`/en`, `/es` 200,
  `/`→`/en`). **Nota:** los links a `/houses`, `/contact-us` y `/team/[slug]` dan 404
  hasta construirse en sus fases.
- **2026-06-22** — **Fase 0 (Setup) completada.** Scaffold con `create-next-app`:
  **Next.js 16.2.9** + React 19 + TypeScript estricto + **Tailwind v4** (CSS-first
  con `@theme` en `globals.css`). i18n con **next-intl** (locales `en`/`es`,
  default `en`, `localePrefix: "always"`): `src/i18n/{routing,navigation,request}.ts`
  + `src/proxy.ts` (ex-middleware). App movida a `src/app/[locale]/`
  (`layout.tsx` con fuentes Playfair Display + Lato vía `next/font`, `page.tsx`
  placeholder, `not-found` global y por locale). **Design tokens** provisionales
  (escala navy + acento dorado) en `globals.css`. **messages/en.json** y `es.json`
  base. **Cliente Supabase** (`src/lib/supabase/{client,server}.ts`, anon key,
  lectura pública). **Capa de datos tipada** `src/data/{listings,team}.ts` (seed
  estático con la forma que servirá Supabase). Estructura de carpetas creada.
  **MCP** de Vercel agregado (`.mcp.json`). Decisiones cerradas: forms → CRM
  ITMANO (solo Contáctanos), locale default `en`, Supabase para listados+equipo.
  Pendiente: hex/fuentes exactos y assets reales del sitio Webflow.
- **2026-06-19** — Creación del `CLAUDE.md`. Definida la arquitectura inicial:
  Next.js 15 + TS + Tailwind + next-intl (EN/ES), listados estáticos preparados
  para futura conexión a CRM/CMS, réplica fiel + pulido del sitio Webflow actual.
  Plan en 6 fases sobre ~3 sesiones de 5 h.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
