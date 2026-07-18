const JOGOS = [
  {
    senha: "2050",
    pistas: [
      "A soma dos dígitos é 7.",
      "Existe pelo menos um múltiplo de 5.",
      "Há repetição de dígitos."
    ]
  },
  {
    senha: "8316",
    pistas: [
      "A soma é 18.",
      "Dois dígitos são pares e dois ímpares.",
      "O maior está entre os dois primeiros."
    ]
  },
  {
    senha: "4729",
    pistas: [
      "A soma é um número primo.",
      "O último dígito é maior que o primeiro.",
      "Existe exatamente um número par."
    ]
  },
  {
    senha: "6603",
    pistas: [
      "A soma é 15.",
      "Há dois dígitos iguais.",
      "Existe múltiplo de 3."
    ]
  },
  {
    senha: "9182",
    pistas: [
      "A soma é 20.",
      "Todos os dígitos são diferentes.",
      "O menor está na terceira posição."
    ]
  },
  {
    senha: "5048",
    pistas: [
      "A soma é 17.",
      "Há dois números pares.",
      "Existe um zero."
    ]
  },
  {
    senha: "7391",
    pistas: [
      "A soma é 20.",
      "Todos são ímpares.",
      "O maior está na segunda posição."
    ]
  },
  {
    senha: "2846",
    pistas: [
      "A soma é 20.",
      "Todos são pares.",
      "O menor não está no início."
    ]
  },
  {
    senha: "9510",
    pistas: [
      "A soma é 15.",
      "Há exatamente um múltiplo de 5.",
      "O zero não é o primeiro."
    ]
  },
  {
    senha: "6438",
    pistas: [
      "A soma é 21.",
      "Há mais pares que ímpares.",
      "O maior está no final."
    ]
  }
];

let jogoAtual = JOGOS[Math.floor(Math.random() * JOGOS.length)];
let SENHA_SECRETA = jogoAtual.senha;
let PISTAS = jogoAtual.pistas;

let tentativas = 0;
let pistaIdx   = 0;
let jogoAtivo  = true;

const inputs      = document.querySelectorAll('.digit-input');
const tentativaEl = document.getElementById('tentativa');
const pistaTexto  = document.getElementById('pistaTexto');

// ── Web Audio ─────────────────────────────────────────────────────────────
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function beep({ freq = 440, duration = 0.08, volume = 0.3, type = 'square', slide = null }) {
  const osc  = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  if (slide) osc.frequency.linearRampToValueAtTime(slide, audioCtx.currentTime + duration);
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.start(audioCtx.currentTime);
  osc.stop(audioCtx.currentTime + duration);
}

const sons = {
  digito:    () => beep({ freq: 880, duration: 0.06, volume: 0.2 }),
  mover:     () => beep({ freq: 440, duration: 0.04, volume: 0.15 }),
  verificar: () => beep({ freq: 660, duration: 0.1,  volume: 0.25 }),
  correto:   () => beep({ freq: 1046, duration: 0.08, volume: 0.3 }),
  presente:  () => beep({ freq: 660,  duration: 0.08, volume: 0.25 }),
  ausente:   () => beep({ freq: 220,  duration: 0.12, volume: 0.3, slide: 180 }),
  pista: () => {
    beep({ freq: 523, duration: 0.08, volume: 0.2 });
    setTimeout(() => beep({ freq: 659, duration: 0.08, volume: 0.2 }), 90);
  },
  limpar: () => {
    beep({ freq: 440, duration: 0.06, volume: 0.2 });
    setTimeout(() => beep({ freq: 330, duration: 0.06, volume: 0.2 }), 70);
  }
};

