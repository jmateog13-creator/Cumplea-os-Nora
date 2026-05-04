/* ============================================================
   EL CONCIERTO MÁGICO · Adaptado para Nora
   Mecánica original: identifica notas en el pentagrama
   Cambios: castellano, NPC Estela, 6 niveles, vidas+, integración hub
   ============================================================ */

const { progreso, npc } = window.NoraCumple;

// ----- NOTAS Y POSICIONES ---------------------------------
const NOTES = {
    'DO4':  { nom: 'DO',  freq: 261.63, posicio: -25,  ledger: 'sota' },
    'RE4':  { nom: 'RE',  freq: 293.66, posicio: -12.5 },
    'MI4':  { nom: 'MI',  freq: 329.63, posicio: 0 },
    'FA4':  { nom: 'FA',  freq: 349.23, posicio: 12.5 },
    'SOL4': { nom: 'SOL', freq: 392.00, posicio: 25 },
    'LA4':  { nom: 'LA',  freq: 440.00, posicio: 37.5 },
    'SI4':  { nom: 'SI',  freq: 493.88, posicio: 50 },
    'DO5':  { nom: 'DO',  freq: 523.25, posicio: 62.5 },
    'RE5':  { nom: 'RE',  freq: 587.33, posicio: 75 }
};

// Símbolos rúnicos (estrellas/corazones para tema pop)
const RUNES_SIMBOLS = ['⭐', '✨', '💖', '🌟', '💫', '🎵', '🎶', '🌸', '🦄'];

// ----- CONFIG NIVELES (REDUCIDOS A 5, MÁS FÁCILES) --------
const NIVELLS_CONFIG = [
    { nivell: 1, rang: 'Aprendiz · DO MI SOL',          notes: ['DO4', 'MI4', 'SOL4'],                                  numEncerts: 3, ledger: true },
    { nivell: 2, rang: 'Estrellita · DO MI SOL',        notes: ['DO4', 'MI4', 'SOL4'],                                  numEncerts: 4, ledger: true },
    { nivell: 3, rang: 'Hada · RE FA LA',               notes: ['RE4', 'FA4', 'LA4'],                                   numEncerts: 4, ledger: false },
    { nivell: 4, rang: 'Maguilla · 5 notas',            notes: ['DO4', 'RE4', 'MI4', 'FA4', 'SOL4'],                    numEncerts: 4, ledger: true },
    { nivell: 5, rang: '¡Reto FINAL!',                  notes: ['DO4', 'RE4', 'MI4', 'FA4', 'SOL4', 'LA4', 'SI4'],      numEncerts: 5, ledger: true }
];

const TOTAL_NIVELLS = NIVELLS_CONFIG.length;
const MANA_INICIAL = 5;
const STORAGE_KEY = 'concierto-magico-progreso';

// ----- DIÁLOGOS DE ESTELA ---------------------------------
const dialogosIntro = [
    "¡Hola otra vez, Nora! ✨ Soy Estela, ahora vestida de maga musical.",
    "En este reto vamos a adivinar notas mágicas juntas 🔮",
    "Cuando pulses la bola brillante, vas a oír una nota.",
    "Tienes que pulsar el símbolo correcto en las cinco líneas (eso se llama PENTAGRAMA).",
    "Tienes 5 corazones por nivel. ¡Tú puedes, Nora! Vamos allá ⭐"
];

const fraseAciertoLista = [
    "¡Bien Nora! 💖", "¡Eres genial! ✨", "¡Lo clavaste! ⭐", "¡Crack, Nora! 🌟", "¡Olé tú! 💫", "¡Qué oído! 🎶"
];
const fraseErrorLista = [
    "Oh, casi Nora 💪 ¡Otra vez!", "Tranqui Nora, escucha bien y prueba 💖", "Sin estrés, Nora ✨", "Casi, casi 🎵"
];
const fraseFinNivel = [
    "¡Super Nora! Vamos al siguiente 🚀",
    "¡Eres una maga, Nora! 🪄",
    "¡Brillas como Taylor Swift, Nora! ✨"
];

