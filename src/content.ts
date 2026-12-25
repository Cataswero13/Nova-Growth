/**
 * ============================================================
 *  NOVA GROWTH · ARCHIVO DE CONTENIDO
 * ============================================================
 *  Aquí viven TODOS los textos y datos de la página.
 *  Puedes editarlos sin tocar el diseño.
 *
 *  Busca "[" en este archivo para encontrar lo que falta
 *  completar (correo, ciudad, redes, proyectos, etc.).
 * ============================================================
 */

// ------------------------------------------------------------
// 1. DATOS GENERALES Y CONTACTO
// ------------------------------------------------------------
export const site = {
  name: "Nova Growth",
  tagline: "Consultoría de crecimiento digital",
  // Tu dominio propio, ej. "https://www.novagrowth.mx".
  // Déjalo vacío ("") y en Vercel se usa sola la dirección de tu proyecto (.vercel.app o tu dominio conectado).
  url: "https://www.novagrowth.company",
  title: "Nova Growth · Vende más por la vía digital",
  description:
    "Páginas web, software a la medida, automatización con IA, videos y estrategia para que tu negocio venda más. Empieza gratis con un diagnóstico, una consultoría o un boceto.",
  locale: "es_MX",
};

export const contact = {
  whatsappDisplay: "56 6651 1658",
  whatsappNumber: "525666511658", // formato internacional sin "+" ni espacios
  email: "catas2619@icloud.com",
  city: "CDMX",
  country: "México",
  // Tiempo de respuesta que prometes por WhatsApp
  responseTime: "[X horas]",
  hours: "Lunes a sábado, 9:00 a 19:00",
  social: {
    instagram: { handle: "[@TU_INSTAGRAM]", url: "" }, // url ej: https://instagram.com/tuusuario
    tiktok: { handle: "[@TU_TIKTOK]", url: "" }, // url ej: https://tiktok.com/@tuusuario
    facebook: { handle: "[TU PÁGINA DE FACEBOOK]", url: "" }, // url ej: https://facebook.com/tupagina
  },
};

/**
 * ANALÍTICA (Meta Pixel y Google Analytics 4)
 * Déjalos vacíos hasta tener tus IDs. Al pegarlos aquí, se activan solos.
 *  - Meta Pixel ID: Administrador de eventos de Meta → Orígenes de datos → tu píxel (solo números).
 *  - GA4 ID: Google Analytics → Administrar → Flujos de datos → "G-XXXXXXXXXX".
 * Eventos que ya se envían:
 *  - Clic a WhatsApp → Meta: "Contact"  · GA4: "click_whatsapp"
 *  - Formulario enviado → Meta: "Lead"  · GA4: "generate_lead"
 *  - Calculadora enviada → Meta: "Lead" · GA4: "generate_lead" (source: calculadora)
 */
export const analytics = {
  metaPixelId: "", // [TU META PIXEL ID]
  ga4Id: "", // [TU GA4 ID, ej. G-XXXXXXXXXX]
};

// ------------------------------------------------------------
// 2. MENÚ
// ------------------------------------------------------------
export const nav = [
  { label: "Servicios", href: "#servicios" },
  { label: "Para quién", href: "#para-quien" },
  { label: "Ejemplos", href: "#ejemplos" },
  { label: "Proyectos", href: "#portafolio" },
  { label: "Cómo funciona", href: "#como-funciona" },
  { label: "FAQ", href: "#faq" },
];

export const ctaLabel = "Empecemos";
// Mensaje que se escribe solo en WhatsApp al tocar "Empecemos"
export const ctaMessage = "Hola Nova Growth, quiero empezar a hacer crecer mi negocio. ¿Me dan más información?";

// ------------------------------------------------------------
// 3. HERO
// ------------------------------------------------------------
export const hero = {
  eyebrow: "Consultoría de crecimiento digital · CDMX",
  // El título se arma así: [lead] + [una palabra que va cambiando] + [tail]
  lead: "Hacemos que tu negocio",
  rotating: ["brille", "venda más", "crezca", "destaque"],
  tail: "en digital.",
  // Texto para lectores de pantalla y buscadores
  srTitle: "Hacemos que tu negocio brille, venda más y crezca en digital.",
  subtitle:
    "Somos Nova Growth. Unimos estrategia, páginas web, software a la medida, automatización con IA y contenido para que más gente te encuentre, te escriba y te compre.",
  primaryCta: "Conoce lo que hacemos",
  whatsappCta: "Hablemos por WhatsApp",
  // Órbita: los pilares girando alrededor del logo
  orbit: ["Páginas web", "Software a la medida", "Automatización con IA", "Videos y contenido", "Estrategia y anuncios"],
  scrollHint: "Descubre más",
};

