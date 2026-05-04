/* ================================================================
   LA ROSA DE LOS SONIDOS · adaptado para Nora
   Mecánica: pitch matching (sube/baja/igual)
   Cambios: castellano, 2 niveles, NPC Estela pirata, integración hub
   ================================================================ */

const { progreso: progresoHub, npc: npcEstela } = window.NoraCumple;

// ---------- Niveles (solo 2, fáciles) ----------
const NIVELLS = [
    {
        id: 1,
        nom: 'Mar en Calma',
        tresor: 'El Doblón Perdido',
        emoji: '🪙',
        descripcio: 'Notas muy diferentes. Fácil de distinguir.',
        sonsMax: 6,
        vides: 5,
        centsMin: 800,
        centsMax: 1400,
        permetUnison: false,
        microtons: false,
    },
    {
        id: 2,
        nom: 'Aguas Bravas',
        tresor: 'El Medallón del Capitán',
        emoji: '🎖️',
        descripcio: 'Notas más cercanas. ¡A afinar el oído!',
        sonsMax: 8,
        vides: 5,
        centsMin: 300,
        centsMax: 700,
        permetUnison: false,
        microtons: false,
    },
];

// ---------- Frases de Estela pirata ----------
const DIALEGS = {
    inici: [
        "¡Nora, escucha el viento! 🌬️",
        "Atención al mar, Nora. ¿Sube o baja la nota?",
        "Pon la oreja al viento, capitana 🦜",
        "¡Allá va otro sonido, Nora!",
        "Concéntrate, Nora. Vamos a por ese tesoro.",
    ],
    encert: [
        "¡Bien Nora! Buen oído de pirata 🏴‍☠️",
        "¡Olé tú, capitana Nora! ⚓",
        "¡Lo clavaste, Nora! 💎",
        "¡A toda vela, Nora!",
        "¡Eres una crack, Nora! 🌟",
        "¡Perfecto, Nora! Sigue así 💖",
    ],
    errorPerColp: {
        1: ["Una grieta en el casco, Nora. ¡Tranqui, tú puedes!",
            "Tranquila Nora, vuelve a escuchar 💪"],
        2: ["¡La bandera se ha rasgado, Nora!",
            "Otro golpecito, Nora. ¡A por el siguiente!"],
        3: ["¡Una vela rota, Nora! Concéntrate."],
        4: ["¡Aaah, entra agua, Nora! Cuidado.",
            "¡Ojo Nora, queda poco casco!"],
        5: ["¡Último aliento, Nora! ¡A por todas!"],
    },
    enfonsament: [
        "¡El barco se hunde, Nora! Pero no pasa nada, ¡vuelve a probar! 💖",
    ],
    derrota: [
        "Tranqui Nora, los piratas también caemos al mar 🌊 ¡A intentarlo de nuevo!",
    ],
    nivellSuperat: [
        "¡Tierra a la vista, Nora! 🏝️",
        "¡Victoria, capitana Nora!",
        "¡Has conseguido el tesoro, Nora! 🏆",
    ],
    jocCompletat: [
        "¡Lo conseguiste, Nora! 🌟 Eres la mejor capitana 🏴‍☠️",
    ],
};

// ---------- Tutorial: pasos guiados ----------
const PASSOS_TUTORIAL = [
    {
        titol: '¡Hola Nora!',
        text: "¡Yo arr! Soy Estela pirata 🏴‍☠️. En este juego vas a oír DOS sonidos seguidos. " +
              "Tienes que decirme si el segundo SUBE, BAJA o es IGUAL que el primero.",
        demo: null,
    },
    {
        titol: 'El botón del viento',
        text: "Pulsa el botón \"🎵 Escuchar viento\" para oír los dos sonidos. ¡Pruébalo, Nora!",
        demo: null,
        requereixEscoltar: true,
    },
    {
        titol: 'Cuando el viento SUBE',
        text: "Si el segundo sonido es MÁS AGUDO, el viento SUBE. Pulsa \"Escuchar viento\" y luego ↑ SUBE.",
        p1: 300, p2: 500,
        respostaCorrecta: 'puja',
        pista: 'botoPuja',
    },
    {
        titol: 'Cuando el viento BAJA',
        text: "Al revés: si el segundo es MÁS GRAVE, el viento BAJA. Escucha y pulsa ↓ BAJA.",
        p1: 500, p2: 300,
        respostaCorrecta: 'baixa',
        pista: 'botoBaixa',
    },
    {
        titol: '¡A navegar!',
        text: "Si fallas, una parte del barco se rompe ⚓. Tienes 5 vidas por nivel. ¡A por los tesoros, Nora! 💖",
        demo: null,
        final: true,
    },
];

