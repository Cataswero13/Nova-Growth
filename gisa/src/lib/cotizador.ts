/**
 * Cotizador guiado. Todo ocurre en el navegador del visitante:
 * no guarda nada ni envía datos; solo arma el enlace de WhatsApp.
 */

/** Deja un teléfono mexicano en 10 dígitos, o null si no es válido. */
export function limpiarTelefono(texto: string): string | null {
  let n = texto.replace(/\D/g, '');
  if (n.length === 13 && n.startsWith('521')) n = n.slice(3);
  else if (n.length === 12 && n.startsWith('52')) n = n.slice(2);
  return /^[1-9]\d{9}$/.test(n) ? n : null;
}

/** 5512345678 → 55 1234 5678 · 7771234567 → 777 123 4567 */
export function formatoTelefono(n: string): string {
  return /^(55|56|33|81)/.test(n)
    ? `${n.slice(0, 2)} ${n.slice(2, 6)} ${n.slice(6)}`
    : `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
}

export function iniciarCotizador() {
  const form = document.querySelector<HTMLFormElement>('[data-cotizador]');
  if (!form) return;

  const uno = <T extends Element = HTMLElement>(sel: string, en: ParentNode = form) => en.querySelector<T>(sel)!;
  const todos = <T extends Element = HTMLElement>(sel: string, en: ParentNode = form) => [...en.querySelectorAll<T>(sel)];

  const base = form.dataset.base!;
  const estado = uno('[data-estado]');
  const enviar = uno<HTMLAnchorElement>('[data-enviar]');
  const reintentar = uno<HTMLAnchorElement>('[data-reintentar]');
  const nombre = uno<HTMLInputElement>('#c-nombre');
  const telefono = uno<HTMLInputElement>('#c-telefono');
  let paso = 1;
  let elegido: HTMLButtonElement | null = null;

  form.reset(); // algunos navegadores recuerdan lo escrito al recargar

  const vacio = uno('[data-vista]').textContent!;
  const avisar = (mensaje: string) => document.dispatchEvent(new CustomEvent('gisa:seguro', { detail: mensaje }));

  const grupo = () => uno(`[data-grupo="${elegido!.dataset.elegir}"]`);
  const preguntas = () => todos('[data-pregunta]', grupo()).filter((p) => !p.hidden);
  const respuesta = (p: HTMLElement) =>
    p.dataset.tipo === 'opcion' || p.dataset.tipo === 'varias'
      ? todos<HTMLInputElement>('input:checked', p).map((i) => i.value).join(', ')
      : uno<HTMLInputElement>('input', p).value.trim().replace(/\s+/g, ' ');

  function irA(nuevo: number, enfocar = true) {
    paso = nuevo;
    todos('[data-paso]').forEach((p) => (p.hidden = Number(p.dataset.paso) !== paso));
    const visible = Math.min(paso, 3);
    todos('[data-tramo]').forEach((t) => t.classList.toggle('lleno', Number(t.dataset.tramo) <= visible));
    estado.textContent = paso > 3 ? 'Listo' : `Paso ${paso} de 3${elegido ? `: ${elegido.textContent!.trim()}` : ''}`;
    actualizar();
    if (enfocar) {
      uno('h3', uno(`[data-paso="${paso}"]`)).focus({ preventScroll: true });
      // Si el inicio del formulario quedó fuera de la pantalla, regresa a él.
      const arriba = form!.getBoundingClientRect().top;
      if (arriba < 60 || arriba > innerHeight * 0.6) form!.scrollIntoView({ block: 'start' });
    }
  }

  function error(caja: HTMLElement, mensaje: string) {
    const aviso = uno('[data-error]', caja);
    aviso.textContent = mensaje;
    aviso.hidden = !mensaje;
    todos<HTMLInputElement>('input', caja).forEach((i) =>
      mensaje ? i.setAttribute('aria-invalid', 'true') : i.removeAttribute('aria-invalid'),
    );
  }

  /** Marca lo que falta y lleva el cursor al primer campo por corregir. */
  function revisar(cajas: [HTMLElement, string][]) {
    cajas.forEach(([caja, mensaje]) => error(caja, mensaje));
    const primera = cajas.find(([, mensaje]) => mensaje)?.[0];
    if (primera) uno<HTMLInputElement>('input', primera).focus();
    return !primera;
  }

  const paso2Completo = () =>
    revisar(
      preguntas().map((p) => {
        const r = respuesta(p);
        if (p.dataset.tipo === 'numero') return [p, /^[1-9]\d*$/.test(r) ? '' : 'Escribe un número, por ejemplo 5.'];
        if (p.dataset.tipo === 'texto') return [p, r ? '' : 'Escribe tu respuesta para continuar.'];
        return [p, r ? '' : 'Elige una opción para continuar.'];
      }),
    );

  const paso3Completo = () =>
    revisar([
      [nombre.parentElement!, nombre.value.trim() ? '' : 'Escribe tu nombre.'],
      [telefono.parentElement!, limpiarTelefono(telefono.value) ? '' : 'Escribe tu teléfono a 10 dígitos.'],
    ]);

  /** Escribe el mensaje con lo contestado hasta ahora, lo muestra y lo pone en los enlaces. */
  function actualizar() {
    const vista = uno('[data-vista]');
    if (!elegido) {
      vista.textContent = vacio;
      return;
    }
    const quien = nombre.value.trim().replace(/\s+/g, ' ');
    const tel = limpiarTelefono(telefono.value);
    const contestadas = preguntas().filter(respuesta).map((p) => `- ${p.dataset.resumen}: ${respuesta(p)}`);
    const mensaje = [
      `Hola, GISA. ${quien ? `Soy ${quien} y quiero` : 'Quiero'} cotizar ${elegido.dataset.frase}.`,
      ...(contestadas.length ? ['', ...contestadas] : []),
      ...(tel ? ['', `Mi teléfono es ${formatoTelefono(tel)}.`] : []),
    ].join('\n');
    vista.textContent = mensaje;
    enviar.href = reintentar.href = `${base}?text=${encodeURIComponent(mensaje)}`;
  }

  todos<HTMLButtonElement>('[data-elegir]').forEach((b) =>
    b.addEventListener('click', () => {
      elegido = b;
      todos('[data-elegir]').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      todos('[data-grupo]').forEach((g) => (g.hidden = g.dataset.grupo !== b.dataset.elegir));
      // El botón flotante habla del seguro que elegiste.
      avisar(b.dataset.mensaje!);
      irA(2);
    }),
  );

  form.addEventListener('change', (e) => {
    const caja = (e.target as HTMLElement).closest<HTMLElement>('[data-pregunta]');
    if (!caja) return;
    error(caja, '');
    // Muestra solo las preguntas que corresponden a la respuesta.
    todos(`[data-si="${caja.dataset.pregunta}"]`, grupo()).forEach((p) => {
      p.hidden = p.dataset.siValor !== respuesta(caja);
    });
    actualizar();
  });

  form.addEventListener('input', (e) => {
    const caja = (e.target as HTMLElement).closest<HTMLElement>('[data-pregunta], [data-campo]');
    if (caja && !uno('[data-error]', caja).hidden) error(caja, '');
    actualizar();
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (paso === 2 && paso2Completo()) irA(3);
    else if (paso === 3) enviar.click();
  });

  enviar.addEventListener('click', (e) => {
    if (!paso3Completo()) return e.preventDefault();
    actualizar();
    // Deja que el enlace se abra antes de cambiar de pantalla.
    setTimeout(() => irA(4), 0);
  });

  todos('[data-regresar]').forEach((b) => b.addEventListener('click', () => irA(paso - 1)));

  uno('[data-otra]').addEventListener('click', () => {
    form.reset();
    todos('[data-si]').forEach((p) => (p.hidden = true));
    todos('[data-elegir]').forEach((o) => o.setAttribute('aria-pressed', 'false'));
    elegido = null;
    avisar('');
    irA(1);
  });

  irA(1, false);
}
