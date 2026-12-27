/**
 * ============================================================
 *  GISA AGENTE DE SEGUROS · ARCHIVO DE DATOS
 * ============================================================
 *  Aquí se cambian los datos de contacto, los seguros, las
 *  preguntas del cotizador, las aseguradoras y los testimonios.
 *
 *  Lo que empieza con "[PENDIENTE" NO se muestra en el sitio.
 *  Reemplaza el texto completo, con todo y corchetes, y aparece solo.
 * ============================================================
 */

// ------------------------------------------------------------
// 1. NEGOCIO Y CONTACTO
// ------------------------------------------------------------
export const negocio = {
  nombre: 'GISA Agente de Seguros',

  // Escribe el número a 10 dígitos. El enlace para llamar y el de WhatsApp
  // se forman con este mismo número, así siempre coinciden con lo que se ve.
  telefono: '55 3705 5470',
  whatsapp: '55 4965 2988',
  correo: 'gerentegeneral@gisaseguros.com.mx',

  direccion: {
    calle: 'Carr. Fed. Mex. Cuernavaca No. 5667',
    alcaldia: 'Tlalpan',
    ciudad: 'Ciudad de México',
    cp: '14650',
  },

  // Dirección final del sitio, por ejemplo: 'https://www.tudominio.com.mx'
  dominio: '[PENDIENTE: dominio del sitio]',

  // Logo redibujado a partir de la foto de la recepción. Si consigues el archivo original,
  // guárdalo en la carpeta "public" y cambia aquí los nombres.
  logo: '/logo.svg', // completo, para fondo oscuro
  logoCorto: '/logo-corto.svg', // sin la línea "Agente de Seguros", para tamaños chicos

  // "texto" es lo que se lee en el sitio; "google" es para el buscador (Mo, Tu, We, Th, Fr, Sa, Su).
  horario: {
    texto: '[PENDIENTE: horario de atención]', // ej. 'Lunes a viernes de 9:00 a 18:00'
    google: '[PENDIENTE: horario para Google]', // ej. 'Mo-Fr 09:00-18:00'
  },
  cedula: '[PENDIENTE: número de cédula CNSF]',
  facebook: '[PENDIENTE: enlace de Facebook]',

  // Solo se usa en el aviso de privacidad.
  responsable: '[PENDIENTE: nombre completo o razón social del responsable]',
};

// ------------------------------------------------------------
// 2. SEGUROS Y PREGUNTAS DEL COTIZADOR
// ------------------------------------------------------------
export type Pregunta = {
  id: string;
  /** Lo que lee el visitante. */
  etiqueta: string;
  /** Cómo se escribe en el mensaje de WhatsApp. */
  resumen: string;
  /** opcion: elige una · varias: elige las que quieras · texto y numero: escribe */
  tipo: 'opcion' | 'varias' | 'texto' | 'numero';
  opciones?: string[];
  ayuda?: string;
  /** Solo aparece si otra pregunta tiene esa respuesta. */
  soloSi?: { id: string; valor: string };
};

export type Seguro = {
  id: 'vida' | 'gastos-medicos' | 'autos' | 'empresariales';
  nombre: string;
  /** Cómo se nombra dentro de una frase: "Quiero cotizar ___". */
  enFrase: string;
  protege: string;
  /** Mensaje de su botón "Cotizar". */
  mensaje: string;
  preguntas: Pregunta[];
};