// ----- NPC FIJO (se inicializa al cargar la página) -------
let npcFijo = null;
const mensajeBaseNPC = "¡Vamos Nora! Yo te ayudo ✨";

// ----- ESTADO ---------------------------------------------
const estat = {
    pantallaActual: 'pantalla-landing',
    nivellActual: null,
    notaObjectiu: null,
    runesActives: [],
    encertsActuals: 0,
    mana: MANA_INICIAL,
    progresDesbloquejat: 1,
    audioContext: null,
    bloquejatInteraccio: false
};

// ----- PERSISTENCIA ---------------------------------------
function carregarProgres() {
    try {
        const dades = localStorage.getItem(STORAGE_KEY);
        if (dades) {
            const parsed = JSON.parse(dades);
            estat.progresDesbloquejat = Math.min(parsed.desbloquejat || 1, TOTAL_NIVELLS);
        }
    } catch (e) {
        estat.progresDesbloquejat = 1;
    }
}

function desarProgres() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ desbloquejat: estat.progresDesbloquejat }));
    } catch (e) {}
}

function reiniciarProgres() {
    estat.progresDesbloquejat = 1;
    desarProgres();
    renderitzarSelectorNivells();
}

// ----- NAVEGACIÓN -----------------------------------------
function mostrarPantalla(idPantalla) {
    document.querySelectorAll('.pantalla').forEach(p => p.classList.remove('activa'));
    const pantalla = document.getElementById(idPantalla);
    if (pantalla) {
        pantalla.classList.add('activa');
        estat.pantallaActual = idPantalla;
    }
}

// ----- AUDIO ----------------------------------------------
function iniciarAudio() {
    if (!estat.audioContext) {
        estat.audioContext = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (estat.audioContext.state === 'suspended') estat.audioContext.resume();
}

function crearReverbCadena(ctx, destinacio) {
    const delay1 = ctx.createDelay();
    const delay2 = ctx.createDelay();
    const guanyDelay = ctx.createGain();
    const filtre = ctx.createBiquadFilter();
    delay1.delayTime.value = 0.13;
    delay2.delayTime.value = 0.27;
    guanyDelay.gain.value = 0.35;
    filtre.type = 'lowpass';
    filtre.frequency.value = 2500;
    delay1.connect(guanyDelay);
    delay2.connect(guanyDelay);
    guanyDelay.connect(filtre);
    filtre.connect(destinacio);
    return [delay1, delay2];
}

function reproduirNota(freq, durada = 1.6) {
    iniciarAudio();
    const ctx = estat.audioContext;
    const ara = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(0, ara);
    masterGain.gain.linearRampToValueAtTime(0.35, ara + 0.08);
    masterGain.gain.exponentialRampToValueAtTime(0.001, ara + durada);
    masterGain.connect(ctx.destination);
    const delays = crearReverbCadena(ctx, masterGain);
    const osc1 = ctx.createOscillator();
    osc1.type = 'sine'; osc1.frequency.value = freq;
    osc1.connect(masterGain);
    delays.forEach(d => osc1.connect(d));
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'triangle'; osc2.frequency.value = freq * 2;
    gain2.gain.value = 0.12;
    osc2.connect(gain2); gain2.connect(masterGain);
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 5; lfoGain.gain.value = 2.5;
    lfo.connect(lfoGain); lfoGain.connect(osc1.frequency);
    osc1.start(ara); osc2.start(ara); lfo.start(ara);
    osc1.stop(ara + durada); osc2.stop(ara + durada); lfo.stop(ara + durada);
}

function reproduirEncert() {
    iniciarAudio();
    const ctx = estat.audioContext;
    const ara = ctx.currentTime;
    const notes = [659.25, 783.99, 987.77, 1318.51];
    notes.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine'; osc.frequency.value = f;
        const t = ara + i * 0.07;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.25, t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(t); osc.stop(t + 0.5);
    });
}

