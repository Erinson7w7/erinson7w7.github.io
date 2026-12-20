/* Fondo: burbujas (revientan al tocarlas, con sonido y a veces dibujan una palabra). */
Motor.registrar({
  id: 'burbujas',
  nombre: 'burbujas',
  descripcion: 'burbujas que suben; revienta una con un toque',
  factory: function (E) {
    const { ctx, W, H, rand, clamp } = E;

    const FONDO = {
  sonido: true,           // sonido suave al reventar una burbuja (hay un botón para apagarlo)
  palabra: 'a',           // de vez en cuando, al reventar una burbuja, las partículas forman esta palabra ('' = nunca)
  probPalabra: 0.08,      // qué tan seguido (0.08 = una burbuja de cada 12, más o menos)
    };

    let sonidoOn = !!FONDO.sonido;
    let audio = null;
    function sonarPop(radio, retraso) {
      if (!sonidoOn) return;
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        if (audio.state === 'suspended') audio.resume();
        const t0 = audio.currentTime + (retraso || 0);
        const f0 = clamp(900 - radio * 11, 380, 820) * rand(0.9, 1.1); // burbuja grande = sonido más grave
        const o = audio.createOscillator();
        const g = audio.createGain();
        o.type = 'sine';
        o.frequency.setValueAtTime(f0, t0);
        o.frequency.exponentialRampToValueAtTime(f0 * 0.28, t0 + 0.09);
        g.gain.setValueAtTime(0.0001, t0);
        g.gain.exponentialRampToValueAtTime(0.16, t0 + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.12);
        o.connect(g);
        g.connect(audio.destination);
        o.start(t0);
        o.stop(t0 + 0.14);
        // un chasquido muy breve para que suene a "pop"
        const n = Math.floor(audio.sampleRate * 0.02);
        const buf = audio.createBuffer(1, n, audio.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
        const ruido = audio.createBufferSource();
        const gr = audio.createGain();
        gr.gain.value = 0.05;
        ruido.buffer = buf;
        ruido.connect(gr);
        gr.connect(audio.destination);
        ruido.start(t0);
      } catch (e) { /* sin sonido */ }
    }

    // ---------- puntos que dibujan una palabra (para las partículas de las burbujas) ----------
    const cachePal = {};
    function puntosPalabra(texto) {
      if (cachePal[texto]) return cachePal[texto];
      const AN = 260, AL = 110;
      const c = document.createElement('canvas');
      c.width = AN; c.height = AL;
      const g = c.getContext('2d');
      g.fillStyle = '#fff';
      g.font = "bold 84px 'Noto Serif', Georgia, serif";
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(texto, AN / 2, AL / 2 + 4);
      const d = g.getImageData(0, 0, AN, AL).data;
      let pts = [], minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
      for (let y = 0; y < AL; y += 4) {
        for (let x = 0; x < AN; x += 4) {
          if (d[(y * AN + x) * 4 + 3] > 140) {
            pts.push([x, y]);
            minx = Math.min(minx, x); maxx = Math.max(maxx, x);
            miny = Math.min(miny, y); maxy = Math.max(maxy, y);
          }
        }
      }
      if (!pts.length) return (cachePal[texto] = []);
      const esc = Math.min(0.7, 130 / Math.max(1, maxx - minx));
      const cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
      if (pts.length > 120) pts = pts.filter((_, i) => i % Math.ceil(pts.length / 120) === 0);
      return (cachePal[texto] = pts.map((q) => [(q[0] - cx) * esc, (q[1] - cy) * esc]));
    }

    const burbujas = {
      lista: [], parts: [], anillos: [], palabras: [],
      init() {
        this.parts = [];
        this.anillos = [];
        this.palabras = [];
        const n = Math.round(clamp(W * H / 22000, 20, 40));
        this.lista = Array.from({ length: n }, () => this.nueva(true));
      },
      nueva(inicial) {
        const r = rand(12, 38);
        const x0 = rand(r, Math.max(r + 1, W - r));
        return {
          x0, x: x0, r,
          y: inicial ? rand(0, H) : H + r + rand(0, H * 0.4),
          vy: rand(14, 34), fase: rand(0, 6.28), amp: rand(6, 20),
        };
      },
      step(dt, t) {
        for (const b of this.lista) {
          b.y -= b.vy * dt;
          b.x = b.x0 + Math.sin(t * 0.8 + b.fase) * b.amp;
          if (b.y < -b.r * 2) Object.assign(b, this.nueva(false));
        }
        for (const q of this.parts) { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 60 * dt; q.vida -= dt; }
        this.parts = this.parts.filter((q) => q.vida > 0);
        for (const a of this.anillos) { a.r += a.vr * dt; a.a -= dt * 1.4; }
        this.anillos = this.anillos.filter((a) => a.a > 0);
        for (const w of this.palabras) {
          w.t += dt;
          for (const q of w.parts) {
            if (w.t < w.hold) {
              // las partículas vuelan hasta su lugar en la letra, como con un resorte suave
              q.vx += (q.tx - q.x) * 16 * dt;
              q.vy += (q.ty - q.y) * 16 * dt;
              q.vx *= Math.max(0, 1 - 6 * dt);
              q.vy *= Math.max(0, 1 - 6 * dt);
            } else if (!q.suelta) {
              q.suelta = true;
              q.vx = rand(-40, 40); q.vy = rand(-50, 10);
            }
            q.x += q.vx * dt;
            q.y += q.vy * dt;
          }
        }
        this.palabras = this.palabras.filter((w) => w.t < w.hold + 0.8);
      },
      draw() {
        for (const b of this.lista) {
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, 6.283);
          const g = ctx.createRadialGradient(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.1, b.x, b.y, b.r);
          g.addColorStop(0, 'rgba(255,255,255,0.02)');
          g.addColorStop(1, 'rgba(255,255,255,0.10)');
          ctx.fillStyle = g;
          ctx.fill();
          ctx.lineWidth = 1;
          ctx.strokeStyle = 'rgba(255,255,255,0.28)';
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r * 0.72, 3.5, 4.4);
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = 'rgba(255,255,255,0.35)';
          ctx.stroke();
        }
        for (const a of this.anillos) {
          ctx.beginPath();
          ctx.arc(a.x, a.y, a.r, 0, 6.283);
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = 'rgba(255,255,255,' + Math.max(0, a.a) + ')';
          ctx.stroke();
        }
        for (const q of this.parts) {
          ctx.beginPath();
          ctx.arc(q.x, q.y, 1.8, 0, 6.283);
          ctx.fillStyle = 'rgba(255,255,255,' + Math.max(0, (q.vida / q.max) * 0.7) + ')';
          ctx.fill();
        }
        for (const w of this.palabras) {
          const a = w.t < w.hold ? Math.min(1, w.t * 4) : Math.max(0, 1 - (w.t - w.hold) / 0.8);
          ctx.fillStyle = 'rgba(255,255,255,' + (a * 0.85) + ')';
          for (const q of w.parts) {
            ctx.beginPath();
            ctx.arc(q.x, q.y, q.r, 0, 6.283);
            ctx.fill();
          }
        }
      },
      click(x, y) {
        let mejor = null, md = 1e9;
        for (const b of this.lista) {
          const d = Math.hypot(b.x - x, b.y - y);
          if (d <= b.r + 10 && d < md) { mejor = b; md = d; }
        }
        if (mejor) this.reventar(mejor);
      },
      reventar(b, mudo) {
        this.anillos.push({ x: b.x, y: b.y, r: b.r, vr: 70, a: 0.5 });
        for (let i = 0; i < 8; i++) {
          const ang = rand(0, 6.283), v = rand(40, 110);
          this.parts.push({
            x: b.x + Math.cos(ang) * b.r * 0.8, y: b.y + Math.sin(ang) * b.r * 0.8,
            vx: Math.cos(ang) * v, vy: Math.sin(ang) * v, vida: 0.6, max: 0.6,
          });
        }
        if (!mudo) {
          sonarPop(b.r, 0);
          if (FONDO.palabra && this.palabras.length < 2 && Math.random() < FONDO.probPalabra) this.crearPalabra(b.x, b.y);
        }
        Object.assign(b, this.nueva(false));
      },
      // las partículas de la burbuja se juntan un momento para escribir una palabra
      crearPalabra(x, y) {
        const base = puntosPalabra(FONDO.palabra);
        if (!base.length) return;
        let mx = 0, my = 0;
        for (const q of base) { mx = Math.max(mx, Math.abs(q[0])); my = Math.max(my, Math.abs(q[1])); }
        const cx = clamp(x, mx + 20, Math.max(mx + 20, W - mx - 20));
        const cy = clamp(y, my + 20, Math.max(my + 20, H - my - 20));
        this.palabras.push({
          t: 0, hold: 1.6,
          parts: base.map((q) => ({ x, y, vx: rand(-140, 140), vy: rand(-140, 140), tx: cx + q[0], ty: cy + q[1], r: rand(1, 1.6), suelta: false })),
        });
      },
      // al acertar la clave, todas las burbujas revientan (con unos pocos sonidos, no todos juntos)
      exito() {
        for (const b of this.lista.slice()) this.reventar(b, true);
        for (let i = 0; i < 6; i++) sonarPop(rand(12, 38), i * 0.07);
        return 450;
      },
    };

    burbujas.setSonido = (v) => { sonidoOn = !!v; };
    burbujas.sonar = () => sonarPop(20, 0);
    return burbujas;
  },
});