export const seguros: Seguro[] = [
  {
    id: 'vida',
    nombre: 'Vida',
    enFrase: 'un seguro de vida',
    protege: 'Si tú faltas, las personas que elijas reciben dinero para seguir adelante.',
    mensaje: 'Hola, GISA. Quiero cotizar un seguro de vida.',
    preguntas: [
      {
        id: 'quien',
        etiqueta: '¿A quién quieres asegurar?',
        resumen: 'Quiero asegurar',
        tipo: 'opcion',
        opciones: ['A mí', 'A mi pareja y a mí', 'A otra persona'],
      },
      {
        id: 'edad',
        etiqueta: '¿Qué edad tiene quien se va a asegurar?',
        resumen: 'Edad',
        tipo: 'opcion',
        opciones: ['18 a 30', '31 a 45', '46 a 60', 'Más de 60'],
      },
      {
        id: 'motivo',
        etiqueta: '¿Qué te gustaría proteger?',
        resumen: 'Quiero proteger',
        tipo: 'varias',
        opciones: ['A mi familia', 'Una deuda o hipoteca', 'Un ahorro a futuro', 'Todavía no lo sé'],
      },
    ],
  },
  {
    id: 'gastos-medicos',
    nombre: 'Gastos médicos',
    enFrase: 'un seguro de gastos médicos',
    protege: 'Ayuda a pagar hospital, médicos y tratamientos si te enfermas o tienes un accidente.',
    mensaje: 'Hola, GISA. Quiero cotizar un seguro de gastos médicos.',
    preguntas: [
      {
        id: 'quien',
        etiqueta: '¿A quién quieres asegurar?',
        resumen: 'Quiero asegurar',
        tipo: 'opcion',
        opciones: ['A mí', 'A mi pareja y a mí', 'A mi familia', 'A mis empleados'],
      },
      {
        id: 'edades',
        etiqueta: '¿Cuántas personas son y qué edad tienen?',
        resumen: 'Personas y edades',
        tipo: 'texto',
        ayuda: 'Por ejemplo: 2 adultos de 38 y 40, y una niña de 6. No escribas datos de salud.',
      },
      {
        id: 'poliza',
        etiqueta: '¿Ya tienes un seguro de gastos médicos?',
        resumen: 'Ya tengo seguro',
        tipo: 'opcion',
        opciones: ['Sí', 'No', 'No lo sé'],
      },
    ],
  },
  {
    id: 'autos',
    nombre: 'Autos y flotillas',
    enFrase: 'un seguro de auto o flotilla',
    protege: 'Te respalda si chocas, te roban el auto o le causas un daño a alguien más.',
    mensaje: 'Hola, GISA. Quiero cotizar un seguro para mi auto o flotilla.',
    preguntas: [
      {
        id: 'cuantos',
        etiqueta: '¿Qué quieres asegurar?',
        resumen: 'Vehículos',
        tipo: 'opcion',
        opciones: ['Un auto', 'Varios vehículos o una flotilla'],
      },
      {
        id: 'modelo',
        etiqueta: '¿Qué auto es?',
        resumen: 'Auto',
        tipo: 'texto',
        ayuda: 'Marca, modelo y año. Por ejemplo: Nissan Versa 2021.',
        soloSi: { id: 'cuantos', valor: 'Un auto' },
      },
      {
        id: 'unidades',
        etiqueta: '¿Cuántas unidades son?',
        resumen: 'Unidades',
        tipo: 'numero',
        ayuda: 'Un número aproximado está bien.',
        soloSi: { id: 'cuantos', valor: 'Varios vehículos o una flotilla' },
      },
      {
        id: 'uso',
        etiqueta: '¿Qué uso le das?',
        resumen: 'Uso',
        tipo: 'opcion',
        opciones: ['Particular', 'De trabajo', 'Ambos'],
      },
    ],
  },
  {
    id: 'empresariales',
    nombre: 'Empresariales',
    enFrase: 'un seguro para mi empresa',
    protege: 'Cuida tu local, tu equipo y tu operación si hay un incendio, un robo o una demanda.',
    mensaje: 'Hola, GISA. Quiero cotizar un seguro para mi empresa.',
    preguntas: [
      {
        id: 'giro',
        etiqueta: '¿A qué se dedica tu empresa?',
        resumen: 'Giro',
        tipo: 'texto',
        ayuda: 'Por ejemplo: restaurante, taller mecánico o consultorio.',
      },
      {
        id: 'empleados',
        etiqueta: '¿Cuántas personas trabajan ahí?',
        resumen: 'Empleados',
        tipo: 'opcion',
        opciones: ['1 a 10', '11 a 50', '51 a 250', 'Más de 250'],
      },
      {
        id: 'proteger',
        etiqueta: '¿Qué te gustaría proteger?',
        resumen: 'Quiero proteger',
        tipo: 'varias',
        opciones: [
          'El local u oficina',
          'Mercancía y equipo',
          'Daños a otras personas',
          'A mis empleados',
          'Todavía no lo sé',
        ],
      },
    ],
  },
];

// ------------------------------------------------------------
// 3. MENSAJES DE LOS DEMÁS BOTONES DE WHATSAPP
// ------------------------------------------------------------
export const mensajes = {
  portada: 'Hola, GISA. Quiero cotizar un seguro.',
  revision: 'Hola, GISA. Ya tengo un seguro y quiero que un asesor revise mi póliza.',
  flotante: 'Hola, GISA. Vi su sitio web y quiero hablar con un asesor.',
  contacto: 'Hola, GISA. Quiero hablar con un asesor.',
};

/** Atajos de la ventana "Enviar mensaje": lo que se lee en el botón y lo que se escribe. */
export const atajos = [
  ...seguros.map((s) => ({ texto: s.nombre, mensaje: s.mensaje })),
  { texto: 'Revisar mi póliza', mensaje: mensajes.revision },
  { texto: 'Tengo una duda', mensaje: 'Hola, GISA. Tengo una duda sobre un seguro.' },
];

