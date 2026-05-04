/* ============================================================
   REGALO FINAL · pantalla de celebración + vídeo
   ============================================================ */
(function () {
  'use strict';

  const { progreso, npc } = window.NoraCumple;

  // ----- DIÁLOGOS DE ESTELA --------------------------------
  const dialogosCelebracion = [
    "¡NORAAA! 🎉 Lo has petado.",
    "Has superado los tres retos de tu cumpleaños 💖",
    "Aquí abajo tienes tu regalo final esperándote.",
    "¡Pulsa la caja para abrirlo, estrella! 🌟"
  ];

  // ----- CONTROL ACCESO ------------------------------------
  // Si alguien entra a esta página sin haber completado los retos, lo redirigimos.
  if (!progreso.todoCompleto()) {
    document.body.innerHTML = `
      <main style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;text-align:center;">
        <h1 style="font-family:'Pacifico',cursive;color:#ff6bb5;font-size:2.4rem;">🔒 Aún no, Nora</h1>
        <p style="font-size:1.2em;font-weight:700;max-width:500px;">Tienes que completar los tres retos antes de abrir el regalo.</p>
        <a href="../index.html" style="margin-top:18px;background:linear-gradient(135deg,#ff6bb5,#b478ff);color:white;padding:14px 28px;border-radius:999px;font-weight:800;text-decoration:none;box-shadow:0 5px 0 #91337a;">⟵ Volver al hub</a>
      </main>
    `;
    return;
  }

  // ----- HELPERS -------------------------------------------
  function mostrarPantalla(id) {
    document.querySelectorAll('.regalo-pantalla').forEach(p => p.classList.remove('activa'));
    const el = document.getElementById(id);
    if (el) el.classList.add('activa');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ----- VIDEO ---------------------------------------------
  // El fallback siempre está debajo: si el vídeo carga, lo tapa; si no, se ve la ayuda.
  function cargarVideo() {
    const video = document.getElementById('regalo-video');
    const portada = document.getElementById('video-portada');
    video.load();
    function ocultarPortada() {
      portada.classList.add('oculta');
      video.removeEventListener('play', ocultarPortada);
    }
    portada.addEventListener('click', () => {
      portada.classList.add('oculta');
      video.play().catch(() => {});
    });
    video.addEventListener('play', ocultarPortada);
  }

  // ----- CONFETI -------------------------------------------
  function iniciarConfeti() {
    const cv = document.getElementById('confeti-regalo');
    const ctx = cv.getContext('2d');
    const colores = ['#ff6bb5', '#b478ff', '#ffd166', '#8ee9ff', '#ff97cf', '#ff9a00'];
    let particulas = [];

    function resize() {
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function crear(n) {
      for (let i = 0; i < n; i++) {
        particulas.push({
          x: Math.random() * cv.width,
          y: -10 - Math.random() * cv.height * 0.3,
          vx: (Math.random() - 0.5) * 1.6,
          vy: 1 + Math.random() * 3,
          r: 4 + Math.random() * 8,
          c: colores[(Math.random() * colores.length) | 0],
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.15,
          shape: Math.random() < 0.3 ? 'star' : 'rect'
        });
      }
    }
    crear(80);

    function dibujarEstrella(x, y, r) {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (Math.PI * 2 / 5) * i - Math.PI / 2;
        const px = x + Math.cos(a) * r;
        const py = y + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        const a2 = a + Math.PI / 5;
        ctx.lineTo(x + Math.cos(a2) * r * 0.5, y + Math.sin(a2) * r * 0.5);
      }
      ctx.closePath();
      ctx.fill();
    }

    function tick() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      particulas.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        if (p.shape === 'star') {
          dibujarEstrella(0, 0, p.r);
        } else {
          ctx.fillRect(-p.r/2, -p.r/2, p.r, p.r * 0.6);
        }
        ctx.restore();
        if (p.y > cv.height + 20) {
          p.y = -10;
          p.x = Math.random() * cv.width;
        }
      });
      requestAnimationFrame(tick);
    }
    tick();
  }

  // ----- INIT ----------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    iniciarConfeti();

    npc.montarNPC({
      contenedor: document.getElementById('regalo-npc'),
      disfraz: 'feliz',
      dialogos: dialogosCelebracion
    });

    document.getElementById('btn-abrir-regalo').addEventListener('click', (e) => {
      const caja = e.currentTarget;
      caja.classList.add('abriendo');
      progreso.marcar('regaloVisto', true);
      setTimeout(() => {
        mostrarPantalla('pantalla-video');
        cargarVideo();
      }, 1000);
    });

    document.getElementById('btn-volver-caja').addEventListener('click', () => {
      const video = document.getElementById('regalo-video');
      try { video.pause(); } catch (e) {}
      const caja = document.getElementById('btn-abrir-regalo');
      caja.classList.remove('abriendo');
      mostrarPantalla('pantalla-caja');
    });
  });
})();