// Franja en movimiento (marquee). Cuando tengas marcas reales, cámbialas aquí.
export const marquee = {
  label: "Trabajamos con",
  items: ["Empresas", "Gyms", "Restaurantes", "Coaches", "Tiendas", "Marcas personales", "Inmobiliarias", "Negocios digitales"],
};

// Contadores (solo datos verdaderos sobre el servicio, nada inventado)
export const facts = [
  { value: 5, prefix: "", suffix: "", label: "pilares de crecimiento" },
  { value: 3, suffix: "", label: "formas de empezar sin costo" },
  { value: 24, suffix: "/7", label: "atención automática posible" },
  { value: 100, suffix: "%", label: "diseño a tu medida" },
];

// ------------------------------------------------------------
// 4. EMPECEMOS (formas de empezar gratis)
// ------------------------------------------------------------
export const start = {
  eyebrow: "Empecemos",
  title: "Podemos trabajar contigo. El primer paso va por nuestra cuenta.",
  subtitle:
    "Elige cómo quieres conocernos: te escuchamos, te orientamos o te mostramos cómo se vería tu proyecto. Sin costo y sin compromiso.",
  options: [
    {
      key: "diagnostico",
      icon: "chart",
      title: "Diagnóstico gratis",
      text: "Revisamos tu página, redes y WhatsApp como los ve un cliente nuevo, y te decimos dónde se están yendo las ventas.",
      points: ["Radiografía de tu presencia digital", "Oportunidades rápidas para esta semana"],
      cta: "Quiero mi diagnóstico",
      message: "Hola Nova Growth, quiero empezar con un diagnóstico gratis de mi negocio.",
    },
    {
      key: "boceto",
      icon: "sparkle",
      featured: true,
      badge: "El más pedido",
      title: "Boceto gratis",
      text: "Diseñamos una primera idea de tu página o de tu sistema para que lo veas antes de decidir nada.",
      points: ["Una vista previa con tu marca", "Ajustes sobre tu idea, no plantillas"],
      cta: "Quiero mi boceto",
      message: "Hola Nova Growth, quiero un boceto gratis de mi página o sistema.",
    },
    {
      key: "consultoria",
      icon: "handshake",
      title: "Consultoría gratis",
      text: "Una sesión para escuchar tu idea, resolver dudas y armar juntos el plan para tu negocio o empresa.",
      points: ["Estrategia clara, paso a paso", "Qué hacer primero y qué no"],
      cta: "Quiero mi consultoría",
      message: "Hola Nova Growth, quiero agendar una consultoría gratis para mi negocio.",
    },
  ],
  formIntro: {
    title: "¿Prefieres contarnos aquí?",
    text: "Llena el formulario, elige cómo quieres empezar y te escribimos por WhatsApp con todo listo.",
    items: [
      "Te respondemos con una propuesta clara",
      "Sin letras chiquitas ni presión",
      "Tú decides si avanzamos",
    ],
  },
};

// ------------------------------------------------------------
// 5. ¿PARA QUIÉN ES?
// ------------------------------------------------------------
export const audience = {
  eyebrow: "¿Para quién es?",
  title: "Hecho para negocios que quieren crecer",
  items: [
    {
      key: "empresas",
      title: "Empresas",
      problem: "Tu equipo responde tarde, los prospectos se pierden y nadie sabe qué campaña sí vende.",
      solution: "Software a la medida + automatización",
    },
    {
      key: "locales",
      title: "Negocios locales",
      problem: "Gyms, restaurantes y tiendas que dependen de recomendaciones y no aparecen cuando alguien busca en Google.",
      solution: "Página web + Google Business + reservas",
    },
    {
      key: "digitales",
      title: "Negocios digitales y ecommerce",
      problem: "Tienes tráfico o seguidores, pero tu tienda no convierte y los carritos se quedan abandonados.",
      solution: "Optimización de conversión + seguimiento",
    },
    {
      key: "coaches",
      title: "Coaches y marcas personales",
      problem: "Publicas mucho, pero tu agenda no se llena y vendes sesiones una por una, por mensaje.",
      solution: "Contenido + agenda automática + embudo",
    },
  ],
};

