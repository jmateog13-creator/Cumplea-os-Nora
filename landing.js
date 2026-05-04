/* ============================================================
   LANDING HUB · Cumpleaños de Nora
   ============================================================ */
(function () {
  'use strict';

  const { progreso, npc } = window.NoraCumple;

  // ---------- DIÁLOGOS DE INTRO ----------
  const dialogosBienvenida = [
    "¡Hola Noraaa! ✨ Soy Estela, un hada de la música POP.",
    "Hoy es un día súper especial: ¡es tu cumpleaños! 🎂",
    "Te he preparado cuatro mini retos chulísimos solo para ti.",
    "Cuando los superes los cuatro, se desbloqueará tu regalo final 🎁",
    "Pulsa una tarjeta y empezamos. ¡Vas a brillar como una estrella! ⭐"
  ];

  // Versión cuando ya ha completado todo
  const dialogosFinal = [
    "¡Lo conseguiste, Nora! 🌟 Has superado los cuatro retos.",
    "Pulsa el regalo final dorado para ver lo que te espera 🎁"
  ];

  // ---------- RENDER ESTADO ----------
  function actualizarEstado() {
    const p = progreso.cargar();
    const claves = ['juego1', 'juego2', 'juego3', 'comic'];
    claves.forEach(k => {
      const tarjeta = document.querySelector(`[data-reto="${k}"]`);
      const estado  = document.querySelector(`[data-estado="${k}"]`);
      if (!tarjeta || !estado) return;
      if (p[k]) {
        tarjeta.classList.add('completado');
        estado.textContent = '¡Completado! ✓';
      } else {
        tarjeta.classList.remove('completado');
        estado.textContent = 'Pendiente';
      }
    });

    // Progreso del regalo (4 retos)
    const completos = claves.filter(k => p[k]).length;
    const pct = (completos / claves.length) * 100;
    document.getElementById('reto-progreso-fill').style.width = pct + '%';

    const tarjetaRegalo = document.querySelector('[data-reto="regalo"]');
    const btnRegalo = document.getElementById('reto-regalo-btn');
    const descRegalo = document.getElementById('regalo-desc');

    if (progreso.todoCompleto()) {
      tarjetaRegalo.classList.add('desbloqueado');
      btnRegalo.removeAttribute('aria-disabled');
      btnRegalo.textContent = '🎁 ¡Abrir regalo!';
      descRegalo.textContent = '¡Está listo! Tu regalo te espera dentro 💖';
    } else {
      tarjetaRegalo.classList.remove('desbloqueado');
      btnRegalo.setAttribute('aria-disabled', 'true');
      btnRegalo.textContent = `🔒 Faltan ${claves.length - completos} retos`;
      descRegalo.textContent = `Completa los ${claves.length} retos para desbloquearlo.`;
    }
  }

  // ---------- BLOQUEAR REGALO SI NO ESTÁ LISTO ----------
  function bloquearRegaloSiHaceFalta(e) {
    if (!progreso.todoCompleto()) {
      e.preventDefault();
      npc.flash('Aún te faltan retos por superar, Nora 💪 ¡Sigue!', { duracion: 2800 });
    }
  }

  // ---------- RESET + DESBLOQUEAR TEST ----------
  function vincularReset() {
    document.getElementById('btn-reset').addEventListener('click', () => {
      if (confirm('¿Empezar de cero? Se perderá todo el progreso.')) {
        progreso.reset();
        actualizarEstado();
        npc.flash('Listo Nora, todo a cero. ¡A jugar otra vez! ✨');
      }
    });

    const btnTest = document.getElementById('btn-desbloquear-test');
    if (btnTest) {
      btnTest.addEventListener('click', () => {
        progreso.marcar('juego1', true);
        progreso.marcar('juego2', true);
        progreso.marcar('juego3', true);
        progreso.marcar('comic', true);
        actualizarEstado();
        npc.flash('🔓 Modo test: todo desbloqueado. ¡Ya puedes abrir el regalo!');
      });
    }
  }

  // ---------- CONFETI ----------
  function iniciarConfeti() {
    const cv = document.getElementById('confeti');
    const ctx = cv.getContext('2d');
    const colores = ['#ff6bb5', '#b478ff', '#ffd166', '#8ee9ff', '#ff97cf'];
    let particulas = [];

    function resize() {
      cv.width = window.innerWidth;
      cv.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    function crear(n = 60) {
      for (let i = 0; i < n; i++) {
        particulas.push({
          x: Math.random() * cv.width,
          y: -10 - Math.random() * cv.height * 0.5,
          vx: (Math.random() - 0.5) * 1.2,
          vy: 1 + Math.random() * 2.5,
          r: 4 + Math.random() * 6,
          c: colores[(Math.random() * colores.length) | 0],
          rot: Math.random() * Math.PI,
          vrot: (Math.random() - 0.5) * 0.1
        });
      }
    }
    crear(40);

    function tick() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      particulas.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.vrot;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.r/2, -p.r/2, p.r, p.r * 0.6);
        ctx.restore();
        if (p.y > cv.height + 20) {
          p.y = -10;
          p.x = Math.random() * cv.width;
        }
      });
      requestAnimationFrame(tick);
    }
    tick();

    // Lluvia extra al desbloquear regalo
    if (progreso.todoCompleto()) crear(60);
  }

  // ---------- INIT ----------
  document.addEventListener('DOMContentLoaded', () => {
    actualizarEstado();

    const dialogos = progreso.todoCompleto() ? dialogosFinal : dialogosBienvenida;
    npc.montarNPC({
      contenedor: document.getElementById('hub-npc'),
      disfraz: 'normal',
      dialogos
    });

    document.getElementById('reto-regalo-btn')
      .addEventListener('click', bloquearRegaloSiHaceFalta);

    vincularReset();
    iniciarConfeti();
  });
})();