// ---------- Estado ----------
const estat = {
    pantallaActual: 'menu',
    nivellActual: 1,
    sonsCompletats: 0,
    vides: 5,
    maxNivellAssolit: 1,
    p1Freq: 0,
    p2Freq: 0,
    respostaCorrecta: null,
    reproduintSo: false,
    esperantResposta: false,
    audioContext: null,
    pasTutorial: 0,
    tutorialEsperaResposta: false,
    tutorialHaEscoltat: false,
};

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);

const el = {
    pantallaMenu: $('pantallaMenu'),
    pantallaSelector: $('pantallaSelector'),
    pantallaTutorial: $('pantallaTutorial'),
    pantallaJoc: $('pantallaJoc'),

    botoJugar: $('botoJugar'),
    botoComEsJuga: $('botoComEsJuga'),

    graellaNivells: $('graellaNivells'),
    botoTornarMenu1: $('botoTornarMenu1'),

    botoTornarMenu2: $('botoTornarMenu2'),
    textTutorial: $('textTutorial'),
    progresTutorial: $('progresTutorial'),
    botoEscoltarTutorial: $('botoEscoltarTutorial'),
    tutBombetaP1: $('tutBombetaP1'),
    tutBombetaP2: $('tutBombetaP2'),
    tutBotoPuja: $('tutBotoPuja'),
    tutBotoIgual: $('tutBotoIgual'),
    tutBotoBaixa: $('tutBotoBaixa'),
    botoTutAnterior: $('botoTutAnterior'),
    botoTutSeguent: $('botoTutSeguent'),
    tutorialRetrat: $('tutorialRetrat'),

    botoSortirJoc: $('botoSortirJoc'),
    valorNivell: $('valorNivell'),
    nomNivell: $('nomNivell'),
    nomTresor: $('nomTresor'),
    valorSons: $('valorSons'),
    valorMaxSons: $('valorMaxSons'),
    valorVides: $('valorVides'),
    textDialeg: $('textDialeg'),
    retratJoc: $('retratJoc'),
    botoEscoltar: $('botoEscoltar'),
    botoPuja: $('botoPuja'),
    botoIgual: $('botoIgual'),
    botoBaixa: $('botoBaixa'),
    bombetaP1: $('bombetaP1'),
    bombetaP2: $('bombetaP2'),

    vaixell: document.querySelector('.vaixell'),
    aiguaPujant: $('aiguaPujant'),
    flashDany: $('flashDany'),
    indicadorDany: $('indicadorDany'),

    modal: $('modal'),
    titolModal: $('titolModal'),
    textModal: $('textModal'),
    botoModal: $('botoModal'),
    botoModalMenu: $('botoModalMenu'),
    modalFinal: $('modalFinal'),
};

// ---------- Persistencia local del juego (nivel desbloqueado) ----------
const CLAU_STORAGE = 'rosa-dels-sons-max-nivell';

function carregaMaxNivell() {
    try {
        const guardat = localStorage.getItem(CLAU_STORAGE);
        const valor = guardat ? parseInt(guardat, 10) : 1;
        return (Number.isFinite(valor) && valor >= 1 && valor <= NIVELLS.length) ? valor : 1;
    } catch (e) { return 1; }
}

function guardaMaxNivell(nivell) {
    try { localStorage.setItem(CLAU_STORAGE, String(nivell)); } catch (e) {}
}

// ---------- Utilidades ----------
const triaAleatori = (a) => a[Math.floor(Math.random() * a.length)];
const aleatoriEntre = (min, max) => Math.random() * (max - min) + min;
const centsARatio = (cents) => Math.pow(2, cents / 1200);

// ---------- Daño visual del barco ----------
function actualitzaDanyVaixell() {
    if (!el.vaixell) return;
    el.vaixell.classList.remove('dany-1', 'dany-2', 'dany-3', 'dany-4', 'enfonsant-se');
    const nivell = NIVELLS[estat.nivellActual - 1];
    const colpsRebuts = nivell.vides - estat.vides;
    const etapes = Math.min(4, Math.max(0, colpsRebuts));
    for (let i = 1; i <= etapes; i++) el.vaixell.classList.add('dany-' + i);
}