// ------------------------------------------------------------
// 4. ASEGURADORAS Y TESTIMONIOS (ocultos mientras estén vacíos)
// ------------------------------------------------------------
/** Agrega solo logos con autorización de la aseguradora. Guarda los archivos en "public/aseguradoras". */
export const aseguradoras: { nombre: string; logo: string }[] = [
  // { nombre: 'Nombre de la aseguradora', logo: '/aseguradoras/archivo.svg' },
];

/** Agrega solo opiniones reales, con permiso de la persona. */
export const testimonios: { nombre: string; texto: string; seguro?: string }[] = [
  // { nombre: 'Nombre del cliente', texto: 'Lo que dijo.', seguro: 'Gastos médicos' },
];

// ------------------------------------------------------------
// 5. PREGUNTAS FRECUENTES
// ------------------------------------------------------------
export const preguntasFrecuentes = [
  {
    pregunta: '¿Qué diferencia hay entre un agente y una aseguradora?',
    respuesta:
      'La aseguradora es la empresa que te cubre y paga. El agente te ayuda a elegir, a contratar y a entender tu seguro. Nosotros somos agentes y tenemos convenio con varias aseguradoras, así que puedes comparar sin ir de una en una.',
  },
  {
    pregunta: '¿Por qué importa que un agente esté certificado?',
    respuesta:
      'Porque en México un agente necesita autorización de la Comisión Nacional de Seguros y Fianzas, la autoridad que supervisa el sector. A cualquier agente puedes pedirle su cédula, que es la credencial que lo comprueba, y confirmarla con la Comisión.',
  },
  {
    pregunta: '¿Qué es el deducible?',
    respuesta:
      'Es la parte que pagas tú cuando usas el seguro, antes de que la aseguradora ponga el resto. Por lo general, un deducible más alto baja el precio del seguro, pero te toca pagar más si llegas a usarlo.',
  },
  {
    pregunta: '¿Qué necesito para pedir una cotización?',
    respuesta:
      'Muy poco: qué quieres asegurar y algunos datos generales, como edades o el modelo de tu auto. En este sitio no te pedimos información médica. Si para contratar hace falta algo más, tu asesor te explica qué y para qué.',
  },
  {
    pregunta: '¿Qué hago si tengo un accidente o un robo?',
    respuesta:
      'Primero ponte a salvo y, si hay una emergencia, llama al 911. Después reporta lo que pasó a tu aseguradora, al teléfono que viene en tu póliza, y anota el número de reporte. Luego escríbenos para acompañarte en lo que sigue.',
  },
  {
    pregunta: '¿Tengo que ir a su oficina?',
    respuesta:
      'Para pedir una cotización, no: puedes hacerlo por WhatsApp. Si prefieres hablar en persona, escríbenos antes para ponernos de acuerdo en el día y la hora.',
  },
];

// ------------------------------------------------------------
// De aquí para abajo no hace falta cambiar nada.
// ------------------------------------------------------------

/** true si el dato ya está capturado (no es un [PENDIENTE]). */
export const listo = (dato: string) => dato !== '' && !dato.startsWith('[PENDIENTE');

const digitos = (numero: string) => numero.replace(/\D/g, '');

export const enlaceTelefono = `tel:+52${digitos(negocio.telefono)}`;
export const enlaceCorreo = `mailto:${negocio.correo}`;
export const baseWhatsapp = `https://wa.me/52${digitos(negocio.whatsapp)}`;
export const enlaceWhatsapp = (mensaje: string) => `${baseWhatsapp}?text=${encodeURIComponent(mensaje)}`;

const { calle, alcaldia, ciudad, cp } = negocio.direccion;
export const direccionCompleta = `${calle}, ${alcaldia}, ${ciudad}, C.P. ${cp}`;
const lugar = encodeURIComponent(`${calle}, ${alcaldia}, ${cp} ${ciudad}, México`);
export const enlaceMapa = `https://www.google.com/maps/search/?api=1&query=${lugar}`;
export const mapaIncrustado = `https://www.google.com/maps?q=${lugar}&hl=es-419&z=16&output=embed`;

/** Todo lo que falta por completar; se muestra en la terminal al compilar. */
export function listaPendientes(): string[] {
  const faltan: string[] = [];
  const buscar = (valor: unknown) => {
    if (typeof valor === 'string') {
      if (valor.startsWith('[PENDIENTE')) faltan.push(valor);
    } else if (valor && typeof valor === 'object') Object.values(valor).forEach(buscar);
  };
  buscar(negocio);
  if (!aseguradoras.length) faltan.push('[PENDIENTE: aseguradoras con convenio y logos autorizados]');
  if (!testimonios.length) faltan.push('[PENDIENTE: testimonios reales]');
  return faltan;
}