// ------------------------------------------------------------
// 6. SERVICIOS (5 pilares)
// ------------------------------------------------------------
export const services = {
  eyebrow: "Servicios",
  title: "Cinco pilares, un solo objetivo: que tu negocio crezca",
  subtitle: "Puedes contratar uno o combinarlos. Te orientamos gratis para saber cuál te conviene primero.",
  items: [
    {
      key: "web",
      title: "Presencia digital y páginas web",
      text: "Tu negocio, profesional y fácil de encontrar.",
      deliverables: [
        "Sitio con tu marca, optimizado para celular",
        "Reservas, pedidos o citas en línea",
        "Botón directo a WhatsApp",
        "SEO básico para aparecer en Google",
        "Dominio propio (tunegocio.com)",
        "Google Business Profile configurado",
      ],
    },
    {
      key: "consultoria",
      title: "Consultoría de crecimiento",
      text: "Estrategia con números, no con corazonadas.",
      deliverables: [
        "Diagnóstico de tu embudo de ventas",
        "Detección de oportunidades",
        "Estrategia de redes y anuncios",
        "Métricas y reportes claros",
        "Plan de acción mensual",
      ],
    },
    {
      key: "automatizacion",
      title: "Automatización e IA",
      text: "Que tu negocio responda aunque tú estés ocupado.",
      deliverables: [
        "Respuestas automáticas 24/7 en WhatsApp e Instagram",
        "Agenda y recordatorios automáticos",
        "Seguimiento a prospectos",
        "CRM con embudo de ventas",
        "Chatbot con IA para dudas frecuentes",
        "Flujos: formulario → WhatsApp → CRM → recordatorio",
      ],
    },
    {
      key: "contenido",
      title: "Creación de contenido",
      text: "Videos que hacen que te elijan a ti.",
      deliverables: [
        "Videos promocionales para tu marca",
        "Recorridos narrados de locales, gyms, restaurantes y propiedades en renta",
        "Shorts y reels para TikTok, Instagram y Facebook",
        "Guiones pensados para vender",
        "Edición profesional",
        "Calendario de contenido mensual",
      ],
    },
    {
      key: "software",
      title: "Software a la medida",
      text: "Herramientas hechas exactamente para cómo trabaja tu negocio o empresa.",
      isNew: true,
      deliverables: [
        "Sistemas internos: inventarios, citas, pedidos o cotizaciones",
        "Paneles con tus ventas y clientes en tiempo real",
        "Apps web que tus clientes usan desde el celular",
        "Portales para clientes, socios o empleados",
        "Conexión con WhatsApp, pagos y tus herramientas actuales",
        "Soporte y mejoras continuas",
      ],
    },
  ],
};

// ------------------------------------------------------------
// 7. GALERÍA DE MOCKUPS (ejemplos ficticios)
// ------------------------------------------------------------
export const gallery = {
  eyebrow: "Ejemplos",
  title: "Así podría verse tu página web",
  subtitle: "Conceptos diseñados por Nova Growth para distintos giros. Son ejemplos ficticios, no clientes reales.",
  disclaimer: "Ejemplo / concepto",
};

