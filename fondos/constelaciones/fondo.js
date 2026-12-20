/* Fondo: constelaciones (estrellas que forman figuras, planeta, galaxias, fugaces). */
Motor.registrar({
  id: 'constelaciones',
  nombre: 'constelaciones',
  descripcion: 'estrellas que forman figuras; toca el vacío para crear una',
  factory: function (E) {
    const { ctx, W, H, rand, clamp, rad, mezclar, suave, aRgb, rgba, elegir, p } = E;
    const elZona = E.elZona, elPie = E.elPie;

    const FONDO = {
  // --- Constelaciones: qué cosas pueden aparecer de vez en cuando ---
  figuras: true,          // las estrellas forman una figura
  planeta: true,          // un planeta con anillo y luna pasa despacio
  galaxias: true,         // dos galaxias se acercan, se cruzan y se alejan
  fugaces: true,          // estrellas fugaces
  lista: ['tortuga', 'xd', 'estrella', 'yara', 'carita', 'galaxia', 'cohete', 'gato'], // figuras posibles (borra las que no quieras)
  primera: 7,             // segundos que tarda en aparecer lo primero
  cada: 22,               // cada cuántos segundos aparece algo especial (más o menos)
  duracion: 5,            // cuántos segundos se queda formada una figura
  alEntrar: 'al azar',    // figura al acertar la clave: el nombre de una de la lista, o 'al azar'
  primerEvento: 'figura', // lo primero que aparece: 'figura', 'planeta', 'galaxias' o 'al azar'
  lluvia: true,           // de vez en cuando cae una lluvia suave de estrellas fugaces
  rareza: { planeta: 0.07, galaxias: 0.07, lluvia: 0.12 }, // peso frente a las figuras (1). Más bajo = más raro

  // Colores de las estrellas (parecidos a los reales). Cada color lleva un "peso": mientras más alto, más aparece.
  colores: [
    ['#cfe2ff', 5],   // blanco azulado
    ['#9fc4ff', 4],   // azul
    ['#ffffff', 4],   // blanco
    ['#ffe9c4', 2],   // amarillo pálido
    ['#ffcc8f', 1.2], // naranja
    ['#ff9b7a', 0.6], // rojizo
  ],
    };

    const colorQ = (q) => {
      if (q.m < 0.01 || !q.rgbF) return q.rgb;
      const m = q.m;
      return [q.rgb[0] + (q.rgbF[0] - q.rgb[0]) * m, q.rgb[1] + (q.rgbF[1] - q.rgb[1]) * m, q.rgb[2] + (q.rgbF[2] - q.rgb[2]) * m];
    };
    // si hay una "zona" (la caja de la clave), las estrellas se apagan cerca de ella
    const zonaVis = (x, y) => {
      const zona = E.zona;
      if (!zona) return 1;
      const dx = Math.max(zona.left - 18 - x, 0, x - (zona.right + 18));
      const dy = Math.max(zona.top - 18 - y, 0, y - (zona.bottom + 18));
      return 0.14 + 0.86 * suave(0, 110, Math.hypot(dx, dy));
    };

    const poligono = (cx, cy, r, n, a0) => {
      const pts = [];
      for (let i = 0; i < n; i++) {
        const a = rad(a0 + (360 / n) * i);
        pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
      }
      pts.push(pts[0]);
      return pts;
    };

    const FORMAS = {
      xd: { color: '#8fd8ff', trazos: () => [
        [[0, 0], [0.25, 0.35], [0.5, 0.7], [0.75, 1.05], [1, 1.4]],
        [[1, 0], [0.75, 0.35], [0.5, 0.7], [0.25, 1.05], [0, 1.4]],
        [[1.35, 0], [1.35, 0.47], [1.35, 0.93], [1.35, 1.4]],
        [[1.35, 0], [1.75, 0.05], [2.05, 0.3], [2.15, 0.7], [2.05, 1.1], [1.75, 1.35], [1.35, 1.4]],
      ] },

      carita: { color: '#8fd8ff', trazos: () => [
        poligono(0.2, 0.45, 0.12, 4, 0),
        poligono(0.2, 1.05, 0.12, 4, 0),
        [[0.6, 0.45], [0.75, 0.75], [0.9, 1.05], [1.05, 0.75], [1.2, 0.45]],
      ] },

      yara: { color: '#ffffff', trazos: () => {
        const T = [];
        T.push([[0, 0.5], [0.2, 0.85], [0.4, 1.2]], [[0.8, 0.5], [0.6, 0.85], [0.4, 1.2]], [[0.4, 1.2], [0.3, 1.5], [0.15, 1.75]]);
        const letraA = (ox) => {
          T.push(poligono(ox + 0.4, 0.85, 0.35, 7, 0));
          T.push([[ox + 0.75, 0.5], [ox + 0.75, 0.85], [ox + 0.75, 1.2]]);
        };
        letraA(1.1);
        T.push([[2.2, 0.5], [2.2, 0.85], [2.2, 1.2]], [[2.2, 0.85], [2.3, 0.6], [2.5, 0.5], [2.7, 0.52]]);
        letraA(2.95);
        return T;
      } },

      estrella: { color: '#f2d45c', trazos: () => {
        const P = [];
        for (let i = 0; i < 10; i++) {
          const a = rad(-90 + 36 * i), r = i % 2 ? 0.42 : 1;
          P.push([Math.cos(a) * r, Math.sin(a) * r]);
        }
        const contorno = [];
        for (let i = 0; i < 10; i++) {
          const A = P[i], B = P[(i + 1) % 10];
          contorno.push(A, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]);
        }
        contorno.push(P[0]);
        const T = [contorno];
        for (let i = 0; i < 10; i += 2) T.push([[0, 0], P[i]]);
        return T;
      } },

      tortuga: { color: '#5fd68a', trazos: () => {
        const S0 = [0.1, 1], S1 = [0.2, 0.62], S2 = [0.5, 0.38], S3 = [0.85, 0.3], S4 = [1.2, 0.38], S5 = [1.5, 0.62], S6 = [1.6, 1];
        const B1 = [0.4, 1], B2 = [0.62, 1], B3 = [1.2, 1], B4 = [1.42, 1];
        const P1 = [0.55, 0.62], P2 = [0.85, 0.55], P3 = [1.15, 0.62], P4 = [0.85, 0.82];
        const H1 = [1.75, 0.82], H2 = [1.98, 0.78], H3 = [2.05, 0.95], H4 = [1.85, 1.04];
        const L1 = [1.2, 1.25], L2 = [1.42, 1.25], L3 = [0.4, 1.25], L4 = [0.62, 1.25];
        return [
          [S0, S1, S2, S3, S4, S5, S6],
          [S0, B1, B2, B3, B4, S6],
          [S2, P1, P4, P3, S4], [S3, P2, P4], [P1, P2, P3],
          [S6, H1, H2, H3, H4, S6],
          [B3, L1, L2, B4], [B1, L3, L4, B2],
          [S0, [-0.1, 1.1]],
        ];
      } },

      cohete: { color: '#ffb066', trazos: () => [
        [[0.5, 0], [0.32, 0.25], [0.28, 0.6], [0.28, 1]],
        [[0.5, 0], [0.68, 0.25], [0.72, 0.6], [0.72, 1]],
        [[0.28, 1], [0.38, 1], [0.5, 1], [0.62, 1], [0.72, 1]],
        poligono(0.5, 0.38, 0.09, 4, 0),
        [[0.28, 0.6], [0.1, 1], [0.28, 1]],
        [[0.72, 0.6], [0.9, 1], [0.72, 1]],
        [[0.38, 1], [0.5, 1.32], [0.62, 1]],
      ] },

      gato: { color: '#ffd27a', trazos: () => [
        [[0.15, 0], [0.5, 0.3], [1, 0.22], [1.5, 0.3], [1.85, 0], [1.95, 0.8], [1.8, 1.3], [1.4, 1.65], [1, 1.72], [0.6, 1.65], [0.2, 1.3], [0.05, 0.8], [0.15, 0]],
        poligono(0.65, 0.8, 0.1, 4, 0),
        poligono(1.35, 0.8, 0.1, 4, 0),
        [[0.9, 1.1], [1.1, 1.1], [1, 1.2], [0.9, 1.1]],
        [[1, 1.2], [1, 1.32]], [[1, 1.32], [0.85, 1.4]], [[1, 1.32], [1.15, 1.4]],
        [[0.55, 1.12], [0.1, 1.02]], [[0.55, 1.25], [0.1, 1.3]],
        [[1.45, 1.12], [1.9, 1.02]], [[1.45, 1.25], [1.9, 1.3]],
      ] },

      // una galaxia espiral de tres brazos
      galaxia: { color: '#9fc4ff', trazos: () => {
        const T = [];
        for (let brazo = 0; brazo < 3; brazo++) {
          const tr = [[0, 0]];
          for (let k = 1; k <= 7; k++) {
            const a = brazo * (2 * Math.PI / 3) + k * 0.45, r = k / 7;
            tr.push([Math.cos(a) * r, Math.sin(a) * r]);
          }
          T.push(tr);
        }
        return T;
      } },
    };

    const cacheFiguras = {};
    function definir(nombre) {
      if (cacheFiguras[nombre]) return cacheFiguras[nombre];
      const forma = FORMAS[nombre];
      if (!forma) return null;
      const nodos = [], aristas = [], idx = new Map();
      const id = (x, y) => {
        const k = Math.round(x * 1000) + ',' + Math.round(y * 1000);
        if (!idx.has(k)) { idx.set(k, nodos.length); nodos.push({ x, y }); }
        return idx.get(k);
      };
      for (const tr of forma.trazos()) {
        for (let i = 1; i < tr.length; i++) {
          const a = id(tr[i - 1][0], tr[i - 1][1]), b = id(tr[i][0], tr[i][1]);
          if (a !== b) aristas.push([a, b]);
        }
      }
      let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
      for (const n of nodos) {
        minx = Math.min(minx, n.x); maxx = Math.max(maxx, n.x);
        miny = Math.min(miny, n.y); maxy = Math.max(maxy, n.y);
      }
      return (cacheFiguras[nombre] = {
        nodos, aristas, minx, miny, ancho: maxx - minx, alto: maxy - miny,
        color: forma.color,
      });
    }

    function espacio(def) {
      const m = 14, pad = 36;
      const pie = elPie ? elPie.getBoundingClientRect().top + 28 : H - m;
      const zr = elZona ? elZona.getBoundingClientRect() : null;
      const cands = [];
      if (zr) {
        cands.push({ x: m, y: m, w: W - 2 * m, h: zr.top - pad - m });
        cands.push({ x: m, y: zr.bottom + pad, w: W - 2 * m, h: pie - (zr.bottom + pad) });
        cands.push({ x: m, y: m, w: zr.left - pad - m, h: pie - m });
        cands.push({ x: zr.right + pad, y: m, w: W - m - (zr.right + pad), h: pie - m });
      } else {
        cands.push({ x: m, y: m, w: W - 2 * m, h: H - 2 * m });
      }
      let mejor = null, mejorArea = 0;
      for (const c of cands) {
        const hu = c.h;
        if (c.w < 100 || hu < 70) continue;
        const esc = Math.min(c.w / def.ancho, hu / def.alto, 300 / def.ancho, 220 / def.alto) * rand(0.85, 1);
        const w = def.ancho * esc, h = def.alto * esc;
        if (w < 110 || h < 60) continue;
        if (w * h * rand(0.5, 1) > mejorArea) {
          mejorArea = w * h;
          mejor = { esc, ox: c.x + (c.w - w) * rand(0.2, 0.8) - def.minx * esc, oy: c.y + (hu - h) * rand(0.2, 0.8) - def.miny * esc };
        }
      }
      return mejor;
    }

    function banda(minAlto) {
      const m = 14, pad = 30;
      const pie = elPie ? elPie.getBoundingClientRect().top + 28 : H - m;
      const zr = elZona ? elZona.getBoundingClientRect() : null;
      if (!zr) return { y1: m, y2: H - m };
      const arriba = { y1: m, y2: zr.top - pad };
      const abajo = { y1: zr.bottom + pad, y2: pie };
      const mejor = (arriba.y2 - arriba.y1) > (abajo.y2 - abajo.y1) ? arriba : abajo;
      return (mejor.y2 - mejor.y1) >= minAlto ? mejor : null;
    }

    const distSeg = (px, py, ax, ay, bx, by) => {
      const dx = bx - ax, dy = by - ay;
      const l2 = dx * dx + dy * dy || 1;
      const t = clamp(((px - ax) * dx + (py - ay) * dy) / l2, 0, 1);
      return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
    };

    const NEBULOSAS = [
      { fx: 0.25, fy: 0.3, rad: 0.7, c: [70, 90, 190], a: 0.07, sp: 0.02, ph: 0 },
      { fx: 0.75, fy: 0.7, rad: 0.65, c: [120, 70, 170], a: 0.055, sp: 0.017, ph: 2 },
      { fx: 0.5, fy: 0.9, rad: 0.6, c: [40, 130, 160], a: 0.045, sp: 0.013, ph: 4 },
    ];

    const universo = {
      pts: [], lejos: [], cerca: [], D: 140, max: 60,
      ruptura: 0, conexion: 0, conectando: false,
      fig: null, ev: null, proxima: 0, primero: true, atenuar: 0,
      parts: [], fugaces: [], proximaFugaz: 0, reloj: 0, par: { x: 0, y: 0 },

      init() {
        this.D = W < 600 ? 115 : 140;
        const n = Math.round(clamp(W * H / 11000, 44, 70));
        this.max = n + 20;
        this.ruptura = 0; this.conexion = 0; this.conectando = false;
        this.fig = null; this.ev = null; this.parts = []; this.fugaces = []; this.atenuar = 0;
        this.proxima = FONDO.primera + rand(0, 5);
        this.primero = true;
        this.bolsaEv = [];
        this.proximaFugaz = rand(10, 16);
        this.pts = Array.from({ length: n }, () => this.nuevo(rand(0, W), rand(0, H)));
        const nl = Math.round(clamp(W * H / 4500, 60, 160));
        const frios = ['#cfe2ff', '#ffffff', '#9fc4ff'];
        this.lejos = Array.from({ length: nl }, () => ({
          x: rand(0, W), y: rand(0, H), r: rand(0.5, 1), vx: rand(-2, 2), vy: rand(-1.5, 1.5),
          fase: rand(0, 6.283), ritmo: rand(0.4, 1.2), a: rand(0.25, 0.55), css: frios[(Math.random() * 3) | 0],
        }));
        const nc = Math.round(clamp(W * H / 45000, 6, 14));
        const calidos = ['#ffe9c4', '#ffcc8f', '#cfe2ff', '#ffffff'];
        this.cerca = Array.from({ length: nc }, (_, i) => ({
          x: rand(0, W), y: rand(0, H), r: rand(1.8, 3), vx: rand(-4, 4), vy: rand(-3, 3),
          fase: rand(0, 6.283), ritmo: rand(0.5, 1.1), a: rand(0.35, 0.6), rgb: aRgb(calidos[i % 4]),
        }));
      },
      nuevo(x, y) {
        return {
          x, y, vx: rand(-12, 12), vy: rand(-12, 12), kx: 0, ky: 0, sx: 0, sy: 0,
          r: rand(1.2, 2.2), rgb: aRgb(elegir(FONDO.colores)), rgbF: null, m: 0, f: null, v: 1,
          fase: rand(0, 6.283), ritmo: rand(0.6, 1.6),
        };
      },

      // ---------- figuras ----------
      siguienteFigura() {
        const lista = FONDO.lista.filter((n) => FORMAS[n]);
        if (!lista.length) return null;
        if (!this.bolsa || !this.bolsa.length) { this.bolsa = mezclar(lista.slice()); if (this.bolsa.length > 1 && this.bolsa[this.bolsa.length - 1] === this.ultimaFig) this.bolsa.unshift(this.bolsa.pop()); }
        return (this.ultimaFig = this.bolsa.pop());
      },
      formar(nombre, rapido) {
        if (this.fig) return false;
        const def = definir(nombre);
        if (!def || def.nodos.length > this.pts.length - 6) return false;
        const sitio = espacio(def);
        if (!sitio) return false;
        const libres = this.pts.slice();
        const asign = new Array(def.nodos.length);
        const obj = new Array(def.nodos.length);
        const orden = def.nodos.map((_, i) => i).sort(() => Math.random() - 0.5);
        const rgbF = aRgb(def.color);
        const espejo = nombre !== 'xd' && nombre !== 'yara' && Math.random() < 0.5;
        for (const i of orden) {
          const nx = espejo ? def.minx * 2 + def.ancho - def.nodos[i].x : def.nodos[i].x;
          const tx = sitio.ox + nx * sitio.esc;
          const ty = sitio.oy + def.nodos[i].y * sitio.esc;
          let mejor = 0, md = 1e12;
          for (let k = 0; k < libres.length; k++) {
            const d = (libres[k].x - tx) ** 2 + (libres[k].y - ty) ** 2;
            if (d < md) { md = d; mejor = k; }
          }
          const q = libres.splice(mejor, 1)[0];
          q.f = { tx, ty }; q.rgbF = rgbF; q.sx = 0; q.sy = 0;
          asign[i] = q;
          obj[i] = q.f;
        }
        const xs = obj.map((o) => o.tx), ys = obj.map((o) => o.ty);
        this.fig = {
          nombre, def, asign, obj, t: 0, rapido, hold: rapido ? 99 : FONDO.duracion,
          alpha: 1, saliendo: false, rapidoSalida: false, rgbF, baseY: Math.max(...ys),
          caja: { x1: Math.min(...xs) - 24, x2: Math.max(...xs) + 24, y1: Math.min(...ys) - 24, y2: Math.max(...ys) + 24 },
        };
        return true;
      },
      liberar(estallido) {
        const f = this.fig;
        if (!f || f.saliendo) return;
        const cx = (f.caja.x1 + f.caja.x2) / 2, cy = (f.caja.y1 + f.caja.y2) / 2;
        for (const q of f.asign) {
          q.f = null;
          if (estallido) {
            const ang = Math.atan2(q.y - cy, q.x - cx) + rand(-0.5, 0.5), v = rand(140, 260);
            q.kx = Math.cos(ang) * v; q.ky = Math.sin(ang) * v;
            this.chispas(q.x, q.y, 2);
          } else {
            q.kx = q.sx * 0.5; q.ky = q.sy * 0.5;
          }
        }
        f.saliendo = true;
        f.rapidoSalida = !!estallido;
        this.proxima = this.reloj + (estallido ? FONDO.cada * 0.5 : rand(FONDO.cada * 0.8, FONDO.cada * 1.2));
      },
      chispas(x, y, n) {
        for (let i = 0; i < n; i++) {
          const a = rand(0, 6.283), v = rand(30, 90);
          this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 0.7, max: 0.7 });
        }
      },

      iniciarPlaneta() {
        const R = clamp(Math.min(W, H) * 0.075, 20, 44);
        const b = banda(R * 3.4);
        if (!b) return false;
        this.ev = {
          tipo: 'planeta', R, y: (b.y1 + b.y2) / 2, dir: Math.random() < 0.5 ? 1 : -1,
          t: 0, dur: 24, cx: -999, cy: 0, fase: rand(0, 6.283), boost: 0, inc: rad(-18),
          sal: 1, saliendo: false,
        };
        return true;
      },
      iniciarLluvia() {
        this.ev = { tipo: 'lluvia', t: 0, dur: rand(4, 5.5), acum: 0, sal: 1, saliendo: false, dir: Math.random() < 0.5 ? 1 : -1 };
        return true;
      },
      iniciarGalaxias() {
        const b = banda(110);
        if (!b) return false;
        const R = clamp(Math.min(W * 0.2, (b.y2 - b.y1) / 2.4), 26, 85);
        const s0 = Math.min(W - 2 * R - 24, R * 5.5);
        if (s0 < R * 2.2) return false;
        const n = W < 600 ? 90 : 140;
        const hacer = (hex, giro) => ({
          hex, giro, tilt: 0.55, ang0: rand(0, 6.283),
          pts: Array.from({ length: n }, (_, i) => {
            const tt = Math.pow(Math.random(), 0.7) * 0.9 + 0.08;
            return { rN: tt, a: (i % 2) * Math.PI + tt * 7.2 + rand(-0.22, 0.22), r: rand(0.9, 1.9), b: (1 - tt * 0.6) * rand(0.6, 1) };
          }),
        });
        this.ev = {
          tipo: 'galaxias', R, yc: (b.y1 + b.y2) / 2, s0, t: 0, dur: 16,
          A: hacer('#9fc4ff', 0.5), B: hacer('#d7b8ff', -0.4), sal: 1, saliendo: false,
        };
        return true;
      },
      elegirEvento(t) {
        const hay = {
          figura: FONDO.figuras && FONDO.lista.some((n) => FORMAS[n]),
          planeta: !!FONDO.planeta,
          galaxias: !!FONDO.galaxias,
          lluvia: !!FONDO.lluvia,
        };
        const disp = Object.keys(hay).filter((k) => hay[k]);
        if (!disp.length) { this.proxima = t + 30; return; }
        let tipo = null;
        const primero = this.primero;
        if (primero) {
          this.primero = false;
          if (disp.includes(FONDO.primerEvento)) tipo = FONDO.primerEvento;
        }
        if (!tipo) {
          // sorteo con pesos: figuras casi siempre; planeta y galaxias rara vez
          const rz = FONDO.rareza || {};
          let tot = 0;
          const w = disp.map((k) => { const v = k === 'figura' ? 1 : (rz[k] != null ? rz[k] : 0.07); tot += v; return v; });
          let r = Math.random() * tot, i = 0;
          while (i < disp.length - 1 && (r -= w[i]) > 0) i++;
          tipo = disp[i];
          if (tipo !== 'figura' && tipo === this.ultimoTipo && disp.includes('figura')) tipo = 'figura';
        }
        this.ultimoTipo = tipo;
        let ok = false;
        if (tipo === 'figura') { const nombre = this.siguienteFigura(); ok = !!nombre && this.formar(nombre, false); }
        else if (tipo === 'planeta') ok = this.iniciarPlaneta();
        else if (tipo === 'lluvia') ok = this.iniciarLluvia();
        else ok = this.iniciarGalaxias();
        if (!ok) {
          this.proxima = t + 5;
          if (primero) this.primero = true;
        }
      },

      fallo() {
        this.ruptura = 1;
        for (const q of this.pts) { q.kx = rand(-80, 80); q.ky = rand(-80, 80); }
        if (this.fig) this.liberar(false);
      },
      exito() {
        if (this.ev) this.ev.saliendo = true;
        if (this.fig && !this.fig.saliendo) {
          this.fig.hold = 99;
        } else {
          const nombre = FONDO.alEntrar === 'al azar' ? this.siguienteFigura() : FONDO.alEntrar;
          if (!FONDO.figuras || !nombre || !this.formar(nombre, true)) this.conectando = true;
        }
        return this.conectando ? 650 : 1100;
      },

      step(dt, t) {
        this.reloj = t;
        this.ruptura = Math.max(0, this.ruptura - dt * 1.1);
        if (this.conectando) this.conexion = Math.min(1, this.conexion + dt / 0.5);

        // paralaje: las capas se desplazan apenas con el dedo o el cursor
        const tx = p.activo ? (p.x / W - 0.5) : Math.sin(t * 0.05) * 0.25;
        const ty = p.activo ? (p.y / H - 0.5) : Math.cos(t * 0.04) * 0.2;
        this.par.x += (tx - this.par.x) * Math.min(1, dt * 1.5);
        this.par.y += (ty - this.par.y) * Math.min(1, dt * 1.5);

        // programar lo próximo (solo una cosa grande a la vez)
        if (!this.fig && !this.ev && !this.conectando && t >= this.proxima) this.elegirEvento(t);

        const f = this.fig;
        if (f) {
          f.t += dt;
          if (f.saliendo) {
            f.alpha -= dt / (f.rapidoSalida ? 0.4 : 0.9);
            if (f.alpha <= 0) this.fig = null;
          } else if (f.t > 1.8 + f.hold) {
            this.liberar(false);
          }
        }
        this.atenuar += (((this.fig && !this.fig.saliendo) || (this.ev && !this.ev.saliendo && this.ev.tipo !== 'lluvia') ? 1 : 0) - this.atenuar) * Math.min(1, dt * 2);

        const e = this.ev;
        if (e) {
          e.t += dt;
          const u = e.t / e.dur;
          if (e.saliendo) e.sal -= dt / 0.5;
          if (e.tipo === 'lluvia' && !e.saliendo) {
            // pocas rayitas por segundo, con más fuerza al centro del evento: llovizna, no tormenta
            e.acum += dt * 6 * Math.sin(Math.PI * clamp(u, 0, 1));
            while (e.acum >= 1) {
              e.acum -= 1;
              const ang = rad(rand(60, 68)), v = rand(520, 760);
              this.fugaces.push({
                x: rand(-60, W + 160), y: rand(-30, H * 0.15),
                vx: Math.cos(ang) * v * -e.dir, vy: Math.sin(ang) * v,
                t: 0, vida: rand(0.9, 1.3), largo: rand(50, 100),
              });
            }
          }
          if (e.tipo === 'planeta') {
            const recorrido = W + 6 * e.R;
            e.cx = e.dir > 0 ? -3 * e.R + recorrido * u : W + 3 * e.R - recorrido * u;
            e.cy = e.y + Math.sin(e.t * 0.4) * e.R * 0.2;
            e.fase += dt * (0.6 + e.boost * 6);
            e.boost *= Math.max(0, 1 - 1.4 * dt);
          }
          if (u >= 1 || e.sal <= 0) {
            this.ev = null;
            this.proxima = t + rand(FONDO.cada * 0.8, FONDO.cada * 1.2);
          }
        }

        // estrellas fugaces
        if (FONDO.fugaces && t >= this.proximaFugaz) {
          const ang = rad(rand(18, 38)), dir = Math.random() < 0.5 ? 1 : -1, v = rand(650, 950);
          this.fugaces.push({
            x: dir > 0 ? rand(-40, W * 0.5) : rand(W * 0.5, W + 40), y: rand(-20, H * 0.45),
            vx: Math.cos(ang) * v * dir, vy: Math.sin(ang) * v, t: 0, vida: rand(0.8, 1.2), largo: rand(110, 190),
          });
          this.proximaFugaz = t + rand(20, 40);
        }
        for (const s of this.fugaces) { s.x += s.vx * dt; s.y += s.vy * dt; s.t += dt; }
        this.fugaces = this.fugaces.filter((s) => s.t < s.vida);

        // chispas
        for (const c of this.parts) { c.x += c.vx * dt; c.y += c.vy * dt; c.vida -= dt; }
        this.parts = this.parts.filter((c) => c.vida > 0);

        // capas lejana y cercana: deriva muy lenta
        for (const c of this.lejos.concat(this.cerca)) {
          c.x += c.vx * dt; c.y += c.vy * dt;
          if (c.x < -10) c.x = W + 10; if (c.x > W + 10) c.x = -10;
          if (c.y < -10) c.y = H + 10; if (c.y > H + 10) c.y = -10;
        }

        // el dedo o el cursor empuja suavemente las estrellas
        if (p.activo) {
          for (const q of this.pts) {
            const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
            if (d < 70 && d > 0.5) {
              const fz = (1 - d / 70) * 520 * dt;
              q.kx = clamp(q.kx + (dx / d) * fz, -420, 420);
              q.ky = clamp(q.ky + (dy / d) * fz, -420, 420);
            }
          }
        }

        const amort = Math.max(0, 1 - 2.5 * dt);
        for (const q of this.pts) {
          if (q.f) {
            const k = f && f.rapido ? 26 : 12, c = f && f.rapido ? 7 : 5;
            q.sx += (q.f.tx - q.x) * k * dt;
            q.sy += (q.f.ty - q.y) * k * dt;
            const am = Math.max(0, 1 - c * dt);
            q.sx *= am; q.sy *= am;
            const sp = Math.hypot(q.sx, q.sy);
            if (sp > 380) { q.sx *= 380 / sp; q.sy *= 380 / sp; }
            q.x += (q.sx + q.kx) * dt;
            q.y += (q.sy + q.ky) * dt;
          } else {
            q.x += (q.vx + q.kx) * dt;
            q.y += (q.vy + q.ky) * dt;
          }
          q.kx *= amort;
          q.ky *= amort;
          q.m += ((q.f ? 1 : 0) - q.m) * Math.min(1, dt * 2.2);
          if (q.x < 0) { q.x = 0; q.vx = Math.abs(q.vx); q.kx = Math.abs(q.kx); }
          if (q.x > W) { q.x = W; q.vx = -Math.abs(q.vx); q.kx = -Math.abs(q.kx); }
          if (q.y < 0) { q.y = 0; q.vy = Math.abs(q.vy); q.ky = Math.abs(q.ky); }
          if (q.y > H) { q.y = H; q.vy = -Math.abs(q.vy); q.ky = -Math.abs(q.ky); }
        }
      },

      // =====================================================
      dibujarFondo(t) {
        // neblina espacial muy tenue
        const M = Math.max(W, H);
        for (const n of NEBULOSAS) {
          const x = W * (n.fx + 0.07 * Math.sin(t * n.sp * 2 + n.ph));
          const y = H * (n.fy + 0.05 * Math.cos(t * n.sp * 1.6 + n.ph));
          const g = ctx.createRadialGradient(x, y, 0, x, y, M * n.rad);
          g.addColorStop(0, rgba(n.c, n.a));
          g.addColorStop(1, rgba(n.c, 0));
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, W, H);
        }
        // bordes con un azul muy oscuro
        const v = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, M * 0.75);
        v.addColorStop(0, 'rgba(8,14,34,0)');
        v.addColorStop(1, 'rgba(8,14,34,0.55)');
        ctx.fillStyle = v;
        ctx.fillRect(0, 0, W, H);
      },

      draw(t) {
        const pts = this.pts, f = this.fig;
        this.dibujarFondo(t);
        ctx.globalCompositeOperation = 'lighter'; // la luz se suma donde se cruza

        // capa lejana
        const ox1 = -this.par.x * 10, oy1 = -this.par.y * 10;
        for (const c of this.lejos) {
          const x = c.x + ox1, y = c.y + oy1;
          ctx.globalAlpha = c.a * (0.6 + 0.4 * Math.sin(t * c.ritmo + c.fase)) * (0.45 + 0.55 * zonaVis(x, y));
          ctx.fillStyle = c.css;
          ctx.fillRect(x - c.r, y - c.r, c.r * 2, c.r * 2);
        }
        ctx.globalAlpha = 1;

        // capa cercana: pocas estrellas grandes y cálidas
        const ox2 = -this.par.x * 28, oy2 = -this.par.y * 28;
        for (const c of this.cerca) {
          const x = c.x + ox2, y = c.y + oy2;
          const al = c.a * (0.7 + 0.3 * Math.sin(t * c.ritmo + c.fase)) * (0.35 + 0.65 * zonaVis(x, y));
          const g = ctx.createRadialGradient(x, y, 0, x, y, c.r * 7);
          g.addColorStop(0, rgba(c.rgb, al * 0.5));
          g.addColorStop(1, rgba(c.rgb, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(x, y, c.r * 7, 0, 6.283);
          ctx.fill();
          ctx.fillStyle = rgba(c.rgb, al);
          ctx.beginPath();
          ctx.arc(x, y, c.r, 0, 6.283);
          ctx.fill();
        }

        if (this.ev) {
          if (this.ev.tipo === 'planeta') this.dibujarPlaneta(this.ev);
          else if (this.ev.tipo === 'galaxias') this.dibujarGalaxias(this.ev);
        }

        const Dm = this.D * (1 - 0.85 * this.ruptura) * (1 + 1.4 * this.conexion);
        const D2 = Dm * Dm;
        const velo = 1 - 0.65 * this.atenuar;
        for (const q of pts) q.v = q.f ? 1 : zonaVis(q.x, q.y);

        // red de líneas de fondo
        ctx.lineWidth = 0.8 + this.conexion * 0.5;
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            const A = pts[i], B = pts[j];
            if (A.f && B.f) continue;
            const dx = A.x - B.x, dy = A.y - B.y;
            const d2 = dx * dx + dy * dy;
            if (d2 >= D2) continue;
            const vis = Math.min(A.v, B.v, zonaVis((A.x + B.x) / 2, (A.y + B.y) / 2));
            const a = (1 - Math.sqrt(d2) / Dm) * (0.5 + 0.3 * this.conexion) * vis * velo;
            if (a < 0.01) continue;
            if (A.m < 0.01 && B.m < 0.01) {
              ctx.strokeStyle = rgba([(A.rgb[0] + B.rgb[0]) / 2, (A.rgb[1] + B.rgb[1]) / 2, (A.rgb[2] + B.rgb[2]) / 2], a);
            } else {
              const g = ctx.createLinearGradient(A.x, A.y, B.x, B.y);
              g.addColorStop(0, rgba(colorQ(A), a));
              g.addColorStop(1, rgba(colorQ(B), a));
              ctx.strokeStyle = g;
            }
            ctx.beginPath();
            ctx.moveTo(A.x, A.y);
            ctx.lineTo(B.x, B.y);
            ctx.stroke();
          }
        }

        // líneas de la figura y su nombre
        if (f) {
          ctx.lineWidth = 1.3;
          let conv = 0;
          for (let i = 0; i < f.asign.length; i++) {
            conv += clamp(1 - Math.hypot(f.asign[i].x - f.obj[i].tx, f.asign[i].y - f.obj[i].ty) / 70, 0, 1);
          }
          conv /= f.asign.length;
          for (const par of f.def.aristas) {
            const A = f.asign[par[0]], B = f.asign[par[1]];
            const oa = f.obj[par[0]], ob = f.obj[par[1]];
            const dist = Math.hypot(A.x - oa.tx, A.y - oa.ty) + Math.hypot(B.x - ob.tx, B.y - ob.ty);
            const a = clamp(1 - dist / 140, 0, 1) * clamp(f.alpha, 0, 1) * 0.85;
            if (a < 0.01) continue;
            const g = ctx.createLinearGradient(A.x, A.y, B.x, B.y);
            g.addColorStop(0, rgba(colorQ(A), a));
            g.addColorStop(1, rgba(colorQ(B), a));
            ctx.strokeStyle = g;
            ctx.beginPath();
            ctx.moveTo(A.x, A.y);
            ctx.lineTo(B.x, B.y);
            ctx.stroke();
          }
        }

        // el cursor o el dedo se une a las estrellas cercanas
        if (p.activo) {
          const R = this.D * 1.3;
          ctx.lineWidth = 0.8;
          for (const q of pts) {
            const d = Math.hypot(q.x - p.x, q.y - p.y);
            if (d < R) {
              ctx.strokeStyle = rgba(colorQ(q), (1 - d / R) * 0.7 * q.v);
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(q.x, q.y);
              ctx.stroke();
            }
          }
          ctx.fillStyle = 'rgba(255,255,255,0.5)';
          ctx.beginPath();
          ctx.arc(p.x, p.y, 2.2, 0, 6.283);
          ctx.fill();
        }

        // estrellas que titilan
        for (const q of pts) {
          const tw = 0.7 + 0.3 * Math.sin(t * q.ritmo + q.fase);
          const c = colorQ(q);
          const realce = 1 + 0.3 * q.m;
          const radioHalo = q.r * (5 + 5 * this.conexion + 2 * q.m);
          const g = ctx.createRadialGradient(q.x, q.y, 0, q.x, q.y, radioHalo);
          g.addColorStop(0, rgba(c, clamp((0.10 + 0.15 * tw + 0.35 * this.conexion + 0.15 * q.m) * q.v, 0, 1)));
          g.addColorStop(1, rgba(c, 0));
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(q.x, q.y, radioHalo, 0, 6.283);
          ctx.fill();
          ctx.fillStyle = rgba(c, clamp(0.45 + 0.4 * tw + 0.4 * this.conexion + 0.2 * q.m, 0, 1) * q.v);
          ctx.beginPath();
          ctx.arc(q.x, q.y, q.r * (1 + 0.5 * this.conexion) * realce, 0, 6.283);
          ctx.fill();
        }

        // estrellas fugaces
        for (const s of this.fugaces) {
          const L = Math.hypot(s.vx, s.vy), ux = s.vx / L, uy = s.vy / L;
          const fade = 1 - suave(0.7, 1, s.t / s.vida);
          const al = fade * (0.4 + 0.6 * zonaVis(s.x, s.y));
          const tx = s.x - ux * s.largo, ty = s.y - uy * s.largo;
          const g = ctx.createLinearGradient(tx, ty, s.x, s.y);
          g.addColorStop(0, 'rgba(200,220,255,0)');
          g.addColorStop(1, 'rgba(235,242,255,' + (0.9 * al) + ')');
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,' + al + ')';
          ctx.beginPath();
          ctx.arc(s.x, s.y, 1.8, 0, 6.283);
          ctx.fill();
        }

        // chispas
        for (const c of this.parts) {
          ctx.fillStyle = 'rgba(255,255,255,' + Math.max(0, (c.vida / c.max) * 0.7) + ')';
          ctx.beginPath();
          ctx.arc(c.x, c.y, 1.6, 0, 6.283);
          ctx.fill();
        }
        ctx.globalCompositeOperation = 'source-over';
      },

      // planeta hecho solo con líneas: globo que gira, anillo y una luna
      dibujarPlaneta(e) {
        const u = e.t / e.dur;
        const a = suave(0, 0.08, u) * (1 - suave(0.92, 1, u)) * clamp(e.sal, 0, 1);
        if (a < 0.01) return;
        const R = e.R, cx = e.cx, cy = e.cy;
        const azul = [159, 196, 255], calido = [255, 233, 196];
        const brillo = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 2.6);
        brillo.addColorStop(0, rgba(azul, 0.10 * a));
        brillo.addColorStop(1, rgba(azul, 0));
        ctx.fillStyle = brillo;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 2.6, 0, 6.283);
        ctx.fill();

        ctx.lineWidth = 1.1;
        ctx.strokeStyle = rgba(azul, 0.55 * a);
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, 6.283);
        ctx.stroke();
        ctx.strokeStyle = rgba(azul, 0.28 * a);
        for (let k = 0; k < 2; k++) {
          const ph = e.fase + k * Math.PI / 2;
          ctx.beginPath();
          ctx.ellipse(cx, cy, Math.max(Math.abs(Math.cos(ph)) * R, 0.5), R, 0, 0, 6.283);
          ctx.stroke();
        }
        ctx.strokeStyle = rgba(azul, 0.25 * a);
        for (const lat of [-0.5, 0, 0.5]) {
          const s = Math.sqrt(1 - lat * lat);
          ctx.beginPath();
          ctx.ellipse(cx, cy + lat * R, s * R, s * R * 0.2, 0, 0, Math.PI);
          ctx.stroke();
        }
        // anillo: mitad de atrás tenue, mitad de adelante más viva
        ctx.strokeStyle = rgba(calido, 0.22 * a);
        ctx.beginPath();
        ctx.ellipse(cx, cy, R * 2, R * 0.5, e.inc, Math.PI, 2 * Math.PI);
        ctx.stroke();
        ctx.strokeStyle = rgba(calido, 0.6 * a);
        ctx.beginPath();
        ctx.ellipse(cx, cy, R * 2, R * 0.5, e.inc, 0, Math.PI);
        ctx.stroke();
        // órbita y luna
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = rgba([255, 255, 255], 0.1 * a);
        ctx.beginPath();
        ctx.ellipse(cx, cy, R * 2.9, R * 0.9, e.inc, 0, 6.283);
        ctx.stroke();
        const m = e.fase * 2.2;
        const ox = Math.cos(m) * R * 2.9, oy = Math.sin(m) * R * 0.9;
        const mx = cx + ox * Math.cos(e.inc) - oy * Math.sin(e.inc);
        const my = cy + ox * Math.sin(e.inc) + oy * Math.cos(e.inc);
        ctx.lineWidth = 1;
        ctx.strokeStyle = rgba([255, 255, 255], 0.55 * a);
        ctx.beginPath();
        ctx.arc(mx, my, R * 0.2, 0, 6.283);
        ctx.stroke();
        ctx.fillStyle = rgba([255, 255, 255], 0.25 * a);
        ctx.fill();
      },

      // dos galaxias de puntitos que se acercan, se cruzan y se alejan
      dibujarGalaxias(e) {
        const u = e.t / e.dur;
        const a = suave(0, 0.1, u) * (1 - suave(0.9, 1, u)) * clamp(e.sal, 0, 1);
        if (a < 0.01) return;
        const sep = 0.14 + 0.86 * (1 - Math.pow(Math.sin(Math.PI * u), 1.2));
        const d = e.s0 * sep;
        const eje = -0.15 + u * 0.6;
        const ux = Math.cos(eje), uy = Math.sin(eje);
        const xm = W / 2;
        const cA = { x: xm - ux * d / 2, y: e.yc - uy * d / 2 };
        const cB = { x: xm + ux * d / 2, y: e.yc + uy * d / 2 };
        const cerca = 1 - sep;
        const una = (g, c, otro, signo) => {
          const rgb = aRgb(g.hex);
          const nuc = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, e.R * 0.5);
          nuc.addColorStop(0, rgba(rgb, 0.45 * a));
          nuc.addColorStop(1, rgba(rgb, 0));
          ctx.fillStyle = nuc;
          ctx.beginPath();
          ctx.arc(c.x, c.y, e.R * 0.5, 0, 6.283);
          ctx.fill();
          ctx.fillStyle = g.hex;
          const dx = (otro.x - c.x) / (d || 1), dy = (otro.y - c.y) / (d || 1);
          for (const s of g.pts) {
            const ang = s.a + g.giro * e.t + g.ang0;
            let x = c.x + Math.cos(ang) * s.rN * e.R;
            let y = c.y + Math.sin(ang) * s.rN * e.R * g.tilt;
            const tiron = cerca * e.R * 0.45 * s.rN * s.rN;
            x += dx * tiron * signo;
            y += dy * tiron * signo;
            ctx.globalAlpha = clamp(s.b * a, 0, 1);
            ctx.fillRect(x - s.r / 2, y - s.r / 2, s.r, s.r);
          }
          ctx.globalAlpha = 1;
        };
        una(e.A, cA, cB, 1);
        una(e.B, cB, cA, 1);
      },

      // tocar una figura la hace estallar; tocar una fugaz o el planeta reacciona; tocar vacío crea una estrella
      click(x, y) {
        const f = this.fig;
        if (f && !f.saliendo && x > f.caja.x1 && x < f.caja.x2 && y > f.caja.y1 && y < f.caja.y2) {
          this.liberar(true);
          return;
        }
        for (let i = 0; i < this.fugaces.length; i++) {
          const s = this.fugaces[i];
          const L = Math.hypot(s.vx, s.vy);
          if (distSeg(x, y, s.x - (s.vx / L) * s.largo, s.y - (s.vy / L) * s.largo, s.x, s.y) < 40) {
            this.chispas(s.x, s.y, 14);
            this.fugaces.splice(i, 1);
            return;
          }
        }
        const e = this.ev;
        if (e && e.tipo === 'planeta' && !e.saliendo && Math.hypot(x - e.cx, y - e.cy) < e.R * 2.6) {
          e.boost = 1;
          this.chispas(e.cx, e.cy, 8);
          return;
        }
        if (this.pts.length >= this.max) {
          const i = this.pts.findIndex((q) => !q.f);
          if (i < 0) return;
          this.pts.splice(i, 1);
        }
        this.pts.push(this.nuevo(x, y));
      },
    };

    return universo;
  },
});
