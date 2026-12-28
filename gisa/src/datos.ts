/**
 * ============================================================
 *  GISA AGENTE DE SEGUROS · ARCHIVO DE DATOS
 * ============================================================
 *  Aquí se cambian los datos de contacto, los seguros, las
 *  preguntas del cotizador, las aseguradoras y las reseñas.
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
  // En tu Perfil de Empresa de Google: "Pedir reseñas" te da este enlace, que abre directo la ventana para escribirla.
  // Mientras falta, "También puedes dejarla en Google Maps" busca el negocio por nombre y dirección.
  resenasGoogle: '[PENDIENTE: enlace para dejar reseñas en Google]',

  // Solo se usa en el aviso de privacidad.
  responsable: '[PENDIENTE: nombre completo o razón social del responsable]',
};

/**
 * Redes sociales: sus iconos salen al final de la página.
 * Con un enlace '[PENDIENTE: ...]' el icono se ve pero no se puede presionar. Al pegar el enlace completo
 * se activa solo. Si no usas una red, borra su renglón.
 */
export const redes: { id: 'facebook' | 'instagram' | 'tiktok'; nombre: string; enlace: string }[] = [
  { id: 'facebook', nombre: 'Facebook', enlace: 'https://www.facebook.com/share/1aVKrcegam/' },
  // Para mostrarlas, quita las dos diagonales y pega el enlace.
  // { id: 'instagram', nombre: 'Instagram', enlace: '' },
  // { id: 'tiktok', nombre: 'TikTok', enlace: '' },
];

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
  duda: 'Hola, GISA. Tengo una duda sobre un seguro.',
  resena: 'Hola, GISA. Quiero dejar una reseña.',
};

/** Atajos de la ventana "Enviar mensaje": lo que se lee en el botón y lo que se escribe. */
export const atajos = [
  ...seguros.map((s) => ({ texto: s.nombre, mensaje: s.mensaje })),
  { texto: 'Revisar mi póliza', mensaje: mensajes.revision },
  { texto: 'Tengo una duda', mensaje: mensajes.duda },
];

// ------------------------------------------------------------
// 4. ASEGURADORAS Y RESEÑAS
// ------------------------------------------------------------
/** Oculta mientras esté vacía. Agrega solo logos con autorización de la aseguradora. Guarda los archivos en "public/aseguradoras". */
export const aseguradoras: { nombre: string; logo: string }[] = [
  // { nombre: 'Nombre de la aseguradora', logo: '/aseguradoras/archivo.svg' },
];

/**
 * Las reseñas llegan por WhatsApp desde el formulario del sitio. Para publicar una, cópiala aquí
 * tal como la escribió la persona, y solo si contestó que sí se puede publicar.
 * Si pidió que fuera sin su nombre, escribe 'Cliente de GISA' en "nombre".
 */
export const resenas: { nombre: string; texto: string; estrellas: 1 | 2 | 3 | 4 | 5; seguro?: string }[] = [
  // { nombre: 'Nombre del cliente', texto: 'Lo que escribió.', estrellas: 5, seguro: 'Gastos médicos' },
];

// ------------------------------------------------------------
// 5. PREGUNTAS FRECUENTES
// ------------------------------------------------------------
/** Temas para filtrar. "claves" son otras palabras con las que alguien podría buscar ese tema. */
export const temasPreguntas = [
  { id: 'contratar', nombre: 'Contratar', claves: 'agente asesor contratación' },
  { id: 'poliza', nombre: 'Póliza y pagos', claves: 'contrato' },
  { id: 'vida', nombre: 'Vida', claves: 'fallecer' },
  { id: 'gastos-medicos', nombre: 'Gastos médicos', claves: 'salud hospital enfermedad doctor' },
  { id: 'autos', nombre: 'Autos', claves: 'carro coche vehículo camioneta moto' },
  { id: 'empresariales', nombre: 'Empresas', claves: 'negocio empresarial pyme' },
] as const;

/** Cuántas se ven al abrir la página; las demás aparecen con "Ver más preguntas" o al buscar. */
export const preguntasALaVista = 6;

