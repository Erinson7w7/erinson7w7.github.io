/* Muestra una imagen a pantalla completa con un efecto de entrada.
 *   Revelar.mostrar(contenedor, dataUrl, efecto)
 * efectos: 'particulas' (puntos que vuelan y arman la imagen), 'cortina' (franjas que se abren), 'enfoque' (sale de la oscuridad y se enfoca)
 * Tocar la imagen repite el efecto.
 */
window.Revelar = (function () {
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const suave = (a, b, x) => { const s = clamp((x - a) / (b - a), 0, 1); return s * s * (3 - 2 * s); };
  const salida = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const rand = (a, b) => a + Math.random() * (b - a);

  const css = document.createElement('style');
  css.textContent =
    '.rev-img{position:absolute;inset:0;margin:auto;max-width:94vw;max-height:94vh;opacity:0;filter:blur(32px) brightness(.15);transform:scale(1.1);transition:filter 3.2s ease,opacity 2.2s ease,transform 3.6s ease}' +
    '.rev-img.rev-on{opacity:1;filter:none;transform:none}' +
    '.rev-canvas{position:absolute;inset:0;width:100%;height:100%}';
  document.head.append(css);

  function cargar(src) {
    return new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = src; });
  }

  async function mostrar(cont, src, efecto) {
    const img = await cargar(src);
    cont.replaceChildren();

    if (efecto === 'enfoque') {
      const el = document.createElement('img');
      el.className = 'rev-img';
      el.src = src;
      el.alt = '';
      cont.append(el);
      el.getBoundingClientRect();
      requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('rev-on')));
      el.addEventListener('click', () => {
        el.classList.remove('rev-on');
        el.getBoundingClientRect();
        setTimeout(() => el.classList.add('rev-on'), 60);
      });
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.className = 'rev-canvas';
    cont.append(canvas);
    const ctx = canvas.getContext('2d');
    let W, H, ix, iy, iw, ih, raf = 0, parts = [], t0 = 0, corriendo = false;

    function calcular() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const pad = Math.min(W, H) * 0.04;
      const esc = Math.min((W - 2 * pad) / img.width, (H - 2 * pad) / img.height);
      iw = img.width * esc; ih = img.height * esc;
      ix = (W - iw) / 2; iy = (H - ih) / 2;
    }
    function final() {
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(img, ix, iy, iw, ih);
    }

    function prepararParticulas() {
      const off = document.createElement('canvas');
      off.width = Math.max(1, Math.round(iw)); off.height = Math.max(1, Math.round(ih));
      const g = off.getContext('2d');
      g.drawImage(img, 0, 0, off.width, off.height);
      const d = g.getImageData(0, 0, off.width, off.height).data;
      const paso = Math.max(3, Math.ceil(Math.sqrt(off.width * off.height / 9000)));
      parts = [];
      const R = Math.max(W, H);
      for (let y = 0; y < off.height; y += paso) {
        for (let x = 0; x < off.width; x += paso) {
          const k = (y * off.width + x) * 4;
          if (d[k + 3] < 20) continue;
          const a = rand(0, 6.283), r = R * rand(0.55, 1);
          parts.push({
            tx: ix + x, ty: iy + y, sx: W / 2 + Math.cos(a) * r, sy: H / 2 + Math.sin(a) * r,
            c: 'rgb(' + d[k] + ',' + d[k + 1] + ',' + d[k + 2] + ')',
            d: rand(0, 1.4), curva: rand(-140, 140), s: paso,
          });
        }
      }
    }

    function cuadroParticulas(t) {
      ctx.clearRect(0, 0, W, H);
      const alfaImg = suave(3.0, 4.2, t);
      if (alfaImg > 0) { ctx.globalAlpha = alfaImg; ctx.drawImage(img, ix, iy, iw, ih); }
      ctx.globalAlpha = clamp(1 - suave(3.4, 4.4, t), 0, 1);
      if (ctx.globalAlpha > 0) {
        for (const q of parts) {
          const p = clamp((t - q.d) / 1.8, 0, 1), e = salida(p);
          const dx = q.tx - q.sx, dy = q.ty - q.sy, L = Math.hypot(dx, dy) || 1;
          const off = (1 - e) * e * 4 * q.curva * 0.5;
          const x = q.sx + dx * e + (-dy / L) * off, y = q.sy + dy * e + (dx / L) * off;
          ctx.fillStyle = q.c;
          ctx.fillRect(x, y, q.s * (0.7 + 0.5 * e), q.s * (0.7 + 0.5 * e));
        }
      }
      ctx.globalAlpha = 1;
      return t > 4.5;
    }

    function cuadroCortina(t) {
      ctx.clearRect(0, 0, W, H);
      const N = 28, sw = iw / N, ss = img.width / N;
      for (let i = 0; i < N; i++) {
        const orden = Math.abs(i - (N - 1) / 2) / (N / 2);
        const e = salida((t - orden * 1.3) / 1.2);
        if (e <= 0) continue;
        ctx.drawImage(img, i * ss, 0, ss, img.height * e, ix + i * sw, iy, sw + 0.6, ih * e);
      }
      return t > 3;
    }

    function correr() {
      cancelAnimationFrame(raf);
      calcular();
      if (efecto !== 'cortina') prepararParticulas();
      const cuadro = efecto === 'cortina' ? cuadroCortina : cuadroParticulas;
      t0 = performance.now();
      corriendo = true;
      const loop = (ahora) => {
        const fin = cuadro((ahora - t0) / 1000);
        if (fin) { corriendo = false; final(); return; }
        raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
    }

    canvas.addEventListener('click', () => { if (!corriendo) correr(); });
    window.addEventListener('resize', () => { if (!corriendo) { calcular(); final(); } });
    correr();
  }

  return { mostrar };
})();