function reseteaVaixell() {
    if (!el.vaixell) return;
    el.vaixell.classList.remove('dany-1', 'dany-2', 'dany-3', 'dany-4', 'enfonsant-se');
    if (el.aiguaPujant) {
        el.aiguaPujant.style.transition = 'none';
        el.aiguaPujant.classList.remove('activa');
        void el.aiguaPujant.offsetWidth;
        el.aiguaPujant.style.transition = '';
    }
}

function flashDany() {
    if (!el.flashDany) return;
    el.flashDany.classList.remove('actiu');
    void el.flashDany.offsetWidth;
    el.flashDany.classList.add('actiu');
    setTimeout(() => el.flashDany.classList.remove('actiu'), 600);
}

function mostraIndicadorDany(text) {
    if (!el.indicadorDany) return;
    el.indicadorDany.textContent = text;
    el.indicadorDany.classList.remove('actiu');
    void el.indicadorDany.offsetWidth;
    el.indicadorDany.classList.add('actiu');
    setTimeout(() => el.indicadorDany.classList.remove('actiu'), 1200);
}

function textIndicadorPerColp(colpsRebuts, videsRestants) {
    if (videsRestants <= 0) return '💀 ¡Nos hundimos!';
    switch (colpsRebuts) {
        case 1: return '¡Grieta en el casco!';
        case 2: return '¡Bandera rasgada!';
        case 3: return '¡Vela rota!';
        case 4: return '¡Casco abierto, agua!';
        default: return '⚠️ ¡Último aliento!';
    }
}

function missatgeErrorGraduat() {
    if (estat.vides <= 0) return triaAleatori(DIALEGS.enfonsament);
    const nivell = NIVELLS[estat.nivellActual - 1];
    const colps = nivell.vides - estat.vides;
    const clau = Math.max(1, Math.min(5, colps));
    const bloc = DIALEGS.errorPerColp[clau] || DIALEGS.errorPerColp[1];
    return triaAleatori(bloc);
}

// ---------- Pantallas ----------
function canviaPantalla(nom) {
    const mapa = {
        menu: el.pantallaMenu,
        selector: el.pantallaSelector,
        tutorial: el.pantallaTutorial,
        joc: el.pantallaJoc,
    };
    Object.values(mapa).forEach(p => p.classList.remove('activa'));
    if (mapa[nom]) mapa[nom].classList.add('activa');
    estat.pantallaActual = nom;
}

// ---------- Audio ----------
function obteAudioContext() {
    if (!estat.audioContext) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        estat.audioContext = new Ctx();
    }
    if (estat.audioContext.state === 'suspended') estat.audioContext.resume();
    return estat.audioContext;
}

function reprodueixTo(frequencia, duracio, inici) {
    const ctx = obteAudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(frequencia, inici);
    gain.gain.setValueAtTime(0, inici);
    gain.gain.linearRampToValueAtTime(0.3, inici + 0.03);
    gain.gain.setValueAtTime(0.3, inici + duracio - 0.08);
    gain.gain.linearRampToValueAtTime(0, inici + duracio);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(inici);
    osc.stop(inici + duracio + 0.05);
}

async function reprodueixParell(freq1, freq2, botoEscoltar, bombeta1Id, bombeta2Id) {
    if (estat.reproduintSo) return;
    estat.reproduintSo = true;
    if (botoEscoltar) botoEscoltar.disabled = true;
    const ctx = obteAudioContext();
    const ara = ctx.currentTime;
    const DURACIO = 0.6;
    const SILENCI = 0.3;
    reprodueixTo(freq1, DURACIO, ara + 0.05);
    reprodueixTo(freq2, DURACIO, ara + 0.05 + DURACIO + SILENCI);
    const b1 = $(bombeta1Id), b2 = $(bombeta2Id);
    setTimeout(() => b1 && b1.classList.add('actiu'), 50);
    setTimeout(() => b1 && b1.classList.remove('actiu'), 50 + DURACIO * 1000);
    setTimeout(() => b2 && b2.classList.add('actiu'), 50 + (DURACIO + SILENCI) * 1000);
    setTimeout(() => b2 && b2.classList.remove('actiu'), 50 + (DURACIO * 2 + SILENCI) * 1000);
    const duracioTotalMs = (DURACIO * 2 + SILENCI + 0.15) * 1000;
    await new Promise((r) => setTimeout(r, duracioTotalMs));
    estat.reproduintSo = false;
    if (botoEscoltar) botoEscoltar.disabled = false;
}