function reproduirError() {
    iniciarAudio();
    const ctx = estat.audioContext;
    const ara = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const filtre = ctx.createBiquadFilter();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, ara);
    osc.frequency.exponentialRampToValueAtTime(80, ara + 0.4);
    filtre.type = 'lowpass';
    filtre.frequency.setValueAtTime(800, ara);
    filtre.frequency.exponentialRampToValueAtTime(150, ara + 0.4);
    g.gain.setValueAtTime(0.3, ara);
    g.gain.exponentialRampToValueAtTime(0.001, ara + 0.4);
    osc.connect(filtre); filtre.connect(g); g.connect(ctx.destination);
    osc.start(ara); osc.stop(ara + 0.4);
}

function reproduirVictoria() {
    iniciarAudio();
    const ctx = estat.audioContext;
    const ara = ctx.currentTime;
    const seq = [523.25, 659.25, 783.99, 1046.50];
    seq.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine'; osc.frequency.value = f;
        const t = ara + i * 0.15;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.3, t + 0.04);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
        osc.connect(g); g.connect(ctx.destination);
        osc.start(t); osc.stop(t + 0.8);
    });
}

// ----- SELECTOR NIVELES -----------------------------------
function renderitzarSelectorNivells() {
    const graella = document.getElementById('graella-nivells');
    graella.innerHTML = '';
    NIVELLS_CONFIG.forEach(config => {
        const cel = document.createElement('div');
        cel.className = 'cel-nivell';
        const desbloquejat = config.nivell <= estat.progresDesbloquejat;
        const completat = config.nivell < estat.progresDesbloquejat;
        if (!desbloquejat) {
            cel.classList.add('bloquejat');
            cel.innerHTML = `<div class="cel-icona">🔒</div><div class="cel-num">${config.nivell}</div>`;
        } else {
            if (completat) cel.classList.add('completat');
            cel.innerHTML = `
                <div class="cel-num">${config.nivell}</div>
                <div class="cel-icona">${completat ? '⭐' : '🔮'}</div>
                <div class="cel-rang">${escurçaRang(config.rang)}</div>
            `;
            cel.addEventListener('click', () => iniciarNivell(config.nivell));
        }
        graella.appendChild(cel);
    });
}

function escurçaRang(rang) {
    if (rang.startsWith('Aprendiz'))    return 'DO MI SOL';
    if (rang.startsWith('Estrellita'))  return 'DO MI SOL';
    if (rang.startsWith('Hada'))        return 'RE FA LA';
    if (rang.startsWith('Maguilla'))    return '5 notas';
    if (rang.startsWith('Maga Pop'))    return 'Escala';
    if (rang.startsWith('¡Reto'))       return '¡FINAL!';
    return rang;
}

// ----- LÓGICA DEL JUEGO -----------------------------------
function iniciarNivell(numNivell) {
    const config = NIVELLS_CONFIG.find(n => n.nivell === numNivell);
    if (!config) return;
    estat.nivellActual = config;
    estat.encertsActuals = 0;
    estat.mana = MANA_INICIAL;
    estat.bloquejatInteraccio = false;
    document.getElementById('hud-num-nivell').textContent = config.nivell;
    document.getElementById('hud-rang').textContent = config.rang;
    document.getElementById('encerts-objectiu').textContent = config.numEncerts;
    document.getElementById('encerts-actuals').textContent = '0';
    document.getElementById('progres-fill').style.width = '0%';
    actualitzarMana();
    renderitzarRunes();
    triarNotaObjectiu();
    document.getElementById('revelacio-nota').classList.remove('visible');
    document.getElementById('revelacio-nota').textContent = '';
    document.getElementById('modal-victoria').classList.remove('activa');
    document.getElementById('modal-derrota').classList.remove('activa');
    document.getElementById('modal-final').classList.remove('activa');
    mostrarPantalla('pantalla-joc');
    iniciarAudio();
    if (npcFijo) npcFijo.decir(`¡Nivel ${numNivell}, Nora! ¡Vamos! ✨`);
}