// ── Jingle de vitória original Game Boy ───────────────────────────────────
function tocarVitoria() {
  const BPM  = 140;
  const BEAT = 60 / BPM;
  const VOL  = 0.25;

  const JINGLE = [
    [523.25, 0.5], [659.25, 0.5], [783.99, 0.5], [1046.5, 1  ],
    [783.99, 0.5], [880.00, 0.5], [1046.5, 0.5], [880.00, 0.5],
    [783.99, 1  ], [659.25, 0.5], [783.99, 0.5], [1046.5, 0.5],
    [1174.7, 0.5], [1318.5, 2  ],
  ];

  const HARMONIA = [
    [261.63, 1], [329.63, 1], [392.00, 1], [523.25, 1],
    [440.00, 1], [392.00, 1], [523.25, 2],
  ];

  let tempoMel = audioCtx.currentTime + 0.05;
  let tempoHar = audioCtx.currentTime + 0.05;

  JINGLE.forEach(([freq, beats]) => {
    const dur = beats * BEAT;
    const osc  = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, tempoMel);
    gain.gain.setValueAtTime(VOL, tempoMel);
    gain.gain.exponentialRampToValueAtTime(0.001, tempoMel + dur - 0.02);
    osc.start(tempoMel);
    osc.stop(tempoMel + dur);
    tempoMel += dur;
  });

  HARMONIA.forEach(([freq, beats]) => {
    const dur = beats * BEAT;
    const osc  = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, tempoHar);
    gain.gain.setValueAtTime(VOL * 0.6, tempoHar);
    gain.gain.exponentialRampToValueAtTime(0.001, tempoHar + dur - 0.02);
    osc.start(tempoHar);
    osc.stop(tempoHar + dur);
    tempoHar += dur;
  });

  return JINGLE.reduce((s, [, d]) => s + d * BEAT, 0) * 1000;
}

// ── Música de fundo (original ambiente Game Boy) ──────────────────────────
const BPM  = 100;
const BEAT = 60 / BPM;
const VM   = 0.05;

const MELODIA = [
  [392.00, 1  ], [440.00, 0.5], [392.00, 0.5], [349.23, 1  ],
  [329.63, 1  ], [293.66, 0.5], [329.63, 0.5], [392.00, 2  ],
  [349.23, 1  ], [392.00, 0.5], [349.23, 0.5], [329.63, 1  ],
  [293.66, 1  ], [261.63, 0.5], [293.66, 0.5], [329.63, 2  ],
  [392.00, 0.5], [440.00, 0.5], [493.88, 1  ], [440.00, 0.5],
  [392.00, 0.5], [349.23, 1  ], [329.63, 0.5], [293.66, 0.5],
  [261.63, 2  ], [293.66, 1  ], [329.63, 0.5], [349.23, 0.5],
  [392.00, 1  ], [349.23, 0.5], [329.63, 0.5], [261.63, 2  ],
];

const BAIXO = [
  [130.81, 2], [174.61, 2], [164.81, 2], [146.83, 2],
  [130.81, 2], [174.61, 2], [196.00, 2], [130.81, 2],
];

let musicaAtiva     = false;
let musicaScheduled = [];

function agendarVoz(partitura, tempo, tipo, volume) {
  partitura.forEach(([freq, beats]) => {
    const dur  = beats * BEAT;
    const osc  = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = tipo;
    osc.frequency.setValueAtTime(freq, tempo);
    gain.gain.setValueAtTime(volume, tempo);
    gain.gain.exponentialRampToValueAtTime(0.001, tempo + dur - 0.02);
    osc.start(tempo);
    osc.stop(tempo + dur);
    musicaScheduled.push(osc);
    tempo += dur;
  });
  return tempo;
}

function tocarMusica() {
  if (musicaAtiva) return;
  musicaAtiva = true;

  let tempoMel   = audioCtx.currentTime + 0.1;
  let tempoBaixo = audioCtx.currentTime + 0.1;

  function loopMelodia() {
    if (!musicaAtiva) return;
    tempoMel = agendarVoz(MELODIA, tempoMel, 'square', VM);
    const delay = (tempoMel - audioCtx.currentTime - 0.3) * 1000;
    setTimeout(loopMelodia, Math.max(delay, 0));
  }

  function loopBaixo() {
    if (!musicaAtiva) return;
    tempoBaixo = agendarVoz(BAIXO, tempoBaixo, 'triangle', VM * 0.8);
    const delay = (tempoBaixo - audioCtx.currentTime - 0.3) * 1000;
    setTimeout(loopBaixo, Math.max(delay, 0));
  }

  loopMelodia();
  loopBaixo();
}