// ------------------------------------------------------------
// 8. DEMO DE AUTOMATIZACIÓN
// ------------------------------------------------------------
export const automation = {
  eyebrow: "Automatización",
  title: "Tu WhatsApp vendiendo mientras duermes",
  subtitle:
    "Así responde un flujo automático a un cliente que llega desde un anuncio. Sin esperas, sin mensajes perdidos.",
  businessName: "Studio Fit (ejemplo)",
  chat: [
    { from: "client", text: "Hola, vi su anuncio. ¿Cuánto cuesta la mensualidad y qué horarios tienen?", time: "21:47" },
    {
      from: "bot",
      text: "¡Hola! Gracias por escribir. La mensualidad es de $899 e incluye todas las clases. Abrimos de lunes a sábado, de 6:00 a 22:00.",
      time: "21:47",
    },
    { from: "bot", text: "¿Te gustaría agendar una clase de prueba gratis?", time: "21:47" },
    { from: "client", text: "Sí, mañana en la tarde", time: "21:48" },
    { from: "bot", text: "Listo. Tienes lugar mañana a las 18:00 en Funcional. Te llegará un recordatorio.", time: "21:48" },
    { from: "reminder", text: "Recordatorio: tu clase de prueba es hoy a las 18:00. Responde 1 para confirmar.", time: "Hoy 15:00" },
  ],
  flow: ["Anuncio", "Página", "WhatsApp", "CRM", "Recordatorio", "Venta"],
  note: "Simulación ilustrativa. Precios y horarios de ejemplo.",
};

// ------------------------------------------------------------
// 9. ANTES / DESPUÉS
// ------------------------------------------------------------
export const beforeAfter = {
  eyebrow: "La diferencia",
  title: "De página olvidada a página que vende",
  subtitle: "Desliza para comparar. Mismo negocio, distinta estrategia.",
  beforeLabel: "Antes",
  afterLabel: "Con Nova Growth",
};

// ------------------------------------------------------------
// 10. CALCULADORA
// ------------------------------------------------------------
export const calculator = {
  eyebrow: "Calculadora",
  title: "¿Cuánto estás dejando de ganar?",
  subtitle: "Mete tus números aproximados y mira el impacto de mejorar tu conversión.",
  disclaimer:
    "Estimación ilustrativa. No es una promesa de resultados: depende de tu mercado, oferta y ejecución.",
  defaults: { leads: 300, conversion: 5, ticket: 800, improvement: 30 },
  cta: "Quiero mejorar mis números",
};

// ------------------------------------------------------------
// 11. VIDEO / REEL
// ------------------------------------------------------------
export const reel = {
  eyebrow: "Contenido",
  title: "Videos que hacen que te elijan",
  subtitle:
    "Grabamos y editamos videos promocionales, recorridos narrados de espacios en renta y shorts para TikTok, Instagram y Facebook.",
  // Para cambiar el reel: reemplaza /public/video/reel.mp4 (vertical 9:16, idealmente menos de 8 MB)
  src: "/video/reel.mp4",
  poster: "/video/reel-poster.jpg",
};


// ------------------------------------------------------------
// 12. PORTAFOLIO REAL (solo proyectos reales)
// ------------------------------------------------------------
/**
 * Agrega tus proyectos reales. Mientras "placeholder" sea true,
 * la tarjeta se muestra como marcador para que sepas qué falta.
 * image: ruta dentro de /public, ej. "/portafolio/mi-proyecto.jpg"
 */
export const portfolio = {
  eyebrow: "Portafolio",
  title: "Proyectos que ya hemos hecho",
  subtitle: "Trabajo real con marcas reales. Los conceptos de arriba son ejemplos; esto es lo que ya entregamos.",
  items: [
    {
      placeholder: false,
      name: "Quinta Rubi",
      industry: "Villa vacacional · Oaxtepec, Morelos",
      work: "Página web con recorrido en video, galería y reservas en línea.",
      result: "", // solo si es real, ej. "más mensajes por WhatsApp"
      link: "https://quinta-rubi.vercel.app",
      image: "/portafolio/quinta-rubi.jpg",
    },
    {
      placeholder: false,
      name: "Casa el Mangrullo",
      industry: "Hospedaje y jardín para eventos · Tlalpan, CDMX",
      work: "Página web con habitaciones, eventos y reservas directas por WhatsApp.",
      result: "",
      link: "https://casa-el-mangrullo.vercel.app/#inicio",
      image: "/portafolio/casa-el-mangrullo.jpg",
    },
    {
      placeholder: false,
      name: "Cariocas F.C.",
      industry: "Fútbol y entrenamiento funcional · Querétaro",
      work: "Página web con video, clases, horarios y agenda por WhatsApp.",
      result: "",
      link: "https://cariocasfc.github.io/cariocasfuntionaleffect/",
      image: "/portafolio/cariocas.jpg",
    },
  ],
  // Proyecto destacado: aparece en grande debajo de las tarjetas.
  featured: {
    eyebrow: "Software a la medida · Desarrollado por Nova Growth",
    name: "WinkCard",
    tagline: "La tarjeta de sellos de tu negocio, ahora en el celular",
    description:
      "Una tarjeta de lealtad digital para cafeterías, barberías, estéticas, gyms y cualquier negocio con clientes que regresan. Sin apps ni tarjetas de papel.",
    features: [
      "Tus clientes reciben su tarjeta escaneando un QR",
      "Tu equipo da sellos con la cámara del celular",
      "Panel con visitas, clientes frecuentes y clientes en riesgo",
      "Recordatorios por WhatsApp para que vuelvan",
    ],
    link: "https://tarjeta.novagrowth.company",
    linkLabel: "Probar WinkCard",
    image: "/portafolio/winkcard.jpg",
    waMessage: "Hola Nova Growth, vi WinkCard y me interesa una tarjeta de lealtad digital para mi negocio.",
    waLabel: "Quiero WinkCard",
  },
  // Mientras placeholder sea true, el testimonio NO se muestra en la página.
  testimonial: {
    placeholder: true,
    quote: "[TESTIMONIO DE CLIENTE]",
    author: "[NOMBRE, CARGO Y NEGOCIO]",
  },
};