function actualitzarMana() {
    const contenidor = document.getElementById('mana-orbs');
    contenidor.innerHTML = '';
    for (let i = 0; i < MANA_INICIAL; i++) {
        const orb = document.createElement('div');
        orb.className = 'mana-orb' + (i >= estat.mana ? ' gastada' : '');
        contenidor.appendChild(orb);
    }
}

function renderitzarRunes() {
    const contenidor = document.getElementById('runes-contenidor');
    const linies = document.getElementById('linies-extra');
    contenidor.innerHTML = '';
    linies.innerHTML = '';
    const config = estat.nivellActual;
    const nNotes = config.notes.length;
    const margeEsquerre = 8;
    const margeDret = 92;
    const pas = (margeDret - margeEsquerre) / Math.max(nNotes - 1, 1);
    estat.runesActives = config.notes.map((notaId, i) => {
        const nota = NOTES[notaId];
        const x = nNotes === 1 ? 50 : margeEsquerre + i * pas;
        const simbol = RUNES_SIMBOLS[i % RUNES_SIMBOLS.length];
        const runa = document.createElement('div');
        runa.className = 'runa';
        runa.style.left = x + '%';
        runa.style.bottom = nota.posicio + '%';
        runa.textContent = simbol;
        runa.dataset.notaId = notaId;
        runa.addEventListener('click', () => onClicRuna(notaId, runa));
        contenidor.appendChild(runa);
        if (config.ledger && nota.ledger) {
            const linia = document.createElement('div');
            linia.className = 'linia-extra';
            linia.style.left = x + '%';
            linia.style.bottom = nota.posicio + '%';
            linies.appendChild(linia);
        }
        return { notaId, element: runa, simbol };
    });
}

function triarNotaObjectiu() {
    const config = estat.nivellActual;
    let candidates = config.notes;
    if (estat.notaObjectiu && candidates.length > 1) {
        candidates = candidates.filter(n => n !== estat.notaObjectiu);
    }
    estat.notaObjectiu = candidates[Math.floor(Math.random() * candidates.length)];
}

function onClicEscoltar() {
    if (!estat.notaObjectiu || estat.bloquejatInteraccio) return;
    const esfera = document.getElementById('btn-escoltar');
    esfera.classList.add('reproduint');
    setTimeout(() => esfera.classList.remove('reproduint'), 1500);
    reproduirNota(NOTES[estat.notaObjectiu].freq);
}