// ---------- Juego principal ----------
function generaRonda() {
    const nivell = NIVELLS[estat.nivellActual - 1];
    const p1 = aleatoriEntre(200, 500);
    let cents, direccio;
    if (nivell.permetUnison && Math.random() < 0.2) {
        cents = 0; direccio = 0;
    } else {
        cents = aleatoriEntre(nivell.centsMin, nivell.centsMax);
        direccio = Math.random() < 0.5 ? 1 : -1;
    }
    let p2;
    if (direccio === 0) p2 = p1;
    else p2 = p1 * centsARatio(cents * direccio);
    if (p2 < 100) { p2 = p1 * centsARatio(cents); direccio = 1; }
    else if (p2 > 1200) { p2 = p1 * centsARatio(-cents); direccio = -1; }

    estat.p1Freq = p1;
    estat.p2Freq = p2;
    estat.respostaCorrecta = direccio === 0 ? 'igual' : (direccio === 1 ? 'puja' : 'baixa');
    estat.esperantResposta = true;

    mostraDialeg(triaAleatori(DIALEGS.inici));
    activaBotonsResposta();
}

function mostraDialeg(text) { el.textDialeg.textContent = text; }

function activaBotonsResposta() {
    el.botoPuja.disabled = false;
    el.botoIgual.disabled = false;
    el.botoBaixa.disabled = false;
}

function desactivaBotonsResposta() {
    el.botoPuja.disabled = true;
    el.botoIgual.disabled = true;
    el.botoBaixa.disabled = true;
}

function pintaVides() {
    const nivell = NIVELLS[estat.nivellActual - 1];
    el.valorVides.innerHTML = '';
    for (let i = 0; i < nivell.vides; i++) {
        const intacte = i < estat.vides;
        const tasco = document.createElement('span');
        tasco.className = 'tasco' + (intacte ? '' : ' trencat');
        el.valorVides.appendChild(tasco);
    }
}

function actualitzaHUD() {
    const nivell = NIVELLS[estat.nivellActual - 1];
    el.valorNivell.textContent = estat.nivellActual;
    el.nomNivell.textContent = nivell.nom;
    el.nomTresor.textContent = `${nivell.emoji} ${nivell.tresor}`;
    el.valorSons.textContent = estat.sonsCompletats;
    el.valorMaxSons.textContent = nivell.sonsMax;
    pintaVides();
}

function iniciaNivell(numNivell) {
    const nivell = NIVELLS[numNivell - 1];
    estat.nivellActual = numNivell;
    estat.sonsCompletats = 0;
    estat.vides = nivell.vides;
    reseteaVaixell();
    actualitzaHUD();
    actualitzaDanyVaixell();
    canviaPantalla('joc');
    mostraDialeg(`${nivell.emoji} ¡A buscar "${nivell.tresor}", Nora! Pulsa "Escuchar viento".`);
    desactivaBotonsResposta();
    setTimeout(() => generaRonda(), 1500);
}

function gestionaResposta(resposta) {
    if (!estat.esperantResposta || estat.reproduintSo) return;
    estat.esperantResposta = false;
    desactivaBotonsResposta();

    const botoPremut = { puja: el.botoPuja, igual: el.botoIgual, baixa: el.botoBaixa }[resposta];
    const encertat = resposta === estat.respostaCorrecta;

    if (encertat) {
        botoPremut.classList.add('resposta-correcta');
        estat.sonsCompletats++;
        mostraDialeg(triaAleatori(DIALEGS.encert));
    } else {
        botoPremut.classList.add('resposta-incorrecta');
        estat.vides--;
        const nivell = NIVELLS[estat.nivellActual - 1];
        const colps = nivell.vides - estat.vides;
        mostraDialeg(missatgeErrorGraduat());
        flashDany();
        mostraIndicadorDany(textIndicadorPerColp(colps, estat.vides));
    }

    actualitzaHUD();
    actualitzaDanyVaixell();

    setTimeout(() => {
        botoPremut.classList.remove('resposta-correcta', 'resposta-incorrecta');
        const nivell = NIVELLS[estat.nivellActual - 1];
        if (estat.vides <= 0) mostraModalDerrota();
        else if (estat.sonsCompletats >= nivell.sonsMax) mostraModalVictoria();
        else generaRonda();
    }, 900);
}

