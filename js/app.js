/* Navegación y pantallas. La dirección (#/1B) decide qué se muestra. */
OC.app = (function () {
  const { el, at } = OC.ui, raiz = document.getElementById('contenido'), menu = document.getElementById('menu');
  let pendiente = null;                                   // datos que un enlace deja listos para otra pantalla
  const { punto } = OC, movil = () => matchMedia('(max-width:859px)').matches, lateral = document.querySelector('.lateral'), abre = document.getElementById('abre');
  const portada = { filtro: 0, busca: '', y: 0 };           // para volver al inicio tal como estaba
  const enlace = (e, href) => at(e, { href });

  function pintarMenu(t) {
    const todos = enlace(el('a.nav-link' + (t ? '' : '.activo'), 'Todos los ejercicios'), '#/');
    if (!t) todos.setAttribute('aria-current', 'page');
    todos.onclick = () => cerrar();
    menu.replaceChildren(todos);
    let u = 0;
    for (const tema of OC.temas) {
      if (tema.u !== u) menu.append(el('span.menu-t', 'Unidad ' + (u = tema.u)));
      const act = t && t.tema.n === tema.n, a = enlace(el('a.nav-link' + (act ? '.activo' : ''), el('span.mono', tema.n), el('span.f', tema.t), el('span.mono', String(tema.tipos.length))), '#/' + tema.tipos[0].id);
      const sub = el('div.submenu', tema.tipos.map(x => { const s = enlace(el('a.nav-link', el('span.punto'), x.t), '#/' + x.id); if (act && x.id === t.id) s.setAttribute('aria-current', 'page'); s.addEventListener('click', () => cerrar()); return s; }));
      sub.hidden = !act;
      a.onclick = e => { if (movil()) { e.preventDefault(); sub.hidden = !sub.hidden; } };   // en el celular el tema despliega su lista
      menu.append(a, sub);
    }
  }

  const llano = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function inicio() {
    const secs = OC.temas.map(tm => {
      const cs = tm.tipos.map(x => Object.assign(enlace(el('a.card', el('span.id.mono', punto(x.id)), el('span.ti', x.t), el('span.de', x.corta), el('span.ej.mono', x.muestra)), '#/' + x.id), { texto: llano([x.t, x.h1 || '', x.corta, x.claves || '', tm.t, tm.dia, tm.tarea].join(' ')) }));
      return { tm, cs, nodo: el('section.tema', el('div.tema-t', el('span.mono', tm.n), el('h2', tm.t), el('small', `${tm.dia} · ${tm.tarea} · ${tm.tipos.length} tipos`)), el('div.rejilla', cs)) };
    });
    const nada = el('p.nota', 'Ningún ejercicio coincide. Prueba con otra palabra, por ejemplo «mux», «jk» o «karnaugh».');
    const ops = [['Todos', () => true], ['Unidad 1', s => s.tm.u === 1], ['Unidad 2', s => s.tm.u === 2], ...OC.temas.map(tm => [tm.t, s => s.tm === tm])];
    const aplicar = () => {
      const ps = llano(portada.busca).split(/\s+/).filter(Boolean); let hay = 0;
      secs.forEach(s => { let k = 0; s.cs.forEach(c => { c.hidden = !ps.every(p => c.texto.includes(p)); k += !c.hidden; }); s.nodo.hidden = !k || !ops[portada.filtro][1](s); hay += !s.nodo.hidden; });
      nada.hidden = hay > 0; botones.forEach((b, i) => b.setAttribute('aria-pressed', String(i === portada.filtro)));
    };
    const botones = ops.map(([tx], i) => { const b = at(el('button', tx), { type: 'button' }); b.onclick = () => { portada.filtro = i; aplicar(); }; return b; });
    const busca = at(el('input.busca'), { type: 'search', placeholder: 'Buscar: mux, jk, overflow, mealy…', 'aria-label': 'Buscar ejercicio', autocomplete: 'off', enterkeyhint: 'search' });
    busca.value = portada.busca; busca.oninput = () => { portada.busca = busca.value; aplicar(); };
    raiz.replaceChildren(el('header.cab.inicio', el('span.ceja', 'Organización Computacional 0964 · Unidades 1 y 2'), el('h1', '¿Qué ejercicio quieres resolver?'), el('p', 'Elige un tema y el tipo de ejercicio. Cada solución deja constancia de todo el procedimiento y nombra la regla aplicada en cada paso.')),
      busca, at(el('div.filtros', botones), { role: 'group', 'aria-label': 'Filtrar por tema' }), nada, ...secs.map(s => s.nodo));
    aplicar();
    document.title = 'Simulador OC · Inicio';
  }

  const OPERADORES = [["'", "'"], ['·', '·'], ['+', '+'], ['⊕', '⊕'], ['(', '('], [')', ')'], ['⊙', '⊙ XNOR'], ['↑', '↑ NAND'], ['↓', '↓ NOR'], ['→', '→']];
  function variablesDe(texto) {
    try { const v = OC.bool.leer(texto).vars, n = v.length; return `Variables detectadas: ${v.join(', ')} · ${n} ${n === 1 ? 'variable' : 'variables'} → 2${OC.num.sup(n)} = ${1 << n} filas`; } catch { return ''; }
  }

  function ejercicio(t) {
    const datos = OC.iniciales(t), nodos = {}, res = at(el('div'), { id: 'res' });
    let resuelto = false;
    Object.assign(datos, pendiente); pendiente = null;

    const visibles = () => t.campos.forEach(c => { if (c.si) nodos[c.id].hidden = !c.si(datos); });
    const compuestos = t.campos.filter(c => OC.ui.EDITORES[c.tipo]);   // editores que dependen de otros campos
    /* si cambian los datos, la respuesta anterior se atenúa para que nadie copie algo viejo */
    const cambio = origen => {
      visibles();
      compuestos.forEach(c => { if (nodos[c.id] !== origen) nodos[c.id].poner(); });
      if (resuelto && !res.classList.contains('viejo')) { res.classList.add('viejo'); res.prepend(el('div.aviso.cambio', 'Cambiaste los datos. Pulsa «Resolver paso a paso» para actualizar la respuesta.')); }
    };

    function campo(c) {
      if (OC.ui.EDITORES[c.tipo]) { const e = OC.ui.EDITORES[c.tipo](c, datos, cambio); nodos[c.id] = e; e.poner(); return e; }
      const div = el('div.campo' + (c.ancho || c.tipo === 'expr' ? '.ancho' : '') + (c.corto ? '.corto' : ''));
      if (c.tipo === 'seg') {
        const bs = c.ops.map(([v, tx]) => { const b = at(el('button', tx), { type: 'button' }); b.onclick = () => { datos[c.id] = v; div.poner(); cambio(); }; return b; });
        div.poner = () => bs.forEach((b, i) => b.setAttribute('aria-pressed', String(c.ops[i][0] === datos[c.id])));
        div.append(el('span.rot', c.et), at(el('div.seg' + (c.chico ? '.chico' : ''), bs), { role: 'group', 'aria-label': c.et.replace(/~/g, '') }));
      } else {
        const inp = c.tipo === 'select' ? el('select', c.ops.map(([v, tx]) => at(el('option', tx), { value: v }))) : at(el('input'), { autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'go', ...(c.modo ? { inputmode: c.modo } : {}) });
        const nota = el('small', c.ayuda || ''), pista = () => { if (c.tipo === 'expr') nota.textContent = variablesDe(datos[c.id]); };
        inp.id = 'c-' + c.id;
        inp.oninput = () => { datos[c.id] = inp.value; pista(); cambio(div); };
        div.poner = () => { inp.value = datos[c.id]; pista(); };
        div.append(at(el('label', c.et), { for: inp.id }), inp);
        if (c.tipo === 'expr') div.append(at(el('div.ops', OPERADORES.map(([s, tx]) => {
          const b = at(el('button', tx), { type: 'button' });
          b.onclick = () => { const i = inp.selectionStart; inp.setRangeText(s, i, inp.selectionEnd, 'end'); inp.focus(); inp.oninput(); };
          return b;
        })), { role: 'group', 'aria-label': 'Insertar operador' }));
        if (c.ayuda || c.tipo === 'expr') div.append(nota);
      }
      nodos[c.id] = div; div.poner();
      return div;
    }
    const ponerTodo = () => { t.campos.forEach(c => nodos[c.id].poner()); visibles(); };

    function limpiarRes() {
      form.querySelectorAll('.err').forEach(e => e.remove()); form.querySelectorAll('.malo').forEach(e => e.classList.remove('malo'));
      res.classList.remove('viejo'); res.replaceChildren(); resuelto = false;
    }
    function resolver(mover) {
      limpiarRes();
      const ver = n => { if (mover && movil()) { if (document.activeElement) document.activeElement.blur(); n.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
      let s;
      try { s = OC.solvers[t.id](datos); }
      catch (e) {
        const esperado = e instanceof OC.ErrorDeEntrada, n = esperado && nodos[e.campo];
        if (!esperado) console.error(e);
        if (n) { n.classList.add('malo'); n.append(at(el('span.err', e.message), { role: 'alert' })); ver(n); }
        else res.replaceChildren(at(el('div.aviso', esperado ? e.message : 'El simulador no pudo resolver este ejercicio. Revisa los datos o prueba con otros.'), { role: 'alert' }));
        return;
      }
      resuelto = true;
      res.replaceChildren(OC.ui.respuesta(s.respuesta, btn => copiar(btn, OC.ui.aTexto(`${punto(t.id)} ${t.h1 || t.t}`, s))), OC.ui.procedimiento(s.pasos));
      ver(res);
    }

    const bR = at(el('button.pri', 'Resolver paso a paso'), { type: 'submit' }), bL = at(el('button.sec', 'Limpiar'), { type: 'button' });
    const ejs = t.ejemplos.map(([tx, d]) => { const b = at(el('button', tx), { type: 'button' }); b.onclick = () => { Object.assign(datos, d); ponerTodo(); resolver(true); }; return b; });
    const form = el('form.caja', el('h2', 'Datos del ejercicio'), el('div.campos', t.campos.map(campo)), el('div.fila.accion', bR, bL), el('div.ejs', el('span', 'Ejemplos:'), el('div.ejs-l', ejs)));
    form.onsubmit = e => { e.preventDefault(); resolver(true); };
    bL.onclick = () => { t.campos.forEach(c => { if (!c.fijo && !['select', 'seg', 'ondas', 'estados'].includes(c.tipo)) datos[c.id] = ''; }); compuestos.forEach(c => nodos[c.id].limpiar()); ponerTodo(); limpiarRes(); };
    visibles();
    raiz.replaceChildren(
      at(el('nav.ruta', enlace(el('a', 'Inicio'), '#/'), el('span', '/'), el('span', t.tema.t), el('span', '/'), el('b', t.t)), { 'aria-label': 'Ruta' }),
      el('header.cab', el('span.ceja', `${punto(t.id)} · ${t.tema.t} · ${t.tema.dia}`), el('h1', t.h1 || t.t), el('p', t.desc)), form, res);
    document.title = `${punto(t.id)} ${t.t} · Simulador OC`;
    resolver();
  }

  async function copiar(btn, texto) {
    let ok = true;
    try { await navigator.clipboard.writeText(texto); }
    catch { const a = el('textarea'); a.value = texto; document.body.append(a); a.select(); ok = document.execCommand('copy'); a.remove(); }
    btn.textContent = ok ? 'Copiado ✓' : 'No se pudo copiar';
    setTimeout(() => { btn.textContent = 'Copiar procedimiento'; }, 2000);
  }

  function ruta() {
    const t = OC.tipo(location.hash.replace(/^#\/?/, '').toUpperCase());
    pintarMenu(t);
    cerrar();
    if (t) { if (raiz.querySelector('.inicio')) portada.y = scrollY; ejercicio(t); } else inicio();
    window.scrollTo(0, t ? 0 : portada.y);
  }
  const cerrar = () => { lateral.classList.remove('abierto'); abre.setAttribute('aria-expanded', 'false'); };
  abre.onclick = () => abre.setAttribute('aria-expanded', String(lateral.classList.toggle('abierto')));
  document.addEventListener('click', e => { if (!lateral.contains(e.target)) cerrar(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
  window.addEventListener('hashchange', ruta);
  return { ruta, precargar: (id, d) => { pendiente = d; } };
})();
OC.app.ruta();
