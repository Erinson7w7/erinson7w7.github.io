/* Fondo: personaje en pixel art (versión laptop). Los píxeles se dispersan al tocar o mover el dedo/cursor.
 * El dibujo está guardado como texto (paleta + filas), así no depende de cargar una imagen.
 * Los valores de CONFIG se pueden cambiar. */
Motor.registrar({
  id: 'pixel-laptop',
  nombre: 'pixel (laptop)',
  descripcion: 'personaje en pixel art, pensado para laptop; mueve el cursor para dispersar los píxeles',
  factory: function (E) {
    const { ctx, W, H, p } = E;

    const CONFIG = {
  CANTIDAD_ADORNOS: 40,              // brillos y signos ? flotando
  TAMANO_ADORNOS: 5,                 // tamaño de los adornos
  TAMANO: 0.75,                      // tamaño del personaje (1 = todo el lado corto)
  ALTURA: 0.52,                      // posición vertical (0 = arriba, 1 = abajo)
  VELOCIDAD: 1.0,                    // velocidad de la animación
  INTENSIDAD: 1.0,                   // cuánto se dispersan los píxeles
  FLOTACION: 2,                      // sube y baja, en píxeles del dibujo (0 = quieto)
  COLOR_FONDO: '#d8d3ce',            // color del fondo
  COLORES_ADORNOS: ['#da766e','#3f3c3a','#ffffff','#f0c6c2'], // colores tomados de tu imagen
  FPS_MAXIMO: 60,                    // cuadros por segundo
  DPR_MAXIMO: 2,                     // nitidez máxima
  GIROSCOPIO: false,                 // moverse al inclinar el equipo
    };

    // paleta: cada letra es un color; el punto es transparente
    const PALETA = {"a": "rgb(6,4,4)", "b": "rgb(141,90,85)", "c": "rgb(219,119,111)", "d": "rgb(90,83,76)", "e": "rgb(232,233,233)", "f": "rgb(238,238,238)", "g": "rgb(239,239,240)", "h": "rgb(27,25,24)", "i": "rgb(255,255,255)", "j": "rgb(65,63,61)", "k": "rgb(62,60,57)", "l": "rgb(219,220,221)", "m": "rgb(136,138,140)", "n": "rgb(137,49,43)", "o": "rgb(242,243,244)", "p": "rgb(112,113,116)", "q": "rgb(170,165,165)", "r": "rgb(242,236,233)", "s": "rgb(197,192,190)", "t": "rgb(248,238,237)", "u": "rgb(43,42,42)", "v": "rgb(52,50,49)", "w": "rgb(245,225,221)", "x": "rgb(205,204,204)", "y": "rgb(253,243,240)", "z": "rgb(240,198,195)"};
    const FILAS = [
      '................................................................................................................................',
      '................................................................................................................................',
      '................................................................................................................................',
      '................................................................................................................................',
      '................................................................................................................................',
      '....................................................................................................aaaaaaaaa...................',
      '.................................................................................................aaabccccccccaaa................',
      '..............................................................................................aaaccccccccccccccaaa..............',
      '............................................................................................aaaccccccccccccccccccaa.............',
      '............................................................................................acccccccccccccccccccccca............',
      '...........................................................................................aaccccccccccccccccccccccca...........',
      '............................................................................................acccccccccccccccccccccccca..........',
      '............................................................adda............................accccccccccccccccccccccccca.........',
      '.....................................................aaaaaaaaaaaaaaaaaaa....................accccccccccccccccccccccccca.........',
      '.................................................aaaaeffffffffffffffffeaaaaa................acccccccccccccccccccccccccca........',
      '............................................aaaaaafffffffffffffffffffffffffeaaa.............acccccccccccccccccccccccccca........',
      '.......................................aaaaaaadfffffffffffffffffffffffffffffffgaaa..........accccccccccaaaahccccccccccca........',
      '....................................aaagfgffffffffffffffffffffffffffffffffffffffefaaa.......acccccccccaaiiiaaccccccccccaa.......',
      '..................................aaafffffffffffffffffffffffffffffffffffffffffffffffaaa.....acccccccccaiiiiiaccccccccccca.......',
      '................................aaagfffffffffffffffffffffffffffffffffffffffffffffffffgaaa...accaaaaaaaiiiiiiaccccccccccca.......',
      '...............................aaefffffffffffffaaaaaaaaaaaaaaaaffffffffffffffffffffffgfggaa.aaaaaaiiiiiiiiiiaccccccccccca.......',
      '..............................aefffffffffffeaaaajjjjjjjjjjjjkjaaaaaeffffffffffffffffffffffaaiiiiiiiiiiiiiiiahccccccccccca.......',
      '............................aafffffffffffeaaajjjjjjjjjjjjjjjjjjjjjaaaafgffffffffffffffffffffaaiiiiiiiiiiiaaacccccccccccha.......',
      '...........................aaffffffffffeaajjjjjjjjjjjjjjjjjjjjjjjjjjjaaafffffffffffffffffffffaaiiiaaaaaaabccccccccccccca........',
      '..........................aaeffffffffgaajjjjjjjjjjjjjjjjjjjjjjjjjjjjjjjaaafffffffffffffffffffeeaaaaaccccccccccccccccccca........',
      '.........................aegffffffffeaajjjjjjhaaaaaaaaaaaaaajjjjjjjjjjjjjaaeffffffffffffffffgffaacccccccccccccccccccccaa........',
      '........................alfffffffffgajjjjjaaaamgffffffffffaaaaaajjjjjjjjjjjaffffffffffffffffgffnnccccccccccccccccccccca.........',
      '.......................aefffffffffoajjjaaafmgmegggffffffffffffgaaaajjjjjjjjjaaffffffffffffffgffnccccccccccccccccccccca..........',
      '......................aagfffffffffakjaaagfmmgmffffffffffffffffefffeaaajjjjjjjaaefffffffffffffffncccccccccccccccccccca...........',
      '.....................aafffffffffeaaaaffffgmfgmfffffffffffffffffgfffgpiaahjjjjjaaefffffffffffffgnccccccccccccccccccaa............',
      '.....................affffffffffaaaffffffomffmfffffffffffffffffffffffpeeaaajjjjaaffffffffffffffnccccccccccccccccaaa.............',
      '....................agfffffffffemegffffgfmfggmfglgfffffffffffffffffffepeeeaaajjjaaffffffffffffnnccccccccccccaaaaa...............',
      '...................affffffffffgmeffffffgfmgfffffllffffffffffffffffffffopfffoaaajjaafffffffffffnnccccccccccaaaa..................',
      '..................aagfffffffffmmfffffffgfmfgffffqffffffffffffffffffffffopgffffaajjaffffffffffgnccccccccccaa.....................',
      '..................affgrfffffffmgfffffffgmfffmfffqgffffffffffffffffffffffppgffffgaajaffffffffffnccccccccccaa.....................',
      '.................afffssfffffemeffffffffgmfffmfffgqfffffffffffffffffffffffppffffffaaaaeffffffffncccccccccca......................',
      '.................affmmefffffmoffffffffffmfffmffffqffffffffffffffffffffffffpfffffffeaaffffffffnnccccccccccna.....................',
      '................aeffmsffffffmffffffffffmmfffmffffqfffffffffffffffffffffffffpfffffffffafffffffbnnnccccccccna.....................',
      '................aeemmffffffmoffffffffffmfffffmfffqgffffffffffffffffffffffffgpffffffffefffffffetnnnnnnccccnsa....................',
      '...............affmmgffffoemfffffffffffufffffmffrqfffffffffffffffffffffffffgppfffffffffffffffffrrfrbnnnnnnsaa...................',
      '...............aggmmgfgffgmffffffffffffuffffgmffrfqgfffffffffffffffffffffffrfpefffffffffffffffffffgfffgbnsssa...................',
      '..............aefmmfiiiifmmfffffffffffuvfffffmegffqggfffffffffffffffffffffffffpefffffffffffiiiiinnnefffssssssa..................',
      '..............affmmiiiiiemffigffffffffuufffffmgfffqfffffffffffffffffffffffffffpefffffffffffiinnnnnnnnrggsssssa..................',
      '.............aaemmmiiiiimmfiiifffffffeuuffffffmfffoqffffffffffffffffffffffffffgpffffffffiffinncccccccnnessssssa.................',
      '.............aeemmgiiiiimffiiigfgffffuuuffffffmffffqgffffffffffffffffffgfffffffpfffffffiiiiincccccccccnnssssssa.................',
      '.............afpimfiiiifmfffiifffffffuuugfffgffmfffqqfffffffffffffffffiiiffgigfgpffffffiiiincccccccccccnsssssssa................',
      '............aaemmoffffgmgffffffsffffvuuvffffgffmfffgmffffffffffffffffffiifffifffpofffffiiioncccccccccccnnssssssa................',
      '............aemmmofffffmfffffffsefffuujvfffffffgmfffmmfffffffffffffffffgffffffffpprfffffggnnccccccccccccnsssssssa...............',
      '............afmimgfffffmffffffsqgffeuujjufffffffmmfffmffffffffffffffffffffffffffopffffffffnnccccccccccccnsssssssa...............',
      '............afmmggffffmgffffffsqgffeujjjugefffffrmeffgmffffffffffffffffffffffffffpofffffffnnccccccccccccnsssssssaa..............',
      '...........aammmfffffgmgffffffsqfffuujjjuofffffffgmfffmmgffffffffffffffffffffffffppffffffffnccccccccccccnssssssssa..............',
      '...........aomimfffffgmgffffffsqfffujjjjjvgffffffffmfrommfffffffffffffffffffffffffpffffffgfnnccccccccccnnssssssssa..............',
      '...........aomimfffffmfgfffffssagfgujjjjjueffffffffgmffemmffffffffffffffffffffffffpgfffffffwnccccccccccnofsssssssa..............',
      '...........aommefffffmfffffffssaffgujjjjjvgfffffffffemgofmmfffffffffffffffffffffffpffgffffffwnncccccccnwffssssssssa.............',
      '...........agmmffffffmfffffffsaagfvjjjjjjjuffffffffffommffmmffffffffffffffffffffffpffgffffffggnnnnnnnnefrfssssssssa.............',
      '...........aommffffffmfffffffsaaafujjjjjjjuffffffffffffmmfffmefffffffffffffffffffffpffffffffffftnnnnfffffgssssssssa.............',
      '...........agmmfgfffgmfffffffsauafujjjjjjjjuffffffffffffemmffmmgfffffffffffffffffgfpffffffffffffffffffffffssssssssa.............',
      '...........ammmfgffffmfffffffsakhfujjjjjjjjjugfffffffffffgmmmfommofffffffffffffffgfpffffffffffffffffffffffssssssssa.............',
      '...........ammmggfffomffffffgxajjujjjjjjjjjjveffffffffffffffmmmoemmgffgffffffffffffpffffffffffffffffffffffssssssssaa............',
      '...........ammggffffemffffffgaajjujjjjjjjjjjjuefffffffffffffgommmemmmggffffffffffffpffffffffffffffffffffffsssssssssa............',
      '...........ammffffffgmfffffffaajjjjjjjjjjjjjjjueffueegfffffffffgemmmmmmmoffffffffffpffffffffffffffffffffffmssssssssa............',
      '...........ammfffffffmfffffffajjjjjjjjjjjjjjjjjuofguveeffffffffffffgmmmmmmmfffffffgpffffffffffffffffffffggmssssssssa............',
      '...........aqmgffffffmfffffffajjjjjjjjjjjjjjjjjjueffuvgffffffffffffffffggmmmmmgffffpffffffffffffffffffffggsssssssssa............',
      '............amfffffffmfffggffajjjjjjjjjjjjjjjjjjjufgeuuffffffffffffffffffffffffffffpofffffffffffffffffffgmsssssssssa............',
      '............amfffffffmofggfffajjjjjjjjjjjjjjjjjjjjuueouuuefffffffffffffffffffffffffpgfffffffffffffffffffgmsssssssssa............',
      '............amfffffffomfgglffajjjjjjjjjjjjjjjjjjjjjjueuujugffffffffffffffffffffffffpefffffffffffffffffffgmsssssssssa............',
      '............ameffffffsmfffiffajjjjjjjjjjjjjjjjjjjjjjjuvuujuugffffffffffgqqfffffffffpffffffffffffffffffffgmsssssssssa............',
      '............aamgfffffsmgffaffaajjjjjjjjjjjjjjjjjjjjjjjuuuujjveffffffffffpqgffffffgspfffffffffffffffffffffssssssssssa............',
      '............ammffffffssmgfaefaajjjjjjjjjjjjjjjjjjjjjjjjjuuujjuuffffffffffpqffffffgspffffffffffffffffffffmssssssssssa............',
      '............ammffffffssmogaaffajjjjjjjjjjjdjjjjdjjjjjjjjjjuuujjuuffffffffppfffffffspfffffffffffffffffffomssssssssssa............',
      '............afmffffggsssmeaaafaddkjdjjjkjjjjjjjjjjjjjjjddjjduujkduuvffffffppfffffgspfffffffffffffffffffgmssssssssssa............',
      '............afmmfffggssssmajaaahkjjuuuuuuuaaaaaaaaaaaaaaaaaajjjjjjjjuuofffeppgfffsspfffffffffffffffffffmssssssssssaa............',
      '............afemfffffgssspauuaaauuuuuuduaaarttttttttttttttaaaaaaaaaaaahahfeeppfgfsspfffffffffffffffffffmssssssssssa.............',
      '...........aaffgfffffgsaaaajjjaajjjjjjkaarttttttttttttttttttttttttttraaaaaaaoppffspgffffffffffffffffffgmssssssssssa.............',
      '...........aafffffffffajjjajjjjkjjkdjaatttttttttttttttttttttttttttttttttttyraaappspfffffffffffffffffffmsssssssasssa.............',
      '...........uaffffffffaajjjjjjjjjjjjjaattttttttttttttttttttttttttttttttttzzzzzzzaappmffffffffffffffffggmsssssssasssa.............',
      '...........aaffffffffajjjjjjjjjjdjaattttttttttttttttttttttttttttttttttzzzzzzzzzzzzmomofffffffffffffffgmsssssssaassa.............',
      '............affgfffffajjjjjjjjjjkaarttttttttttttttttttttttttttttttttttzzzzzzzzzzzmeffgfffffffffffffffmssssssssaasa..............',
      '............affsfffffajjjjjjjdjjarttttttttttttttttttttttttttttttttttttzzzzzzzzzzzmgffffffffffffffffffmsssssssaaasa..............',
      '............affsfffffajjjjjjjjjartttttttttttttttttttttttttttttttttttttzzzzzzzzzzzmffffffffffffffffffmssssssssapasa..............',
      '............affsfffffajjjjjjjaartttttttttttttttttttttttttttttttttttttttzzzzzzzzzmffffffffffffffffffomssssssssa.aaa..............',
      '............aggaxffffaajjjddjatttttttttttttttttttttttttttttttttttttttttttttzzzzzmffffffffffffffffffmsssssssssa.aa...............',
      '............aafaaofffgajjjjjattttttttttttttttttttttttttttttttttttttttttttttttttmfffffffffffffffffggmssssssssa..aa...............',
      '.............afaaefffffajjjatttttttttttttttttttttttttttttttttttttttttttttttttttmfffffffffffffffffgmsssssssssa..aa...............',
      '.............agaaafffffaajaattttttttttttttttttttttmmmmmtttttttttttttttttttttttmmffffffffffffffffgmsssssssssa..aa................',
      '..............afaaafffffaaattttttttttttttttttttttttttttttttttttttttttttttttttrmfffffffffffffffffemssssssssa...aa................',
      '..............aga.aegffffsbbtttttttttttttttttttttttttttttttttttttttttttttttttmeffffffffffffffffgmsaasssssaa...a.................',
      '...............aa..afffffssbbbtttttttttttttttttttttttttstttttttttttttttttttttmfffffffffffffffffmsaasssssaa....a.................',
      '...............aa...aefffgsssbbbtttttttttttttttttttttttrttttttttttttttttttttmffffffffffffffffgmssaassssaa....a..................',
      '................aa...aeffeasssssbbbttttttttttttttttttttttttttttttttttttttttmfffffffffffffffffmssaaasssaa........................',
      '.................a....aafeaaasssssbbbbtttttttttttttttttttttttttttttttttttttmfffffffffffffgggmssa.assaa..........................',
      '.......................aaegaaassssssssbbbbbtttttttttttttttttttttttttttttbbdffffffoppgffffgmmsaa..asaa...........................',
      '.........................aaaaiaaasssssssssbbbbbbbbbttttrttttttttbbbbbbbbsjeffffopppffgggfmmsaa..aaa.............................',
      '...........................aaa..aaassssaassssssssbbbbqqqqqqqqqqqbsssssssdoffgoppsspefgommsaa....aa..............................',
      '.............................aa...aaaasaaaassssssssaahuhhuuuhhuhaasssssjdiaaapssaaefaaasaaa.....................................',
      '......................................aaaiaaaasssssauuuuuuuuuuuuuasssaahaaiaaaaaaaaaaaaaa.......................................',
      '........................................aaaahaahhhaauuuuuuuuuuuuuaaaaahhhaaaaa..................................................',
      '.......................................aauuuuhuuhhuuuuuuuuuuuuuuuuhhhhhhhuuuaaa.................................................',
      '......................................aajjjjuuuuhuuuuuuuuuuuuuuuuuuhuuuhuuuuuuaa................................................',
      '......................................ajjjjjujjuuuuuuuuuuuuuuuuuuuuhuuuhuuuuuuuaa...............................................',
      '.....................................ajjjjjjjjjujjjjjkuuuuuuuuuuuuuhuuuhuuuujjjja...............................................',
      '.....................................ajjjjjujjujjjjjjddjjdjddkdjkkjjujjujjjjjjjjja..............................................',
      '.....................................ajjjjjujujjdjjkjjjuuujjjkjdjdkjujkujjjjjjjjja..............................................',
      '....................................aajjjjjujukjduuuujjkkjjjuuuujjjjjujjjjjjjjjjjja.............................................',
      '....................................ajjjjjjuudjuuukjjjjuuujjjjuquuujduujjjjjjjjjjja.............................................',
      '....................................ajjjjjjuuuuqqqujjjutttujjjjurqsuujujujjjjjjjjjaa............................................',
      '....................................ajjjjjjuusqtrujjuurtuyyuujjjutrrquuuujjjjjjjjjka............................................',
      '....................................ajjjjjujjuvurujjuuujjuuvujjjuthuukjjujjjjjjjjjja............................................',
      '....................................ajjjjjujjjjuuujjujjjjjjjvjjjahujjjjjjujjjjjjjjja............................................',
      '...................................aajjjjuuuujjjjjjjjuuuuuujjjjjjajjjjjjjujjjjjjjjjaa...........................................',
      '...................................ajjjjhjdjjjuujuuuuyttttquuuuujuuuuuuuuuujjjjjjjjjaaa.........................................',
      '..................................ajjjjhjjjjddjjuurttttttttttruuukkjjdjjddjujjjjjjjjjjaa........................................',
      '................................aajjjjhjjjjjjjjdjjuurtttttttrvjkdkddjjjjjjjujjjjjjjjjjja........................................',
      '...............................aajjjjkhjjjjjjjjjjdkjuttttttuukjjjjjjjjjjjjjjujjjjjuuuuua........................................',
      '...............................ajjjjjhjjjjjjjjjjjjdjjuyttrujjdjjjjjjjjjjjjjjjkjuuuuuuuua........................................',
      '...............................ajjjjjhjjjjjjjjjjjjjjdjuuhvjdjjjjjjjjjjjjjjjjjuuuuuuuuuaa........................................',
      '................................ajjjjhjjjjjjjjjjjjjjkkjujjdjjjjjjjjjjjjjjjjjjuuuuuuuuua.........................................',
      '................................aajjjhjuukjjjjjjjjjjjjdjjjjjjjjjjjjjjjjjjjjjjuuuuuuuuaa.........................................',
      '.................................aajjhhuuuuuujjjjjjjjjjjdjjjjjjjjjjjjjjkjjjjjhuuuuuuuaa.........................................',
      '..................................ajjkhuuuuuuuujjjjjjjjjjjjjjjjjjjuuuuuuuuuuhhhhhhhhhaa.........................................',
      '..................................ahhhhuuuuuuuuuuujjjjjjjjjjjjjuuuuuuuuuuuuuhhhhhhhhhha.........................................',
      '..................................aauuahuuuuuuuuuuuujjjjjjjjjuuuuuuuuuuuuuuuhhaaaaaaaaa.........................................',
      '...................................aaaaauuuuuuuuuuahujjjjjjahhhhhhhhhhhhhhhhaahaaaap............................................',
      '........................................aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa...................................................',
      '................................................................................................................................',
      '................................................................................................................................',
      '................................................................................................................................',
      '................................................................................................................................'
    ];

    const azar = (a, b) => a + Math.random() * (b - a);
    const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
    const dpr = Math.max(1, ctx.getTransform ? ctx.getTransform().a : (window.devicePixelRatio || 1));
    // cada píxel del dibujo ocupa un número entero de píxeles reales: así se ve nítido
    const lado = Math.max(1, Math.floor(Math.min(W, H) * CONFIG.TAMANO * dpr / 128)) / dpr;
    const ox = (W - 128 * lado) / 2, oy = H * CONFIG.ALTURA - 64 * lado;

    let t = 0, pix = [], adornos = [], ondas = [];
    const mouse = { x: -9999, y: -9999, t: -99 }, para = { x: 0, y: 0 };
    let giro = null, base = null, prev = null;
    const SIGNO = ['.###.', '#...#', '...#.', '..#..', '..#..', '.....', '..#..'];

    function alGirar(e) {
      if (e.gamma === null || e.beta === null) return;
      if (!base) base = { g: e.gamma, b: e.beta };
      base.g += (e.gamma - base.g) * 0.01; base.b += (e.beta - base.b) * 0.01;
      giro = { x: limitar((e.gamma - base.g) / 15, -1, 1), y: limitar((e.beta - base.b) / 15, -1, 1) };
    }

    function empujar(x, y, radio, fuerza) {
      const bx = ox + para.x * 10, by = oy + para.y * 10;
      for (const q of pix) {
        const ux = bx + (q.i + q.dx + 0.5) * lado - x, uy = by + (q.j + q.dy + 0.5) * lado - y, d = Math.hypot(ux, uy);
        if (d < radio && d > 0.1) {
          const f = (1 - d / radio) * fuerza * CONFIG.INTENSIDAD * azar(0.6, 1.4);
          q.vx += ux / d * f; q.vy += uy / d * f;
        }
      }
    }

    return {
      init() {
        t = 0; pix = []; adornos = []; ondas = [];
        for (let j = 0; j < 128; j++) {
          for (let i = 0; i < 128; i++) {
            const ch = FILAS[j][i];
            if (ch === '.') continue;
            // al inicio los píxeles llegan desde fuera y arman el dibujo
            pix.push({ i, j, color: PALETA[ch], dx: azar(-150, 150), dy: azar(-150, 150), vx: 0, vy: 0 });
          }
        }
        pix.sort((a, b) => (a.color < b.color ? -1 : a.color > b.color ? 1 : 0));
        for (let n = 0; n < CONFIG.CANTIDAD_ADORNOS; n++) {
          adornos.push({ x: Math.random(), y: Math.random(), v: azar(0.01, 0.04), z: azar(0.4, 1), fase: azar(0, 6.28),
            tipo: Math.random() < 0.25 ? 1 : 0, color: CONFIG.COLORES_ADORNOS[n % CONFIG.COLORES_ADORNOS.length] });
        }
        if (CONFIG.GIROSCOPIO && E.vivo) window.addEventListener('deviceorientation', alGirar);
      },
      destruir() { window.removeEventListener('deviceorientation', alGirar); },

      step(dt) {
        t += dt;
        // el cursor o el dedo empuja los píxeles
        if (p.activo) {
          if (prev) {
            const d = Math.hypot(p.x - prev.x, p.y - prev.y);
            if (d > 1) { mouse.x = p.x; mouse.y = p.y; mouse.t = t; empujar(p.x, p.y, 16 * lado, Math.min(2.5, d * 0.15)); }
          }
          prev = { x: p.x, y: p.y };
        } else prev = null;

        const meta = giro || (t - mouse.t < 3 ? { x: mouse.x / W * 2 - 1, y: mouse.y / H * 2 - 1 } : { x: Math.sin(t * 0.4) * 0.4, y: 0 });
        para.x += (meta.x - para.x) * Math.min(1, dt * 4);
        para.y += (meta.y - para.y) * Math.min(1, dt * 4);

        for (const a of adornos) {
          a.y -= a.v * dt * CONFIG.VELOCIDAD;
          if (a.y < -0.08) { a.y = 1.08; a.x = Math.random(); }
        }
        for (let n = ondas.length - 1; n >= 0; n--) {
          ondas[n].r += dt * 420 * CONFIG.VELOCIDAD;
          if (1 - ondas[n].r / 350 <= 0) ondas.splice(n, 1);
        }
        const paso = Math.min(dt * 60, 3), freno = Math.pow(0.86, paso);
        for (const q of pix) {
          if (q.dx || q.dy || q.vx || q.vy) {
            q.vx = (q.vx - q.dx * 0.03 * paso) * freno; q.vy = (q.vy - q.dy * 0.03 * paso) * freno;
            q.dx += q.vx * paso; q.dy += q.vy * paso;
            if (Math.abs(q.dx) + Math.abs(q.dy) < 0.3 && Math.abs(q.vx) + Math.abs(q.vy) < 0.05) q.dx = q.dy = q.vx = q.vy = 0;
          }
        }
      },

      draw() {
        ctx.fillStyle = CONFIG.COLOR_FONDO;
        ctx.fillRect(0, 0, W, H);
        // brillos y signos de interrogación flotando
        for (const a of adornos) {
          const s = Math.max(2, Math.round(a.z * CONFIG.TAMANO_ADORNOS));
          const x = a.x * W + Math.sin(t * CONFIG.VELOCIDAD + a.fase) * 14 + para.x * a.z * 22, y = a.y * H + para.y * a.z * 22;
          ctx.fillStyle = a.color; ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(t * 1.5 + a.fase));
          if (a.tipo) {
            for (let f = 0; f < 7; f++) for (let c = 0; c < 5; c++) if (SIGNO[f][c] === '#') ctx.fillRect(x + c * s, y + f * s, s, s);
          } else { ctx.fillRect(x - s, y, s * 3, s); ctx.fillRect(x, y - s, s, s * 3); }
        }
        ctx.globalAlpha = 1;
        // ondas al tocar
        for (const o of ondas) {
          ctx.globalAlpha = Math.max(0, 1 - o.r / 350); ctx.fillStyle = CONFIG.COLORES_ADORNOS[0];
          const s = Math.max(3, lado);
          for (let g = 0; g < 6.28; g += 0.2) ctx.fillRect(Math.round((o.x + Math.cos(g) * o.r) / s) * s, Math.round((o.y + Math.sin(g) * o.r) / s) * s, s, s);
        }
        ctx.globalAlpha = 1;
        const flota = Math.round(Math.sin(t * 1.6 * CONFIG.VELOCIDAD) * CONFIG.FLOTACION) * lado;
        const bx = ox + para.x * 10, by = oy + para.y * 10 + flota;
        ctx.fillStyle = 'rgba(0,0,0,0.12)';
        ctx.fillRect(bx + 34 * lado + flota * 0.5, oy + 127 * lado, 60 * lado - flota, 3 * lado);
        let color = '';
        for (const q of pix) {
          if (q.color !== color) { color = q.color; ctx.fillStyle = color; }
          ctx.fillRect(bx + (q.i + q.dx) * lado, by + (q.j + q.dy) * lado, lado + 0.4, lado + 0.4);
        }
      },

      click(x, y) {
        mouse.x = x; mouse.y = y; mouse.t = t;
        ondas.push({ x, y, r: 0 }); if (ondas.length > 5) ondas.shift();
        empujar(x, y, 32 * lado, 7);
      },
    };
  },
});