function mostraModalDerrota() {
    mostraDialeg(DIALEGS.derrota[0]);
    if (el.vaixell) {
        el.vaixell.classList.remove('dany-1', 'dany-2', 'dany-3');
        el.vaixell.classList.add('enfonsant-se');
    }
    if (el.aiguaPujant) el.aiguaPujant.classList.add('activa');
    setTimeout(() => {
        el.titolModal.textContent = '⚓ ¡El barco se hunde! ⚓';
        el.textModal.textContent = '¡Tranqui, Nora! Vamos a probar otra vez.';
        el.botoModal.textContent = 'Volver a probar';
        el.botoModalMenu.style.display = '';
        el.modal.classList.add('visible');
        el.botoModal.onclick = () => {
            el.modal.classList.remove('visible');
            iniciaNivell(estat.nivellActual);
        };
        el.botoModalMenu.onclick = () => {
            el.modal.classList.remove('visible');
            tornaAlMenu();
        };
    }, 1600);
}

function mostraModalVictoria() {
    const seguentNivell = estat.nivellActual + 1;
    const nivellActualObj = NIVELLS[estat.nivellActual - 1];

    if (seguentNivell > NIVELLS.length) {
        // Juego completo: marca el reto como conseguido en el progreso global
        progresoHub.marcar('juego3', true);
        mostraDialeg(DIALEGS.jocCompletat[0]);
        // Mostramos el modal final que enlaza al hub
        if (el.modalFinal) {
            el.modalFinal.classList.add('visible');
        } else {
            el.titolModal.textContent = '🌟 ¡Reto completado, Nora! 🌟';
            el.textModal.textContent = DIALEGS.jocCompletat[0];
            el.botoModal.textContent = 'Volver al hub';
            el.botoModalMenu.style.display = 'none';
            el.botoModal.onclick = () => { window.location.href = '../index.html'; };
            el.modal.classList.add('visible');
        }
    } else {
        const seguent = NIVELLS[seguentNivell - 1];
        mostraDialeg(triaAleatori(DIALEGS.nivellSuperat));
        el.titolModal.textContent = `🗺️ ¡${nivellActualObj.tresor}!`;
        el.textModal.textContent = `Has terminado "${nivellActualObj.nom}", Nora. Vamos a por "${seguent.tresor}" en "${seguent.nom}".`;
        el.botoModal.textContent = `¡Adelante a ${seguent.nom}!`;
        el.botoModalMenu.style.display = '';
        if (seguentNivell > estat.maxNivellAssolit) {
            estat.maxNivellAssolit = seguentNivell;
            guardaMaxNivell(estat.maxNivellAssolit);
        }
        el.botoModal.onclick = () => {
            el.modal.classList.remove('visible');
            iniciaNivell(seguentNivell);
        };
        el.botoModalMenu.onclick = () => {
            el.modal.classList.remove('visible');
            tornaAlMenu();
        };
        el.modal.classList.add('visible');
    }
}

function tornaAlMenu() {
    reseteaVaixell();
    canviaPantalla('menu');
}

// ---------- Selector de niveles ----------
function construeixSelector() {
    el.graellaNivells.innerHTML = '';
    NIVELLS.forEach((nivell, idx) => {
        const num = idx + 1;
        const desbloquejat = num <= estat.maxNivellAssolit;
        const recent = (num === estat.maxNivellAssolit) && !(estat.maxNivellAssolit >= NIVELLS.length && num === NIVELLS.length);

        const carta = document.createElement('div');
        carta.className = 'carta-nivell' + (desbloquejat ? '' : ' bloquejada') + (recent ? ' recent' : '');
        carta.innerHTML = `
            <div class="numero-nivell">${num}</div>
            <div class="estat-nivell">${desbloquejat ? '⚓' : '🔒'}</div>
            <div class="emoji-tresor">${nivell.emoji}</div>
            <div class="nom-tresor">${nivell.tresor}</div>
            <div class="nom-travesia">${nivell.nom}</div>
            <div class="info-nivell">
                <span>❤️ ${nivell.vides}</span>
                <span>🎵 ${nivell.sonsMax}</span>
            </div>
            <div class="descripcio-prova">${nivell.descripcio}</div>
        `;
        if (desbloquejat) carta.addEventListener('click', () => iniciaNivell(num));
        el.graellaNivells.appendChild(carta);
    });
}

