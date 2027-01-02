(() => {
  const raiz = document.documentElement, quieto = matchMedia('(prefers-reduced-motion:reduce)');
  const tomas = [...document.querySelectorAll('.toma')], fichas = [...document.querySelectorAll('.fichas button')];
  const pausa = document.querySelector('.pausa'), escenario = document.querySelector('.escenario');
  document.querySelector('.copiar')?.addEventListener('click', async e => {
    const b = e.currentTarget, t = b.firstChild;
    b.style.minWidth = b.offsetWidth + 'px';
    try { await navigator.clipboard.writeText(b.dataset.correo); t.data = 'Correo copiado'; setTimeout(() => t.data = b.dataset.correo, 2000); } catch {}
  });
  const menu = document.querySelector('.menu');
  menu.addEventListener('click', e => { if (e.target.closest('a')) menu.open = false; });
  addEventListener('keydown', e => { if (e.key === 'Escape') menu.open = false; });

  const sueltas = () => document.querySelectorAll('.espera').forEach(t => t.classList.remove('espera'));
  if (document.readyState === 'complete') sueltas(); else addEventListener('load', sueltas);

  const paquete = document.querySelector('.paquete');
  const armar = () => {
    if (!paquete) return;
    const x = [...paquete.querySelectorAll('input:checked')];
    paquete.querySelector('.elegido').textContent = x.map(i => i.value).join(' + ');
    const texto = 'Hola, quiero Umbral Reconocimiento con:\r\n' + x.map(i => '- ' + (i.dataset.correo || i.value)).join('\r\n') + '\r\n\r\nCantidad de cámaras: ';
    paquete.querySelector('.boton').href = 'mailto:hola@umbralsecurity.com?subject=Umbral%20Reconocimiento&body=' + encodeURIComponent(texto);
  };
  paquete?.addEventListener('change', armar);
  paquete?.addEventListener('submit', e => e.preventDefault());
  armar();

  if (escenario) {
    let actual = 0;

    const pausar = si => {
      escenario.classList.toggle('quieta', si);
      pausa.setAttribute('aria-label', si ? 'Reanudar animación' : 'Pausar animación');
    };
    const mostrar = i => {
      actual = i;
      tomas.forEach((t, k) => { t.classList.toggle('activa', k === i); t.setAttribute('aria-hidden', k !== i); });
      fichas.forEach((f, k) => f.setAttribute('aria-pressed', k === i));
    };
    fichas.forEach((f, i) => {
      f.addEventListener('click', () => { mostrar(i); pausar(true); });
      f.addEventListener('animationend', () => mostrar((actual + 1) % tomas.length));
    });
    pausa.addEventListener('click', () => pausar(!escenario.classList.contains('quieta')));
    pausar(quieto.matches);
    mostrar(0);
  }

  const vistas = [...document.querySelectorAll('.vista')], pasos = [...document.querySelectorAll('.pasos li')];
  const anima = !quieto.matches && 'IntersectionObserver' in window;
  if (anima) raiz.classList.add('anima');

  const escribir = p => {
    const texto = p.dataset.texto ||= p.textContent;
    clearInterval(p.reloj);
    p.setAttribute('aria-label', texto);
    p.style.minHeight = p.offsetHeight + 'px';
    let n = 0;
    p.textContent = '';
    p.reloj = setInterval(() => { p.textContent = texto.slice(0, ++n); if (n >= texto.length) clearInterval(p.reloj); }, 55);
  };
  const activar = (e, si = true) => {
    e.classList.toggle('ve', si);
    if (si && e.matches('.busca')) escribir(e.querySelector('p'));
  };

  let paso = -1;
  const irA = i => {
    if (i === paso) return;
    paso = i;
    pasos.forEach((p, k) => p.classList.toggle('actual', k === i));
    vistas.forEach((v, k) => {
      v.classList.toggle('activa', k === i);
      v.setAttribute('aria-hidden', k !== i);
      if (anima) v.querySelectorAll('.busca,.plano,.aviso,.pasadas').forEach(e => activar(e, k === i));
    });
  };

  const luces = [...document.querySelectorAll('.mision-grande h2 span')], control = document.querySelector('.control');
  const visor = document.querySelector('.visor');
  const tope = x => Math.max(0, Math.min(1, x));
  const alMover = () => {
    const alto = innerHeight;
    if (pasos.length && visor.getBoundingClientRect().top < alto * .8) {
      const guia = visor.offsetWidth < innerWidth * .8 ? alto * .55 : alto * .78;
      let i = 0;
      pasos.forEach((p, k) => { if (p.getBoundingClientRect().top < guia) i = k; });
      irA(i);
    }
    if (!anima) return;
    if (luces.length) {
      const c = luces[0].parentElement.getBoundingClientRect(), avance = tope((alto * .85 - c.top) / (alto * .5));
      luces.forEach((l, i) => l.classList.toggle('luz', avance * luces.length > i));
    }
    if (control) control.style.setProperty('--abre', tope((alto - control.getBoundingClientRect().top) / (alto * .6)).toFixed(3));
  };
  let pendiente = false;
  const pedir = () => { if (!pendiente) { pendiente = true; requestAnimationFrame(() => { pendiente = false; alMover(); }); } };
  addEventListener('scroll', pedir, { passive: true });
  addEventListener('resize', pedir);

  if (!anima) return alMover();

  document.querySelectorAll('section:not(.escenario):not(.ficha):not(.mision-grande) h2').forEach(h => {
    let n = 0;
    const partir = nodo => [...nodo.childNodes].forEach(c => {
      if (c.nodeType !== 3) return partir(c);
      const f = document.createDocumentFragment();
      c.textContent.split(/(\s+)/).forEach(w => {
        if (!w.trim()) return f.append(w);
        const m = document.createElement('span'), d = document.createElement('span');
        m.className = 'mascara'; d.style.setProperty('--n', n++); d.textContent = w; m.append(d); f.append(m);
      });
      c.replaceWith(f);
    });
    partir(h);
    h.classList.add('entra');
  });

  const ver = new IntersectionObserver(filas => filas.forEach(({ intersectionRatio, boundingClientRect, target }) => {
    if (intersectionRatio < .3 && boundingClientRect.top > 0) return;
    ver.unobserve(target);
    activar(target);
  }), { threshold: [0, .3] });
  document.querySelectorAll('.rejilla .foto,.rejilla .aviso,.rejilla .busca,.rejilla .plano,.rejilla .pasadas,.versiones .lienzo,.ficha .lienzo,.entra,dl div,.control li,.fundador').forEach(e => ver.observe(e));

  if (escenario) new IntersectionObserver(([f]) => escenario.classList.toggle('fuera', !f.isIntersecting)).observe(escenario);
  alMover();
})();