// ------------------------------------------------------------
// 13. CÓMO FUNCIONA
// ------------------------------------------------------------
export const howItWorks = {
  eyebrow: "Cómo funciona",
  title: "Cuatro pasos, cero enredos",
  steps: [
    { title: "Empezamos gratis", text: "Diagnóstico, consultoría o boceto: tú eliges cómo conocernos." },
    { title: "Propuesta y plan", text: "Te enviamos un plan con alcance, tiempos e inversión claros." },
    { title: "Construimos", text: "Página, automatizaciones y contenido. Te mostramos avances cada semana." },
    { title: "Lanzamos y medimos", text: "Publicamos, medimos y ajustamos con reportes que sí entiendes." },
  ],
  receive: {
    title: "Lo que recibes",
    items: [
      "Un responsable directo de tu proyecto",
      "Accesos y cuentas a tu nombre",
      "Capacitación para que no dependas de nadie",
      "Reporte mensual de resultados",
    ],
  },
};

// ------------------------------------------------------------
// 14. INVERSIÓN
// ------------------------------------------------------------
/**
 * [PRECIOS DESDE] Si quieres mostrar precios, escribe por ejemplo:
 *   priceFrom: "Desde $X,XXX MXN"
 * Si lo dejas vacío (""), se muestra "Cotización a tu medida".
 */
export const pricing = {
  eyebrow: "Inversión",
  title: "Cuánto cuesta",
  subtitle: "Cada negocio es distinto. En tu primer paso gratis te damos una cotización a tu medida, sin compromiso.",
  fallback: "Cotización a tu medida",
  items: [
    { service: "Páginas web", priceFrom: "" },
    { service: "Consultoría de crecimiento", priceFrom: "" },
    { service: "Automatización e IA", priceFrom: "" },
    { service: "Creación de contenido", priceFrom: "" },
    { service: "Software a la medida", priceFrom: "" },
  ],
};

// Garantías y confianza
export const guarantees = [
  { title: "Primer paso sin costo", text: "El diagnóstico, la consultoría o el boceto son gratis, de verdad." },
  { title: "Sin compromiso", text: "Si no te convence, no pasa nada." },
  { title: "Respuesta rápida", text: `Te contestamos por WhatsApp en menos de ${contact.responseTime}.` },
  { title: "Datos protegidos", text: "Tu información solo se usa para contactarte." },
];