function aleatori(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function onClicRuna(notaId, elementRuna) {
    if (estat.bloquejatInteraccio) return;
    estat.bloquejatInteraccio = true;
    if (notaId === estat.notaObjectiu) {
        elementRuna.classList.add('encert');
        reproduirEncert();
        revelarNota(NOTES[notaId].nom);
        estat.encertsActuals++;
        actualitzarProgres();
        if (npcFijo) npcFijo.decir(aleatori(fraseAciertoLista));
        setTimeout(() => {
            elementRuna.classList.remove('encert');
            document.getElementById('revelacio-nota').classList.remove('visible');
            if (estat.encertsActuals >= estat.nivellActual.numEncerts) {
                guanyarNivell();
            } else {
                triarNotaObjectiu();
                estat.bloquejatInteraccio = false;
                setTimeout(() => onClicEscoltar(), 400);
            }
        }, 1100);
    } else {
        elementRuna.classList.add('error');
        reproduirError();
        estat.mana--;
        actualitzarMana();
        if (npcFijo) npcFijo.decir(aleatori(fraseErrorLista));
        setTimeout(() => {
            elementRuna.classList.remove('error');
            if (estat.mana <= 0) perdreNivell();
            else estat.bloquejatInteraccio = false;
        }, 600);
    }
}

function revelarNota(nom) {
    const el = document.getElementById('revelacio-nota');
    el.textContent = '✦  ' + nom + '  ✦';
    el.classList.add('visible');
}

function actualitzarProgres() {
    const config = estat.nivellActual;
    document.getElementById('encerts-actuals').textContent = estat.encertsActuals;
    const pct = (estat.encertsActuals / config.numEncerts) * 100;
    document.getElementById('progres-fill').style.width = pct + '%';
}

function guanyarNivell() {
    reproduirVictoria();
    const nivell = estat.nivellActual.nivell;
    if (nivell + 1 > estat.progresDesbloquejat) {
        estat.progresDesbloquejat = Math.min(nivell + 1, TOTAL_NIVELLS);
        desarProgres();
    }

    // ¿Ha terminado el último nivel?
    if (nivell === TOTAL_NIVELLS) {
        progreso.marcar('juego1', true);
        setTimeout(() => {
            document.getElementById('modal-final').classList.add('activa');
        }, 600);
        return;
    }

    document.getElementById('modal-victoria-nivell').textContent = nivell;
    document.getElementById('modal-victoria-rang').textContent = '~ ' + estat.nivellActual.rang + ' ~';
    if (npcFijo) npcFijo.decir(aleatori(fraseFinNivel));
    setTimeout(() => {
        document.getElementById('modal-victoria').classList.add('activa');
    }, 600);
}

function perdreNivell() {
    setTimeout(() => {
        document.getElementById('modal-derrota').classList.add('activa');
    }, 400);
}

// ----- EVENTOS --------------------------------------------
function vincularEsdeveniments() {
    document.getElementById('btn-comencar').addEventListener('click', () => {
        iniciarAudio();
        renderitzarSelectorNivells();
        mostrarPantalla('pantalla-selector');
    });
    document.getElementById('btn-tutorial').addEventListener('click', () => {
        mostrarPantalla('pantalla-tutorial');
    });
    document.getElementById('btn-tutorial-fet').addEventListener('click', () => {
        iniciarAudio();
        renderitzarSelectorNivells();
        mostrarPantalla('pantalla-selector');
    });
    document.getElementById('btn-tornar-landing').addEventListener('click', () => {
        mostrarPantalla('pantalla-landing');
    });
    document.getElementById('btn-reset-progress').addEventListener('click', () => {
        if (confirm('¿Quieres reiniciar el progreso de este juego?')) reiniciarProgres();
    });
    document.getElementById('btn-tornar-mapa').addEventListener('click', () => {
        renderitzarSelectorNivells();
        mostrarPantalla('pantalla-selector');
    });
    document.getElementById('btn-escoltar').addEventListener('click', onClicEscoltar);
    document.getElementById('btn-modal-mapa').addEventListener('click', () => {
        document.getElementById('modal-victoria').classList.remove('activa');
        renderitzarSelectorNivells();
        mostrarPantalla('pantalla-selector');
    });
    document.getElementById('btn-modal-seguent').addEventListener('click', () => {
        document.getElementById('modal-victoria').classList.remove('activa');
        const seguent = estat.nivellActual.nivell + 1;
        if (seguent <= TOTAL_NIVELLS) iniciarNivell(seguent);
    });
    document.getElementById('btn-modal-mapa-derrota').addEventListener('click', () => {
        document.getElementById('modal-derrota').classList.remove('activa');
        renderitzarSelectorNivells();
        mostrarPantalla('pantalla-selector');
    });
    document.getElementById('btn-modal-reintentar').addEventListener('click', () => {
        document.getElementById('modal-derrota').classList.remove('activa');
        iniciarNivell(estat.nivellActual.nivell);
    });
}

// ----- INICIALIZACIÓN -------------------------------------
document.addEventListener('DOMContentLoaded', () => {
    carregarProgres();
    vincularEsdeveniments();
    renderitzarSelectorNivells();

    npc.montarNPC({
        contenedor: document.getElementById('zona-npc-intro'),
        disfraz: 'maga',
        dialogos: dialogosIntro
    });

    // NPC fijo de la pantalla de juego
    npcFijo = npc.npcFijo({
        contenedor: document.getElementById('npc-juego-cont'),
        disfraz: 'maga',
        mensajeInicial: mensajeBaseNPC
    });

    mostrarPantalla('pantalla-landing');
});