// ---------- Tutorial ----------
function iniciaTutorial() {
    estat.pasTutorial = 0;
    estat.tutorialHaEscoltat = false;
    estat.tutorialEsperaResposta = false;
    mostraPasTutorial();
}

function mostraPasTutorial() {
    const pas = PASSOS_TUTORIAL[estat.pasTutorial];
    el.textTutorial.textContent = pas.text;
    el.progresTutorial.textContent = `Paso ${estat.pasTutorial + 1}/${PASSOS_TUTORIAL.length}`;
    el.tutBotoPuja.disabled = true;
    el.tutBotoIgual.disabled = true;
    el.tutBotoBaixa.disabled = true;
    [el.tutBotoPuja, el.tutBotoIgual, el.tutBotoBaixa].forEach(b => {
        b.classList.remove('pista', 'resposta-correcta', 'resposta-incorrecta');
    });
    el.botoEscoltarTutorial.disabled = false;
    el.botoTutAnterior.disabled = estat.pasTutorial === 0;
    el.botoTutSeguent.disabled = false;
    estat.tutorialHaEscoltat = false;

    if (pas.requereixEscoltar) {
        estat.tutorialEsperaResposta = false;
        estat.p1Freq = 350;
        estat.p2Freq = 520;
        el.botoTutSeguent.disabled = true;
    } else if (pas.respostaCorrecta) {
        estat.p1Freq = pas.p1;
        estat.p2Freq = pas.p2;
        estat.respostaCorrecta = pas.respostaCorrecta;
        estat.tutorialEsperaResposta = true;
        el.botoTutSeguent.disabled = true;
        const mapaBotons = { puja: el.tutBotoPuja, igual: el.tutBotoIgual, baixa: el.tutBotoBaixa };
        const boto = mapaBotons[pas.respostaCorrecta];
        if (boto) { boto.disabled = false; boto.classList.add('pista'); }
    } else {
        estat.tutorialEsperaResposta = false;
    }

    if (pas.final) el.botoTutSeguent.textContent = '⚔️ ¡A la aventura!';
    else el.botoTutSeguent.textContent = 'Siguiente ▶';
}

function escoltaTutorial() {
    reprodueixParell(estat.p1Freq, estat.p2Freq, el.botoEscoltarTutorial, 'tutBombetaP1', 'tutBombetaP2');
    estat.tutorialHaEscoltat = true;
    const pas = PASSOS_TUTORIAL[estat.pasTutorial];
    if (pas.requereixEscoltar) el.botoTutSeguent.disabled = false;
}

function respostaTutorial(resposta) {
    const pas = PASSOS_TUTORIAL[estat.pasTutorial];
    if (!estat.tutorialEsperaResposta) return;
    if (!estat.tutorialHaEscoltat) {
        el.textTutorial.textContent = "Primero pulsa \"Escuchar viento\", Nora.";
        return;
    }
    const mapaBotons = { puja: el.tutBotoPuja, igual: el.tutBotoIgual, baixa: el.tutBotoBaixa };
    const boto = mapaBotons[resposta];
    boto.classList.remove('pista');
    if (resposta === pas.respostaCorrecta) {
        boto.classList.add('resposta-correcta');
        el.textTutorial.textContent = "¡Bien Nora! Pulsa \"Siguiente\".";
        estat.tutorialEsperaResposta = false;
        el.botoTutSeguent.disabled = false;
        el.tutBotoPuja.disabled = true;
        el.tutBotoIgual.disabled = true;
        el.tutBotoBaixa.disabled = true;
    } else {
        boto.classList.add('resposta-incorrecta');
        setTimeout(() => boto.classList.remove('resposta-incorrecta'), 600);
        el.textTutorial.textContent = "No es esa, Nora. Vuelve a escuchar y pulsa la flecha que brilla.";
    }
}

function tutorialSeguent() {
    const pas = PASSOS_TUTORIAL[estat.pasTutorial];
    if (pas.final) {
        canviaPantalla('selector');
        construeixSelector();
        return;
    }
    estat.pasTutorial++;
    if (estat.pasTutorial >= PASSOS_TUTORIAL.length) estat.pasTutorial = PASSOS_TUTORIAL.length - 1;
    mostraPasTutorial();
}