function pararMusica() {
  musicaAtiva = false;
  musicaScheduled.forEach(osc => { try { osc.stop(); } catch(e) {} });
  musicaScheduled = [];
}
// ─────────────────────────────────────────────────────────────────────────

let musicaIniciada = false;
function iniciarMusicaSePreciso() {
  if (!musicaIniciada) {
    musicaIniciada = true;
    tocarMusica();
  }
}
document.addEventListener('keydown',    iniciarMusicaSePreciso);
document.addEventListener('mousedown',  iniciarMusicaSePreciso);
document.addEventListener('touchstart', iniciarMusicaSePreciso);

inputs.forEach((input, i) => {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Backspace') {
      if (!input.value && i > 0) {
        inputs[i - 1].focus();
        inputs[i - 1].value = '';
        limparCor(i - 1);
      } else {
        limparCor(i);
      }
    }
    if (e.key === 'Enter')  verificar();
    if (e.key === 'Escape') limpar();
  });

  input.addEventListener('input', () => {
    input.value = input.value.replace(/[^0-9]/g, '').slice(-1);
    limparCor(i);
    if (input.value) {
      sons.digito();
      if (i < inputs.length - 1) inputs[i + 1].focus();
    }
  });
});

inputs[0].focus();

// ── Joystick ──────────────────────────────────────────────────────────────
const joystick = document.getElementById('joystick');
const JOY_BASE  = 'img/joystick/';
let joystickTimer = null;

function moverJoystick(direcao) {
  if (!joystick) return;
  joystick.src = JOY_BASE + direcao;
  clearTimeout(joystickTimer);
  joystickTimer = setTimeout(() => {
    joystick.src = JOY_BASE + 'mov-reto.png';
  }, 300);
}

document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft'  || e.key === 'a' || e.key === 'A') moverJoystick('mov-esquerda.png');
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') moverJoystick('mov-direita.png');

  const focused = [...inputs].indexOf(document.activeElement);
  if (focused === -1) return;

  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
    e.preventDefault();
    sons.mover();
    if (focused > 0) inputs[focused - 1].focus();
  }
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
    e.preventDefault();
    sons.mover();
    if (focused < inputs.length - 1) inputs[focused + 1].focus();
  }
});

// Tela de vitória ──────────────────────────────────────────────────────────
function mostrarVitoria() {
  const vitoria = document.createElement('div');
  vitoria.id = 'vitoriaTela';

  const label = tentativas === 1
    ? `Você venceu em 1 tentativa!`
    : `Você venceu em ${tentativas} tentativas!`;
  vitoria.innerHTML = `
    <div class="vitoria-container">
      <img src="img/vitoria.png" class="vitoria-img">
      <div class="vitoria-tentativas">${label}</div>
    </div>
  `;

  document.body.appendChild(vitoria);

  // Double rAF: garante que o browser pinte o estado inicial (top: -60%)
  // antes de adicionar .ativa, evitando a entrada brusca/instantânea
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      vitoria.classList.add('ativa');
    });
  });
}

// ── Corvo voador ──────────────────────────────────────────────────────────
const corvo = document.getElementById('corvo');
let corvoDaEsquerda = true;

function voarCorvo() {
  const altura = (10 + Math.random() * 60).toFixed(1) + '%';
  corvo.style.top = altura;
  corvo.style.opacity = '1';

  const duracao = 4000 + Math.random() * 2000;

  if (corvoDaEsquerda) {
    corvo.style.transform  = 'scaleX(1)';
    corvo.style.left       = '-10%';
    corvo.style.right      = 'auto';
    corvo.style.transition = 'opacity 0.3s';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      corvo.style.transition = `left ${duracao}ms linear, opacity 0.3s`;
      corvo.style.left = '110%';
    }));
  } else {
    corvo.style.transform  = 'scaleX(-1)';
    corvo.style.right      = '-10%';
    corvo.style.left       = 'auto';
    corvo.style.transition = 'opacity 0.3s';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      corvo.style.transition = `right ${duracao}ms linear, opacity 0.3s`;
      corvo.style.right = '110%';
    }));
  }

  corvoDaEsquerda = !corvoDaEsquerda;

  setTimeout(() => {
    corvo.style.opacity    = '0';
    corvo.style.transition = 'opacity 0.3s';
    agendarCorvo();
  }, duracao + 300);
}