// ------------------------------------------------------------
// 15. PREGUNTAS FRECUENTES
// ------------------------------------------------------------
export const faq = {
  eyebrow: "FAQ",
  title: "Preguntas frecuentes",
  items: [
    {
      q: "¿Cuánto cuesta trabajar con Nova Growth?",
      a: "Depende de lo que necesites: no es lo mismo una página sencilla que una automatización completa con CRM. En tu diagnóstico, consultoría o boceto gratis revisamos tu caso y te damos una cotización a tu medida, por escrito y sin compromiso.",
    },
    {
      q: "¿Cuánto tiempo tarda?",
      a: "Una página web suele estar lista en 2 a 4 semanas; una automatización, en 1 a 3 semanas, y el contenido arranca desde el primer mes. En tu propuesta te damos fechas concretas.",
    },
    {
      q: "¿Necesito saber de tecnología?",
      a: "No. Nosotros nos encargamos de lo técnico y te explicamos todo en lenguaje claro. Al final te capacitamos para que puedas usar tus herramientas sin depender de nadie.",
    },
    {
      q: "¿Me ayudan con el contenido?",
      a: "Sí. Escribimos los textos de tu página y, si lo necesitas, grabamos y editamos videos promocionales, recorridos narrados y reels para tus redes.",
    },
    {
      q: "¿Qué pasa después del primer paso gratis?",
      a: "Te enviamos por WhatsApp un resumen con lo que vimos y una propuesta. Tú decides si avanzas, cuándo y con qué. No hay presión ni llamadas insistentes.",
    },
    {
      q: "¿Qué incluye el boceto gratis?",
      a: "Una primera propuesta visual de tu página o de tu sistema, con tu marca y tu idea. Sirve para que veas cómo se vería antes de decidir. Si te gusta, lo convertimos en el proyecto completo.",
    },
    {
      q: "¿También hacen software a la medida?",
      a: "Sí. Creamos sistemas y apps web hechos para tu negocio o empresa: inventarios, citas, cotizaciones, paneles de ventas, portales para clientes y más, conectados con WhatsApp y tus herramientas.",
    },
    {
      q: "¿Trabajan fuera de mi ciudad?",
      a: "Sí. Trabajamos en todo México de forma remota. Para grabación de contenido presencial, lo coordinamos según tu ubicación.",
    },
    {
      q: "¿Qué formas de pago aceptan?",
      a: "Transferencia y depósito bancario. Normalmente se trabaja con un anticipo y el resto contra entrega o en pagos mensuales, según el proyecto. [CONFIRMA TUS FORMAS DE PAGO]",
    },
    {
      q: "¿Hay contrato o permanencia forzosa?",
      a: "Los proyectos se formalizan con un acuerdo sencillo que define alcance, tiempos y entregables. Los servicios mensuales no tienen permanencia forzosa: puedes cancelar avisando con anticipación. [CONFIRMA TUS CONDICIONES]",
    },
    {
      q: "¿La página y las cuentas quedan a mi nombre?",
      a: "Sí. Tu dominio, tu página y tus cuentas son tuyos. Nosotros te ayudamos a configurarlos, pero tú conservas el control.",
    },
  ],
};

// ------------------------------------------------------------
// 16. LLAMADA FINAL
// ------------------------------------------------------------
export const finalCta = {
  title: "Tu siguiente cliente ya te está buscando",
  subtitle: "Empieza con un diagnóstico, una consultoría o un boceto gratis. Tú eliges.",
  primary: "Escríbenos por WhatsApp",
  secondary: "Elegir cómo empezar",
};

// ------------------------------------------------------------
// 17. FORMULARIO
// ------------------------------------------------------------
export const form = {
  title: "Cuéntanos de tu proyecto",
  subtitle: "Dos pasos y te escribimos por WhatsApp.",
  steps: ["Tus datos", "Cómo empezamos"],
  starts: ["Diagnóstico gratis", "Consultoría gratis", "Boceto gratis"],
  industries: [
    "Gym / estudio fitness",
    "Restaurante / cafetería",
    "Tienda / ecommerce",
    "Coach / marca personal",
    "Inmobiliaria / renta",
    "Servicios profesionales",
    "Salud / bienestar",
    "Empresa / corporativo",
    "Otro",
  ],
  interests: ["Página web", "Software a la medida", "Automatización e IA", "Contenido / videos", "Estrategia y anuncios"],
  days: ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"],
  times: ["Mañana (9 a 12)", "Mediodía (12 a 15)", "Tarde (15 a 18)", "Noche (18 a 20)"],
  privacyNote: "Al enviar aceptas nuestro aviso de privacidad. No compartimos tus datos.",
  submit: "Enviar por WhatsApp",
};

export const footer = {
  blurb: "Consultoría de crecimiento digital para negocios que quieren vender más.",
  madeIn: "Hecho en México",
};
