/** Buscador de preguntas frecuentes: filtra las que ya están en la página, sin consultar nada afuera. */

/** Quita acentos, signos y mayúsculas: "¿Qué es la PÓLIZA?" → "que es la poliza". */
export const simple = (t: string) =>
  t
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const RELLENO = new Set(
  'a al algo asegurar aseguro como con cual cuando de del donde el en es esta este esto fue ha hago hay he la las le les lo los me mi mis necesito no o para pero por porque puedo que quiero se seguro seguros ser si sin sobre son soy su sus te tengo tiene tu tus un una unas uno unos y ya yo'.split(
    ' ',
  ),
);

/** Palabras que sí ayudan a buscar, en singular para que "autos" encuentre "auto". */
export function palabras(busqueda: string) {
  const todas = simple(busqueda)
    .split(' ')
    .filter((p) => p.length > 1);
  const utiles = todas.filter((p) => !RELLENO.has(p));
  return (utiles.length ? utiles : todas).map((p) =>
    p.length > 5 && p.endsWith('es') ? p.slice(0, -2) : p.length > 3 && p.endsWith('s') ? p.slice(0, -1) : p,
  );
}

export function iniciarPreguntas() {
  const raiz = document.querySelector<HTMLElement>('[data-preguntas]');
  if (!raiz) return;
  const uno = <T extends Element = HTMLElement>(sel: string) => raiz.querySelector<T>(sel)!;

  const lista = uno('[data-lista]');
  const busca = uno<HTMLInputElement>('[data-busca]');
  const cuenta = uno('[data-cuenta]');
  const invita = uno('[data-invita]');
  const invitaTitulo = uno('[data-invita-titulo]');
  const preguntar = uno<HTMLAnchorElement>('[data-preguntar]');
  const enlaceInicial = preguntar.href;
  const temas = [...raiz.querySelectorAll<HTMLButtonElement>('[data-tema]')];
  const mas = raiz.querySelector<HTMLButtonElement>('[data-mas]');
  const masTexto = mas?.querySelector<HTMLElement>('[data-mas-texto]');
  const textoMas = masTexto?.textContent ?? '';
  const filas = [...lista.querySelectorAll<HTMLDetailsElement>('details')].map((el) => ({
    el,
    titulo: ` ${simple(el.querySelector('h3')!.textContent!)}`,
    tema: el.dataset.preguntaDe!,
    texto: ` ${simple(`${el.querySelector('h3')!.textContent} ${el.querySelector('p')!.textContent} ${el.dataset.claves}`)}`,
  }));

  let tema = '';
  let abiertas = false;
  busca.value = '';

  function filtrar() {
    const escrito = busca.value.trim().replace(/\s+/g, ' ');
    const buscadas = palabras(escrito);
    const filtrando = Boolean(tema || buscadas.length);
    // Cada palabra cuenta si es el inicio de alguna palabra de la pregunta, la respuesta o sus claves.
    // Si ninguna pregunta las tiene todas, quedan las que tengan más, con la mitad como mínimo.
    const tantos = filas.map((f) => buscadas.filter((p) => f.texto.includes(` ${p}`)).length);
    const mejor = Math.max(...tantos);
    const minimo = mejor * 2 >= buscadas.length ? mejor : Infinity;
    let n = 0;
    filas.forEach(({ el, tema: suyo }, i) => {
      const va = (!tema || tema === suyo) && (!buscadas.length || (mejor > 0 && tantos[i] >= minimo));
      el.hidden = !va;
      if (!va) el.open = false;
      if (va) n++;
    });
    // Primero las que traen lo buscado en el título; sin búsqueda regresan a su orden.
    const enTitulo = (f: (typeof filas)[number]) => buscadas.filter((p) => f.titulo.includes(` ${p}`)).length;
    const orden = (buscadas.length ? [...filas].sort((a, b) => enTitulo(b) - enTitulo(a)) : filas).map((f) => f.el);
    if (orden.some((el, i) => lista.children[i] !== el)) lista.append(...orden);
    lista.classList.toggle('todas', filtrando || abiertas);
    lista.hidden = n === 0;
    invita.hidden = !buscadas.length;
    invitaTitulo.textContent = n ? '¿No es lo que buscabas?' : 'No tenemos esa pregunta aquí';
    invita.classList.toggle('mt-10', n > 0);
    if (mas) mas.hidden = filtrando;
    cuenta.textContent = !filtrando ? '' : n === 0 ? 'Sin resultados' : n === 1 ? '1 pregunta' : `${n} preguntas`;
    preguntar.href = escrito
      ? `${preguntar.dataset.base}?text=${encodeURIComponent(`Hola, GISA. Tengo una duda: ${escrito}`)}`
      : enlaceInicial;
  }

  function elegirTema(nuevo: string) {
    tema = nuevo;
    temas.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.tema === tema)));
  }

  temas.forEach((t) =>
    t.addEventListener('click', () => {
      elegirTema(tema === t.dataset.tema ? '' : t.dataset.tema!);
      filtrar();
    }),
  );

  busca.addEventListener('input', () => {
    // Al escribir se busca en todos los temas.
    if (busca.value.trim()) elegirTema('');
    filtrar();
  });

  mas?.addEventListener('click', () => {
    abiertas = !abiertas;
    mas.setAttribute('aria-expanded', String(abiertas));
    masTexto!.textContent = abiertas ? masTexto!.dataset.menos! : textoMas;
    filtrar();
    if (abiertas) lista.querySelector<HTMLElement>('.extra summary')?.focus({ preventScroll: true });
    else raiz.closest('section')!.scrollIntoView();
  });

  filtrar();
}