function agendarCorvo() {
  const intervalo = 8000 + Math.random() * 12000;
  setTimeout(voarCorvo, intervalo);
}

agendarCorvo();
// ─────────────────────────────────────────────────────────────────────────

function verificar() {
  if (!jogoAtivo) return;

  const guess = [...inputs].map(inp => inp.value).join('');
  if (guess.length < SENHA_SECRETA.length) return;

  sons.verificar();
  tentativas++;
  tentativaEl.textContent = tentativas;

  const senhaArr   = SENHA_SECRETA.split('');
  const guessArr   = guess.split('');
  const resultado  = Array(guessArr.length).fill('ausente');
  const senhaUsada = Array(senhaArr.length).fill(false);
  const guessUsada = Array(guessArr.length).fill(false);

  for (let i = 0; i < guessArr.length; i++) {
    if (guessArr[i] === senhaArr[i]) {
      resultado[i]  = 'correto';
      senhaUsada[i] = true;
      guessUsada[i] = true;
    }
  }

  for (let i = 0; i < guessArr.length; i++) {
    if (guessUsada[i]) continue;
    for (let j = 0; j < senhaArr.length; j++) {
      if (!senhaUsada[j] && guessArr[i] === senhaArr[j]) {
        resultado[i]  = 'presente';
        senhaUsada[j] = true;
        break;
      }
    }
    if (resultado[i] === 'ausente') {
      const apareceCorreto = guessArr.some(
        (d, idx) => d === guessArr[i] && resultado[idx] === 'correto'
      );
      if (apareceCorreto) resultado[i] = 'presente';
    }
  }

  inputs.forEach((inp, i) => {
    inp.classList.remove('correto', 'presente', 'ausente');
    inp.classList.add(resultado[i]);
  });

  resultado.forEach((r, i) => {
    setTimeout(() => sons[r](), i * 150);
  });

 if (resultado.every(r => r === 'correto')) {
  jogoAtivo = false;
  pararMusica();
  const duracaoJingle = tocarVitoria();

  setTimeout(() => {
    mostrarVitoria();
  }, duracaoJingle + 200);
}
}

function limpar() {
  sons.limpar();
  inputs.forEach(inp => {
    inp.value = '';
    inp.classList.remove('correto', 'presente', 'ausente');
  });

  jogoAtual = JOGOS[Math.floor(Math.random() * JOGOS.length)];
  SENHA_SECRETA = jogoAtual.senha;
  PISTAS = jogoAtual.pistas;

  tentativas = 0;
  tentativaEl.textContent = 0;

  pistaIdx = 0;
  pistaTexto.textContent = '';

  jogoAtivo = true;
  tocarMusica();

  inputs[0].focus();
}

function limparCor(idx) {
  inputs[idx].classList.remove('correto', 'presente', 'ausente');
}

function mostrarPista() {
  sons.pista();
  if (pistaIdx < PISTAS.length) {
    pistaTexto.textContent = PISTAS[pistaIdx];
    pistaIdx++;
  } else {
    pistaTexto.textContent = 'Sem mais pistas!';
  }
}

document.querySelectorAll('.btn-real').forEach(btn => {
  btn.addEventListener('mousedown',  () => { btn.src = btn.dataset.pressed; });
  btn.addEventListener('mouseup',    () => { btn.src = btn.dataset.normal; dispararAcao(btn); });
  btn.addEventListener('mouseleave', () => { btn.src = btn.dataset.normal; });
  btn.addEventListener('touchstart', (e) => { e.preventDefault(); btn.src = btn.dataset.pressed; }, { passive: false });
  btn.addEventListener('touchend',   (e) => { e.preventDefault(); btn.src = btn.dataset.normal; dispararAcao(btn); });
});

function dispararAcao(btn) {
  if (btn.id === 'btnVerificar') verificar();
  if (btn.id === 'btnLimpar')    limpar();
  if (btn.id === 'btnPista')     mostrarPista();
}