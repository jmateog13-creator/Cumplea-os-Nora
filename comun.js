/* ============================================================
   CUMPLEAÑOS DE NORA · Sistema compartido
   - Progreso global (localStorage) para juegos + cómic
   - NPC "Estela" reutilizable (con disfraces por contexto)
   ============================================================ */

(function (global) {
  'use strict';

  // ----------------------------------------------------------
  // PROGRESO COMPARTIDO
  // ----------------------------------------------------------
  const KEY = 'nora-cumple-progreso';

  const POR_DEFECTO = {
    juego1: false,   // Alquimista (maga)
    juego2: false,   // Maki-Notes (chef)
    juego3: false,   // Rosa dels Sons (pirata)
    comic: false,    // Cómic + cuestionario
    regaloVisto: false
  };

  function cargar() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return { ...POR_DEFECTO };
      return { ...POR_DEFECTO, ...JSON.parse(raw) };
    } catch (e) {
      return { ...POR_DEFECTO };
    }
  }

  function guardar(estado) {
    try { localStorage.setItem(KEY, JSON.stringify(estado)); }
    catch (e) { /* sin persistencia */ }
  }

  function marcar(clave, valor = true) {
    const p = cargar();
    p[clave] = valor;
    guardar(p);
    return p;
  }

  function reset() {
    guardar({ ...POR_DEFECTO });
  }

  function todoCompleto() {
    const p = cargar();
    return p.juego1 && p.juego2 && p.juego3 && p.comic;
  }

  // ----------------------------------------------------------
  // PERSONAJE "ESTELA" (imagen PNG)
  // ----------------------------------------------------------
  // disfraces: 'normal' (defecto), 'maga', 'chef', 'pirata', 'feliz'

  // Detectamos el directorio donde está cargado comun.js para construir
  // rutas relativas a las imágenes desde cualquier subpágina.
  const SCRIPT_DIR = (function () {
    try {
      const src = document.currentScript && document.currentScript.src;
      if (!src) return '';
      return src.substring(0, src.lastIndexOf('/') + 1);
    } catch (e) { return ''; }
  })();

  const ARCHIVOS = {
    normal: 'img/estelanormal.png',
    maga:   'img/estelamaga.png',
    chef:   'img/estelacocinera.png',
    pirata: 'img/estelapirata.png',
    feliz:  'img/estelacontenta.png'
  };

  function svgEstela(disfraz = 'normal') {
    const archivo = ARCHIVOS[disfraz] || ARCHIVOS.normal;
    return `<img class="estela-img" src="${SCRIPT_DIR}${archivo}" alt="Estela ${disfraz}" draggable="false" onerror="this.onerror=null;this.src='${SCRIPT_DIR}${ARCHIVOS.normal}'">`;
  }

  // ----------------------------------------------------------
  // BOCADILLO DE NPC (montar en cualquier contenedor)
  // ----------------------------------------------------------
  /**
   * Inyecta a Estela + bocadillo dentro del contenedor.
   * Permite avanzar diálogos uno a uno.
   *
   * options:
   *   contenedor: HTMLElement — donde insertar el bloque NPC
   *   disfraz: string — 'normal' | 'maga' | 'chef' | 'feliz'
   *   dialogos: string[] — frases en orden
   *   onFin: () => void — callback al terminar (opcional)
   *   autoInicio: bool — empezar al cargar (defecto true)
   */
  function montarNPC(options) {
    const { contenedor, disfraz = 'normal', dialogos = [], onFin } = options;
    if (!contenedor || !dialogos.length) return;

    contenedor.innerHTML = `
      <div class="npc-estela">
        <div class="npc-avatar">
          ${svgEstela(disfraz)}
        </div>
        <div class="npc-bocadillo">
          <div class="npc-nombre">Estela ✦</div>
          <div class="npc-texto" data-npc-texto></div>
          <div class="npc-controles">
            <button type="button" class="npc-btn" data-npc-siguiente>Siguiente ▶</button>
          </div>
        </div>
      </div>
    `;

    let i = 0;
    const elTexto = contenedor.querySelector('[data-npc-texto]');
    const btn = contenedor.querySelector('[data-npc-siguiente]');

    function mostrar(idx) {
      elTexto.classList.remove('npc-anim');
      void elTexto.offsetWidth; // reinicia animación
      elTexto.textContent = dialogos[idx];
      elTexto.classList.add('npc-anim');
      btn.textContent = (idx >= dialogos.length - 1) ? '¡Vamos! ✨' : 'Siguiente ▶';
    }

    btn.addEventListener('click', () => {
      i++;
      if (i >= dialogos.length) {
        if (typeof onFin === 'function') onFin();
        return;
      }
      mostrar(i);
    });

    mostrar(0);
  }

  /**
   * NPC FIJO estilo RPG: avatar + bocadillo permanente en una esquina.
   * Devuelve un objeto con .decir(texto, duracion) para actualizar el texto.
   */
  function npcFijo(opciones) {
    const { contenedor, disfraz = 'normal', mensajeInicial = '' } = opciones;
    if (!contenedor) return { decir: () => {} };
    contenedor.innerHTML = `
      <div class="npc-fijo">
        <div class="npc-fijo-avatar">${svgEstela(disfraz)}</div>
        <div class="npc-fijo-bocadillo">
          <div class="npc-fijo-nombre">Estela ✦</div>
          <div class="npc-fijo-texto" data-npc-fijo-texto>${mensajeInicial}</div>
        </div>
      </div>
    `;
    const elTexto = contenedor.querySelector('[data-npc-fijo-texto]');
    const elBoc   = contenedor.querySelector('.npc-fijo-bocadillo');
    let timer = null;
    function decir(texto, duracion) {
      if (!elTexto) return;
      elTexto.textContent = texto;
      elBoc.classList.remove('npc-fijo-anim');
      void elBoc.offsetWidth;
      elBoc.classList.add('npc-fijo-anim');
      if (duracion) {
        clearTimeout(timer);
        timer = setTimeout(() => {
          elTexto.textContent = mensajeInicial;
        }, duracion);
      }
    }
    return { decir, contenedor };
  }

  /** Mini bocadillo flotante (para mensajes durante el juego) */
  function flash(texto, opciones = {}) {
    const { duracion = 2400, disfraz = 'normal' } = opciones;
    let cont = document.getElementById('estela-flash');
    if (!cont) {
      cont = document.createElement('div');
      cont.id = 'estela-flash';
      cont.className = 'estela-flash-cont';
      document.body.appendChild(cont);
    }
    cont.innerHTML = `
      <div class="estela-flash-card">
        <div class="estela-flash-avatar">${svgEstela(disfraz)}</div>
        <div class="estela-flash-texto">${texto}</div>
      </div>
    `;
    cont.classList.add('visible');
    clearTimeout(cont._t);
    cont._t = setTimeout(() => cont.classList.remove('visible'), duracion);
  }

  // ----------------------------------------------------------
  // EXPORT
  // ----------------------------------------------------------
  global.NoraCumple = {
    progreso: { cargar, guardar, marcar, reset, todoCompleto },
    npc: { svgEstela, montarNPC, flash, npcFijo }
  };
})(window);
