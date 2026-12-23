/* Motor común de los fondos vivos.
 * - Motor.registrar({ id, nombre, descripcion, factory })  -> agrega un fondo
 * - Motor.montar({ canvas, fondo })                         -> lo dibuja en vivo (interactivo)
 * - Motor.renderizar(id, { lw, lh, esc, seg })              -> lo dibuja a un canvas aparte (para PNG y miniaturas)
 *
 * Todo vive dentro de construirMotor() a propósito: así la galería puede
 * copiar su código tal cual al "HTML suelto" que se descarga.
 */
(function (global) {
  function construirMotor() {
    const registro = {};
    const orden = [];

    const rand = (a, b) => a + Math.random() * (b - a);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const rad = (g) => g * Math.PI / 180;
    const mezclar = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const suave = (a, b, x) => { const s = clamp((x - a) / (b - a), 0, 1); return s * s * (3 - 2 * s); };
    const aRgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
    const rgba = (c, a) => 'rgba(' + (c[0] | 0) + ',' + (c[1] | 0) + ',' + (c[2] | 0) + ',' + a + ')';
    const elegir = (lista) => {
      let total = 0;
      for (const it of lista) total += it[1];
      let r = Math.random() * total;
      for (const it of lista) { r -= it[1]; if (r <= 0) return it[0]; }
      return lista[0][0];
    };

    function registrar(def) {
      if (!registro[def.id]) orden.push(def.id);
      registro[def.id] = def;
    }
    function lista() { return orden.map((id) => registro[id]); }

    // Lo que recibe cada fondo (E): el canvas ya medido y las utilidades.
    function crearE(ctx, W, H, extra) {
      extra = extra || {};
      return {
        ctx, W, H, rand, clamp, rad, mezclar, suave, aRgb, rgba, elegir,
        p: extra.p || { x: -999, y: -999, activo: false }, vivo: !!extra.vivo,
        zona: null, elZona: extra.elZona || null, elPie: extra.elPie || null,
      };
    }

    // Dibuja un fondo en un canvas aparte, adelantando la animación "seg" segundos.
    // lw x lh es el tamaño lógico; esc multiplica los píxeles (tamaño final = lw*esc x lh*esc).
    function renderizar(id, o) {
      o = o || {};
      const lw = o.lw, lh = o.lh, esc = o.esc || 1, seg = o.seg == null ? 10 : o.seg;
      const c = document.createElement('canvas');
      c.width = Math.round(lw * esc);
      c.height = Math.round(lh * esc);
      const ctx = c.getContext('2d');
      ctx.fillStyle = o.color || '#070707';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.setTransform(c.width / lw, 0, 0, c.height / lh, 0, 0);
      const f = registro[id].factory(crearE(ctx, lw, lh, {}));
      f.init();
      const dt = 1 / 20, n = Math.round(seg / dt);
      let t = 0;
      for (let i = 0; i < n; i++) { t += dt; f.step(dt, t); }
      f.draw(t);
      return c;
    }

    function montar(o) {
      const canvas = o.canvas;
      if (o.respetarMovimiento && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        canvas.remove();
        return { detener() {}, exito() { return 0; }, fallo() {} };
      }
      const ctx = canvas.getContext('2d');
      const busca = (x) => (typeof x === 'string' ? document.querySelector(x) : x) || null;
      const elZona = busca(o.elZona), elPie = busca(o.elPie);
      const p = { x: -999, y: -999, activo: false };
      let W = 0, H = 0, builtW = 0, builtH = 0, fondo = null, id = null;
      let vivo = true, raf = 0, t = 0, ultimo = performance.now(), E = null;
      let sonidoOn = o.sonido !== false;

      function medir() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = Math.max(1, window.innerWidth);
        H = Math.max(1, window.innerHeight);
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      function crear() {
        if (fondo && fondo.destruir) fondo.destruir();
        E = crearE(ctx, W, H, { p, elZona, elPie, vivo: true });
        fondo = registro[id].factory(E);
        builtW = W; builtH = H;
        if (fondo.setSonido) fondo.setSonido(sonidoOn);
        fondo.init();
      }
      function cambiar(nuevo) {
        if (!registro[nuevo]) return;
        id = nuevo;
        crear();
        ctx.clearRect(0, 0, W, H);
      }

      let tRes = 0;
      const alRedim = () => {
        clearTimeout(tRes);
        tRes = setTimeout(() => {
          medir();
          // el teclado del celular solo cambia el alto: no reiniciar por eso
          if (W !== builtW || H > builtH) crear();
        }, 120);
      };
      const alMover = (e) => { if (!vivo) return; p.x = e.clientX; p.y = e.clientY; p.activo = true; };
      const alPulsar = (e) => {
        if (!vivo) return;
        p.x = e.clientX; p.y = e.clientY; p.activo = true;
        const tg = e.target;
        const bloqueado = tg && tg.closest && tg.closest('form, input, button, a, select, .ui, .fx-barra');
        if (!bloqueado && fondo && fondo.click) fondo.click(e.clientX, e.clientY);
      };
      const alSoltar = (e) => { if (e.pointerType === 'touch') setTimeout(() => { p.activo = false; }, 500); };
      const alPerder = () => { p.activo = false; };
      const alSalir = (e) => { if (!e.relatedTarget) p.activo = false; };
      window.addEventListener('resize', alRedim);
      window.addEventListener('pointermove', alMover);
      window.addEventListener('pointerdown', alPulsar);
      window.addEventListener('pointerup', alSoltar);
      window.addEventListener('blur', alPerder);
      document.addEventListener('mouseout', alSalir);

      function cuadro(ahora) {
        if (!vivo) return;
        const dt = Math.min(0.05, (ahora - ultimo) / 1000);
        ultimo = ahora;
        t += dt;
        ctx.clearRect(0, 0, W, H);
        E.zona = elZona ? elZona.getBoundingClientRect() : null;
        fondo.step(dt, t);
        fondo.draw(t);
        raf = requestAnimationFrame(cuadro);
      }

      function detener() {
        if (!vivo) return;
        vivo = false;
        if (fondo && fondo.destruir) fondo.destruir();
        cancelAnimationFrame(raf);
        window.removeEventListener('resize', alRedim);
        window.removeEventListener('pointermove', alMover);
        window.removeEventListener('pointerdown', alPulsar);
        window.removeEventListener('pointerup', alSoltar);
        window.removeEventListener('blur', alPerder);
        document.removeEventListener('mouseout', alSalir);
        canvas.style.opacity = '0';
        setTimeout(() => canvas.remove(), 700);
      }

      // lo que se ve ahora mismo, sobre el color de fondo
      function capturar() {
        const c = document.createElement('canvas');
        c.width = canvas.width; c.height = canvas.height;
        const g = c.getContext('2d');
        g.fillStyle = '#070707';
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(canvas, 0, 0);
        return c;
      }

      medir();
      cambiar(o.fondo || orden[0]);
      raf = requestAnimationFrame(cuadro);

      return {
        canvas, cambiar, detener, capturar,
        get id() { return id; },
        get sonido() { return sonidoOn; },
        tieneSonido: () => !!(fondo && fondo.setSonido),
        setSonido(v) { sonidoOn = !!v; if (fondo && fondo.setSonido) fondo.setSonido(sonidoOn); },
        sonar() { if (fondo && fondo.sonar) fondo.sonar(); },
        exito: () => (fondo && fondo.exito ? fondo.exito() : 0),
        fallo: () => { if (fondo && fondo.fallo) fondo.fallo(); },
      };
    }

    return { registrar, lista, get: (id) => registro[id], renderizar, montar };
  }

  global.construirMotor = construirMotor;
  global.Motor = construirMotor();
})(window);
