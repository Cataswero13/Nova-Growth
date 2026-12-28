/**
 * Formulario de reseñas. Igual que el cotizador, no guarda ni envía nada:
 * escribe el mensaje y lo abre en el WhatsApp de quien opina.
 */
export function iniciarResena() {
  const form = document.querySelector<HTMLFormElement>('[data-resena]');
  const final = document.querySelector<HTMLElement>('[data-resena-lista]');
  if (!form || !final) return;

  const parte = (nombre: string) => form.querySelector<HTMLElement>(`[data-parte="${nombre}"]`)!;
  const enviar = form.querySelector<HTMLAnchorElement>('[data-enviar-resena]')!;
  const reintentar = final.querySelector<HTMLAnchorElement>('[data-reintentar-resena]')!;
  const valor = form.querySelector<HTMLElement>('[data-valor]')!;
  form.reset(); // algunos navegadores recuerdan lo escrito al recargar

  const leer = () => {
    const d = new FormData(form);
    const t = (campo: string) => String(d.get(campo) ?? '').trim();
    return {
      estrellas: t('estrellas'),
      texto: t('texto').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n'),
      nombre: t('nombre').replace(/\s+/g, ' '),
      seguro: t('seguro'),
      permiso: t('permiso'),
    };
  };

  function marcar(caja: HTMLElement, mensaje: string) {
    const aviso = caja.querySelector<HTMLElement>('[data-error]')!;
    aviso.textContent = mensaje;
    aviso.hidden = !mensaje;
    caja
      .querySelectorAll('input, textarea')
      .forEach((c) => (mensaje ? c.setAttribute('aria-invalid', 'true') : c.removeAttribute('aria-invalid')));
  }

  function completo() {
    const r = leer();
    const faltas: [string, string][] = [
      ['estrellas', r.estrellas ? '' : 'Elige de 1 a 5 estrellas.'],
      ['texto', r.texto ? '' : 'Escribe cómo te fue.'],
      ['nombre', r.nombre ? '' : 'Escribe tu nombre.'],
      ['permiso', r.permiso ? '' : 'Elige una opción.'],
    ];
    faltas.forEach(([nombre, mensaje]) => marcar(parte(nombre), mensaje));
    const primera = faltas.find(([, mensaje]) => mensaje)?.[0];
    if (primera) parte(primera).querySelector<HTMLElement>('input, textarea')!.focus();
    return !primera;
  }

  function enlazar() {
    const r = leer();
    valor.textContent = r.estrellas ? `${r.estrellas} de 5` : '';
    const mensaje = [
      'Hola, GISA. Quiero dejar una reseña.',
      '',
      `Calificación: ${r.estrellas} de 5 estrellas`,
      r.texto,
      '',
      `Nombre: ${r.nombre}`,
      ...(r.seguro ? [`Seguro: ${r.seguro}`] : []),
      `¿La pueden publicar?: ${r.permiso}`,
    ].join('\n');
    enviar.href = reintentar.href = `${form!.dataset.base}?text=${encodeURIComponent(mensaje)}`;
  }

  const alCambiar = (e: Event) => {
    const caja = (e.target as HTMLElement).closest<HTMLElement>('[data-parte]');
    if (caja && !caja.querySelector<HTMLElement>('[data-error]')!.hidden) marcar(caja, '');
    enlazar();
  };
  form.addEventListener('input', alCambiar);
  form.addEventListener('change', alCambiar);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    enviar.click();
  });

  const ver = (listo: boolean) => {
    form.hidden = listo;
    final.hidden = !listo;
  };
  enviar.addEventListener('click', (e) => {
    if (!completo()) return e.preventDefault();
    enlazar();
    // Deja que el enlace se abra antes de cambiar de pantalla.
    setTimeout(() => {
      ver(true);
      final.querySelector<HTMLElement>('[tabindex]')!.focus();
    }, 0);
  });
  final.querySelector('[data-corregir]')!.addEventListener('click', () => {
    ver(false);
    form.querySelector<HTMLElement>('#r-texto')!.focus();
  });
}