export const preguntasFrecuentes: {
  tema: (typeof temasPreguntas)[number]['id'];
  pregunta: string;
  respuesta: string;
  /** Otras palabras con las que alguien podría buscarla. No se muestran. */
  claves?: string;
}[] = [
  {
    tema: 'contratar',
    pregunta: '¿Qué diferencia hay entre un agente y una aseguradora?',
    respuesta:
      'La aseguradora es la empresa que te cubre y paga. El agente te ayuda a elegir, a contratar y a entender tu seguro. Nosotros somos agentes y tenemos convenio con varias aseguradoras, así que puedes comparar sin ir de una en una.',
    claves: 'corredor broker compañía diferencia',
  },
  {
    tema: 'contratar',
    pregunta: '¿Por qué importa que un agente esté certificado?',
    respuesta:
      'Porque en México un agente necesita autorización de la Comisión Nacional de Seguros y Fianzas, la autoridad que supervisa el sector. A cualquier agente puedes pedirle su cédula, que es la credencial que lo comprueba, y confirmarla con la Comisión.',
    claves: 'cédula cnsf confiable autorizado certificación',
  },
  {
    tema: 'poliza',
    pregunta: '¿Qué es el deducible?',
    respuesta:
      'Es la parte que pagas tú cuando usas el seguro, antes de que la aseguradora ponga el resto. Por lo general, un deducible más alto baja el precio del seguro, pero te toca pagar más si llegas a usarlo.',
    claves: 'pago costo bolsillo',
  },
  {
    tema: 'contratar',
    pregunta: '¿Qué necesito para pedir una cotización?',
    respuesta:
      'Muy poco: qué quieres asegurar y algunos datos generales, como edades o el modelo de tu auto. En este sitio no te pedimos información médica. Si para contratar hace falta algo más, tu asesor te explica qué y para qué.',
    claves: 'cotizar precio requisitos datos documentos papeles',
  },
  {
    tema: 'poliza',
    pregunta: '¿Qué hago si tengo un accidente o un robo?',
    respuesta:
      'Primero ponte a salvo y, si hay una emergencia, llama al 911. Después reporta lo que pasó a tu aseguradora, al teléfono que viene en tu póliza, y anota el número de reporte. Luego escríbenos para acompañarte en lo que sigue.',
    claves: 'siniestro choque chocar choqué reportar emergencia robaron coche carro auto casa ajustador',
  },
  {
    tema: 'contratar',
    pregunta: '¿Tengo que ir a su oficina?',
    respuesta:
      'Para pedir una cotización, no: puedes hacerlo por WhatsApp. Si prefieres hablar en persona, escríbenos antes para ponernos de acuerdo en el día y la hora.',
    claves: 'presencial cita visitar dirección ubicación',
  },
  {
    tema: 'contratar',
    pregunta: '¿Puedo cambiar de agente sin cancelar mi seguro?',
    respuesta:
      'En muchas aseguradoras, sí. Se pide por escrito y tu póliza sigue vigente. Cada una tiene su trámite y puede pedirte estar al corriente en tus pagos. No canceles nada hasta tener la confirmación.',
    claves: 'cambio de asesor otro agente',
  },
  {
    tema: 'contratar',
    pregunta: '¿Qué pasa si omito un dato al contratar?',
    respuesta:
      'La aseguradora puede cancelar el contrato y no pagar, incluso si ese dato no tuvo que ver con lo que pasó. Contesta todo con la verdad y, si una pregunta no se entiende, pídele a tu asesor que te la explique.',
    claves: 'mentir ocultar información declarar cuestionario',
  },
  {
    tema: 'poliza',
    pregunta: '¿Qué es la suma asegurada?',
    respuesta:
      'Es lo máximo que la aseguradora puede pagar por lo que contrataste. Una suma más alta te protege mejor y suele costar más, así que conviene elegirla según lo que de verdad podrías perder.',
    claves: 'límite máximo cobertura monto cantidad',
  },
  {
    tema: 'poliza',
    pregunta: '¿Qué es la prima?',
    respuesta:
      'Es el precio de tu seguro: lo que pagas por estar protegido durante el periodo que contrataste. Puede pagarse completa o, si tu plan lo permite, en partes. A veces pagar en partes cuesta un poco más.',
    claves: 'precio costo mensualidad pagar cuánto cuesta anual',
  },
  {
    tema: 'poliza',
    pregunta: '¿Qué pasa si me atraso en un pago?',
    respuesta:
      'Después de la fecha de pago hay un plazo que puede ir de 3 a 30 días, según tu póliza. Si termina y no has pagado, el seguro deja de cubrirte, y pagar más tarde no siempre lo reactiva. Si ves que no alcanzas, avísanos antes.',
    claves: 'vencido tarde tiempo olvidé pagué pagar cancelar prima recibo gracia',
  },
  {
    tema: 'poliza',
    pregunta: '¿Qué son las exclusiones?',
    respuesta:
      'Son los casos que tu seguro no cubre. Vienen en las condiciones generales, el documento largo que acompaña a la póliza. Léelas antes de contratar; si alguna no queda clara, pídenos un ejemplo.',
    claves: 'no cubre letra chica',
  },
  {
    tema: 'poliza',
    pregunta: '¿Cada cuándo conviene revisar mi póliza?',
    respuesta:
      'Una vez al año, antes de renovar, y cada vez que algo importante cambie: una boda, un hijo, una casa, un auto o un negocio nuevo.',
    claves: 'renovación renovar actualizar',
  },
  {
    tema: 'poliza',
    pregunta: '¿Qué hago si la aseguradora no quiere pagar?',
    respuesta:
      'Pide la respuesta por escrito, con el motivo y la parte de la póliza en que se basa. Puedes reclamar en la unidad de atención a usuarios de la aseguradora o, sin costo, en la Condusef, la comisión que defiende a los usuarios de servicios financieros.',
    claves: 'rechazo negó queja reclamación demanda',
  },
  {
    tema: 'vida',
    pregunta: '¿Cuánto seguro de vida necesito?',
    respuesta:
      'Depende de quién vive de tu ingreso. Suma tus deudas y lo que tu familia gasta al año por el número de años que quieras cubrir, y réstale tus ahorros. Con esa cuenta, un asesor te ayuda a encontrar un plan que puedas pagar.',
    claves: 'cantidad suma familia hipoteca calcular',
  },
  {
    tema: 'vida',
    pregunta: '¿Puedo cambiar a mis beneficiarios?',
    respuesta:
      'Por lo general sí, cuando quieras y por escrito con la aseguradora. La excepción es cuando los nombraste como irrevocables, es decir, de forma definitiva.',
    claves: 'divorcio esposa esposo hijos quién cobra herencia',
  },
  {
    tema: 'vida',
    pregunta: '¿Puedo dejarle el seguro a un menor de edad?',
    respuesta:
      'Hay que planearlo bien. La recomendación oficial es no nombrar directamente a menores, ni a un adulto para que cobre por ellos, porque esa persona solo tendría una obligación moral de entregarles el dinero. Antes de decidir, consúltalo con tu asesor y con un notario.',
    claves: 'hijos niños beneficiario tutor herencia',
  },
  {
    tema: 'vida',
    pregunta: '¿Cómo sé si un familiar que falleció tenía seguro de vida?',
    respuesta:
      'La Condusef, la comisión que defiende a los usuarios de servicios financieros, lo averigua sin costo con un servicio llamado SIAB-Vida. Se pide en línea o en sus oficinas, con tu identificación y el acta de defunción. Si eres beneficiario, te dicen a qué aseguradora acudir.',
    claves: 'murió muerte fallecimiento buscar póliza beneficiario cobrar',
  },
  {
    tema: 'gastos-medicos',
    pregunta: '¿Qué es el coaseguro?',
    respuesta:
      'Es el porcentaje de la cuenta que pagas tú después del deducible. Con un coaseguro de 10%, por ejemplo, pagas 10 de cada 100 pesos de lo que resta. Muchas pólizas le ponen un tope; pregunta cuál es el tuyo.',
    claves: 'porcentaje hospital pagar',
  },
  {
    tema: 'gastos-medicos',
    pregunta: '¿Cubre enfermedades que ya tenía?',
    respuesta:
      'Por lo general, no. Se llaman preexistentes porque empezaron antes de contratar, y cada aseguradora las revisa distinto. Dilo desde el principio con tu asesor; en este sitio no hace falta que escribas datos de salud.',
    claves: 'preexistencia diabetes hipertensión padecimiento embarazo',
  },
  {
    tema: 'gastos-medicos',
    pregunta: '¿Me cubre desde el primer día?',
    respuesta:
      'No todo. Los accidentes suelen cubrirse desde el inicio, pero algunas enfermedades y la maternidad tienen un periodo de espera: un tiempo que debe pasar desde que contratas. La lista viene en tu póliza.',
    claves: 'embarazo parto bebé espera cuándo empieza cirugía',
  },
  {
    tema: 'gastos-medicos',
    pregunta: '¿Puedo atenderme en cualquier hospital?',
    respuesta:
      'Depende del plan. Cada uno trae su lista de hospitales y médicos; fuera de ella puedes pagar más o quedarte sin cobertura. Dinos cuáles prefieres y lo tomamos en cuenta al comparar.',
    claves: 'doctor médico clínica red convenio',
  },
  {
    tema: 'autos',
    pregunta: '¿Es obligatorio asegurar mi auto?',
    respuesta:
      'Sí, por lo menos contra daños a otras personas. Lo exigen en la Ciudad de México y en las carreteras federales, y circular sin ese seguro puede costarte una multa. Ojo: el seguro básico no paga los daños de tu propio auto.',
    claves: 'ley multa tránsito terceros carretera responsabilidad civil',
  },
  {
    tema: 'autos',
    pregunta: '¿Qué diferencia hay entre cobertura básica, limitada y amplia?',
    respuesta:
      'La básica paga los daños que causes a otras personas. La limitada agrega el robo total de tu auto. La amplia incluye además los daños de tu propio auto en un choque. Los detalles cambian entre aseguradoras.',
    claves: 'responsabilidad civil robo total daños materiales terceros tipos',
  },
  {
    tema: 'autos',
    pregunta: '¿Qué no debo hacer en un choque?',
    respuesta:
      'No te vayas del lugar, no firmes nada y no llegues a un arreglo con la otra persona antes de que llegue el ajustador, que es quien revisa el choque por parte de la aseguradora. Mientras llega, toma fotos y anota las placas.',
    claves: 'accidente ajustador arreglo fotos golpe',
  },
  {
    tema: 'autos',
    pregunta: '¿Qué es una flotilla?',
    respuesta:
      'Son varios vehículos asegurados en un mismo contrato, por lo general de una empresa. Así llevas un solo trámite y una sola fecha de renovación. El número mínimo de unidades cambia con cada aseguradora.',
    claves: 'camionetas unidades reparto empresa varios',
  },
  {
    tema: 'empresariales',
    pregunta: '¿Qué seguro necesita un negocio pequeño?',
    respuesta:
      'Empieza por lo que más te costaría reponer: el local, la mercancía o el equipo. Después piensa en los daños que tu negocio puede causar a clientes o vecinos. Muchas aseguradoras juntan todo en una sola póliza.',
    claves: 'pyme local tienda restaurante comercio incendio robo',
  },
  {
    tema: 'empresariales',
    pregunta: '¿Qué es la responsabilidad civil?',
    respuesta:
      'Es la obligación de pagar los daños que le causas a alguien más. El seguro cubre ese pago hasta la suma que contrates; por ejemplo, si un cliente se lastima en tu local por un piso mojado.',
    claves: 'terceros demanda cliente daños',
  },
  {
    tema: 'empresariales',
    pregunta: '¿Puedo asegurar a mis empleados?',
    respuesta:
      'Sí. Hay seguros de vida y de gastos médicos para grupos, que la empresa contrata como prestación. Cada aseguradora pide un número mínimo de personas. No reemplazan al Seguro Social, que es obligatorio.',
    claves: 'trabajadores grupo colectivo prestaciones imss equipo',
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
export const enlaceResenaGoogle = listo(negocio.resenasGoogle)
  ? negocio.resenasGoogle
  : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${negocio.nombre}, `)}${lugar}`;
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
  buscar(redes);
  if (!aseguradoras.length) faltan.push('[PENDIENTE: aseguradoras con convenio y logos autorizados]');
  if (!resenas.length) faltan.push('[PENDIENTE: primeras reseñas reales]');
  return faltan;
}
