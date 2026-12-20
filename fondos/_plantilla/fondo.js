/* PLANTILLA: copia esta carpeta, ponle otro nombre (ej. fondos/lluvia/),
 * cambia el id y dibuja lo que quieras. Luego corre: python3 tools/listar.py
 *
 * Todo lo que necesites debe estar DENTRO de factory (así el botón "HTML"
 * puede copiarlo a un archivo suelto).
 *
 * E trae: ctx, W, H, rand, clamp, rad, mezclar, suave, aRgb, rgba, elegir
 *         E.p = { x, y, activo }  -> posición del dedo/cursor
 */
Motor.registrar({
  id: 'plantilla',
  nombre: 'plantilla',
  descripcion: 'puntos que huyen del cursor (ejemplo)',
  factory: function (E) {
    const { ctx, W, H, rand, p } = E;
    let pts = [];
    return {
      init() {
        pts = Array.from({ length: 60 }, () => ({ x: rand(0, W), y: rand(0, H), vx: rand(-10, 10), vy: rand(-10, 10) }));
      },
      step(dt, t) {
        for (const q of pts) {
          q.x = (q.x + q.vx * dt + W) % W;
          q.y = (q.y + q.vy * dt + H) % H;
          if (p.activo) {
            const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy);
            if (d < 90 && d > 0.5) { q.x += dx / d * 120 * dt; q.y += dy / d * 120 * dt; }
          }
        }
      },
      draw(t) {
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        for (const q of pts) { ctx.beginPath(); ctx.arc(q.x, q.y, 2, 0, 6.283); ctx.fill(); }
      },
      click(x, y) { pts.push({ x, y, vx: rand(-10, 10), vy: rand(-10, 10) }); }, // opcional
    };
  },
});