function tutorialAnterior() {
    if (estat.pasTutorial > 0) {
        estat.pasTutorial--;
        mostraPasTutorial();
    }
}

// ---------- Inyectar Estela pirata en los retratos y la brújula ----------
function inyectarEstelaPirata() {
    const html = npcEstela.svgEstela('pirata');
    if (el.retratJoc)      el.retratJoc.innerHTML = html;
    if (el.tutorialRetrat) el.tutorialRetrat.innerHTML = html;
    const centre = document.getElementById('centreCompass');
    if (centre) centre.innerHTML = html;
}

// ---------- Eventos ----------
function registraEsdeveniments() {
    el.botoJugar.addEventListener('click', () => {
        construeixSelector();
        canviaPantalla('selector');
    });
    el.botoComEsJuga.addEventListener('click', () => {
        canviaPantalla('tutorial');
        iniciaTutorial();
    });
    el.botoTornarMenu1.addEventListener('click', tornaAlMenu);
    el.botoTornarMenu2.addEventListener('click', tornaAlMenu);
    el.botoSortirJoc.addEventListener('click', () => {
        if (confirm('¿Quieres salir, Nora? Perderás el progreso de este nivel.')) tornaAlMenu();
    });

    el.botoEscoltar.addEventListener('click', () => {
        reprodueixParell(estat.p1Freq, estat.p2Freq, el.botoEscoltar, 'bombetaP1', 'bombetaP2');
    });
    el.botoPuja.addEventListener('click', () => gestionaResposta('puja'));
    el.botoIgual.addEventListener('click', () => gestionaResposta('igual'));
    el.botoBaixa.addEventListener('click', () => gestionaResposta('baixa'));

    el.botoEscoltarTutorial.addEventListener('click', escoltaTutorial);
    el.tutBotoPuja.addEventListener('click', () => respostaTutorial('puja'));
    el.tutBotoIgual.addEventListener('click', () => respostaTutorial('igual'));
    el.tutBotoBaixa.addEventListener('click', () => respostaTutorial('baixa'));
    el.botoTutSeguent.addEventListener('click', tutorialSeguent);
    el.botoTutAnterior.addEventListener('click', tutorialAnterior);

    document.addEventListener('keydown', (e) => {
        if (el.modal.classList.contains('visible')) {
            if (e.key === 'Enter') { e.preventDefault(); el.botoModal.click(); }
            return;
        }
        if (estat.pantallaActual === 'joc') {
            switch (e.key) {
                case 'ArrowUp':   e.preventDefault(); if (!el.botoPuja.disabled)  gestionaResposta('puja'); break;
                case 'ArrowDown': e.preventDefault(); if (!el.botoBaixa.disabled) gestionaResposta('baixa'); break;
                case 'ArrowLeft': case 'ArrowRight':
                    e.preventDefault();
                    if (!el.botoIgual.disabled) gestionaResposta('igual'); break;
                case ' ': case 'Enter':
                    e.preventDefault();
                    if (!el.botoEscoltar.disabled) reprodueixParell(estat.p1Freq, estat.p2Freq, el.botoEscoltar, 'bombetaP1', 'bombetaP2');
                    break;
            }
        } else if (estat.pantallaActual === 'tutorial') {
            switch (e.key) {
                case ' ': e.preventDefault(); if (!el.botoEscoltarTutorial.disabled) escoltaTutorial(); break;
                case 'ArrowUp':   e.preventDefault(); if (!el.tutBotoPuja.disabled)  respostaTutorial('puja'); break;
                case 'ArrowDown': e.preventDefault(); if (!el.tutBotoBaixa.disabled) respostaTutorial('baixa'); break;
                case 'ArrowLeft': case 'ArrowRight':
                    e.preventDefault();
                    if (!el.tutBotoIgual.disabled) respostaTutorial('igual'); break;
                case 'Enter': e.preventDefault(); if (!el.botoTutSeguent.disabled) tutorialSeguent(); break;
            }
        } else if (estat.pantallaActual === 'menu') {
            if (e.key === 'Enter') el.botoJugar.click();
        }
    });
}

// ---------- Init ----------
function iniciaJoc() {
    estat.maxNivellAssolit = carregaMaxNivell();
    inyectarEstelaPirata();
    registraEsdeveniments();
    canviaPantalla('menu');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciaJoc);
} else {
    iniciaJoc();
}
