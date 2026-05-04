/* ============================================================
   COMIC · cuestionario para Nora
   ============================================================ */
(function () {
  'use strict';

  const { progreso, npc } = window.NoraCumple;

  // ------------------------------------------------------------
  // 📝 PREGUNTAS · EDITA AQUÍ las que quieras hacerle a Nora
  //
  // Cada pregunta tiene:
  //   - texto: la pregunta
  //   - opciones: array de respuestas
  //   - correcta: índice (empieza en 0) de la respuesta correcta
  //
  // Cambia las preguntas/respuestas a tu gusto antes de regalarlo.
  // ------------------------------------------------------------
  const PREGUNTAS = [
    {
      texto: '¿Cómo se llama la protagonista del cómic?',
      opciones: ['Estela', 'Nora', 'Olivia', 'Taylor'],
      correcta: 1
    },
    {
      texto: '¿Cuál es el animal favorito que aparece en la historia?',
      opciones: ['Un gato', 'Un unicornio', 'Un perrito', 'Un pájaro'],
      correcta: 1
    },
    {
      texto: '¿De qué color es el vestido mágico?',
      opciones: ['Rosa', 'Azul', 'Lila', 'Dorado'],
      correcta: 0
    },
    {
      texto: '¿Qué necesita Nora para llegar al concierto?',
      opciones: ['Una llave', 'Un mapa', 'Una estrella mágica', 'Un micrófono'],
      correcta: 2
    },
    {
      texto: '¿Cómo termina la historia?',
      opciones: ['Cantando con sus amigas', 'Bailando sola', 'Durmiendo', 'En el cole'],
      correcta: 0
    }
  ];

  const VIDAS_INICIAL = 3; // total de fallos permitidos

  // ----- DIÁLOGOS ESTELA ------------------------------------
  const dialogosIntro = [
    "¡Hola Nora! ✨ Toca leer un cómic 📖",
    "Te tengo una historia preparada solo para ti.",
    "Léela con calma porque después haré unas preguntitas.",
    "Si fallas más de 3 veces, vuelves a leer y a probar 💖",
    "¿Lista? ¡Empezamos!"
  ];

  // ----- ESTADO ---------------------------------------------
  let estado = {
    pantalla: 'pantalla-intro',
    preguntaActual: 0,
    vidas: VIDAS_INICIAL,
    bloqueado: false
  };

  // ----- HELPERS --------------------------------------------
  function mostrarPantalla(id) {
    document.querySelectorAll('.comic-pantalla').forEach(p => p.classList.remove('activa'));
    const el = document.getElementById(id);
    if (el) {
      el.classList.add('activa');
      estado.pantalla = id;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function pintarVidas() {
    const cont = document.getElementById('quiz-vidas');
    cont.innerHTML = '';
    for (let i = 0; i < VIDAS_INICIAL; i++) {
      cont.innerHTML += i < estado.vidas ? '❤' : '🤍';
    }
  }

  function pintarPregunta() {
    const p = PREGUNTAS[estado.preguntaActual];
    document.getElementById('quiz-num').textContent = estado.preguntaActual + 1;
    document.getElementById('quiz-total').textContent = PREGUNTAS.length;
    document.getElementById('quiz-pregunta').textContent = p.texto;

    const cont = document.getElementById('quiz-opciones');
    cont.innerHTML = '';
    p.opciones.forEach((op, idx) => {
      const btn = document.createElement('button');
      btn.className = 'comic-opcion';
      btn.type = 'button';
      btn.textContent = op;
      btn.addEventListener('click', () => onResponder(idx, btn));
      cont.appendChild(btn);
    });

    document.getElementById('quiz-feedback').textContent = '';
    document.getElementById('quiz-feedback').className = 'comic-quiz-feedback';
    estado.bloqueado = false;
    pintarVidas();
  }

  function onResponder(idx, btn) {
    if (estado.bloqueado) return;
    estado.bloqueado = true;
    const p = PREGUNTAS[estado.preguntaActual];
    const fb = document.getElementById('quiz-feedback');

    if (idx === p.correcta) {
      btn.classList.add('acierto');
      fb.textContent = '¡Correcto, Nora! 💖';
      fb.classList.add('bien');
      npc.flash('¡Bien hecho Nora! ✨', { disfraz: 'normal', duracion: 1300 });
      setTimeout(() => {
        estado.preguntaActual++;
        if (estado.preguntaActual >= PREGUNTAS.length) {
          ganarQuiz();
        } else {
          pintarPregunta();
        }
      }, 1100);
    } else {
      btn.classList.add('fallo');
      btn.disabled = true;
      estado.vidas--;
      pintarVidas();
      fb.textContent = '¡Esa no era! Vuelve a intentarlo 💪';
      fb.classList.add('mal');
      npc.flash('Tranqui Nora, prueba otra ✨', { disfraz: 'normal', duracion: 1300 });
      if (estado.vidas <= 0) {
        setTimeout(perderQuiz, 900);
      } else {
        setTimeout(() => {
          fb.textContent = '';
          fb.className = 'comic-quiz-feedback';
          estado.bloqueado = false;
        }, 1100);
      }
    }
  }

  function ganarQuiz() {
    progreso.marcar('comic', true);
    mostrarPantalla('pantalla-bien');
  }

  function perderQuiz() {
    mostrarPantalla('pantalla-mal');
  }

  function reiniciarQuiz() {
    estado.preguntaActual = 0;
    estado.vidas = VIDAS_INICIAL;
    estado.bloqueado = false;
    pintarPregunta();
  }

  // ----- VISOR PDF ------------------------------------------
  // El fallback siempre está debajo: si el PDF carga, lo tapa; si no, se ve la ayuda.
  function cargarPDF() {
    const iframe = document.getElementById('comic-iframe');
    iframe.src = 'comic.pdf#toolbar=1&navpanes=0';
  }

  // ----- INIT -----------------------------------------------
  document.addEventListener('DOMContentLoaded', () => {
    npc.montarNPC({
      contenedor: document.getElementById('comic-npc'),
      disfraz: 'normal',
      dialogos: dialogosIntro
    });

    document.getElementById('btn-leer-comic').addEventListener('click', () => {
      cargarPDF();
      mostrarPantalla('pantalla-pdf');
    });
    document.getElementById('btn-volver-intro').addEventListener('click', () => {
      mostrarPantalla('pantalla-intro');
    });
    document.getElementById('btn-ir-preguntas').addEventListener('click', () => {
      reiniciarQuiz();
      mostrarPantalla('pantalla-quiz');
    });
    document.getElementById('btn-releer').addEventListener('click', () => {
      mostrarPantalla('pantalla-pdf');
    });
    document.getElementById('btn-reintentar').addEventListener('click', () => {
      reiniciarQuiz();
      mostrarPantalla('pantalla-quiz');
    });

    mostrarPantalla('pantalla-intro');
  });
})();
