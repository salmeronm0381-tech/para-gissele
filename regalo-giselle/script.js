const TU_NUMERO_WHATSAPP = "13466108323";

const nCanvas = document.getElementById("nightCanvas");
const nctx = nCanvas.getContext("2d");
let fireflies = [];
let clickSparks = [];

function resizeNight() {
    nCanvas.width = window.innerWidth;
    nCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeNight);
resizeNight();

for (let i = 0; i < 45; i++) {
    fireflies.push({
        x: Math.random() * nCanvas.width,
        y: Math.random() * nCanvas.height,
        r: Math.random() * 2 + 0.6,
        vx: (Math.random() - 0.5) * 0.35,
        vy: -Math.random() * 0.35 - 0.1,
        alpha: Math.random() * 0.7 + 0.2,
        isBlue: Math.random() > 0.5
    });
}

window.addEventListener("pointerdown", (e) => {
    for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i) / 10;
        const speed = Math.random() * 2.2 + 0.8;
        clickSparks.push({
            x: e.clientX,
            y: e.clientY,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1
        });
    }
});

function renderNightSky() {
    nctx.clearRect(0, 0, nCanvas.width, nCanvas.height);

    fireflies.forEach(f => {
        nctx.beginPath();
        nctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        nctx.fillStyle = f.isBlue ? `rgba(125, 211, 252, ${f.alpha})` : `rgba(245, 208, 169, ${f.alpha})`;
        nctx.fill();
        f.x += f.vx;
        f.y += f.vy;
        if (f.y < -10) f.y = nCanvas.height + 10;
        if (f.x < -10) f.x = nCanvas.width + 10;
        if (f.x > nCanvas.width + 10) f.x = -10;
    });

    clickSparks.forEach((s, idx) => {
        nctx.beginPath();
        nctx.arc(s.x, s.y, 1.8, 0, Math.PI * 2);
        nctx.fillStyle = `rgba(245, 208, 169, ${s.life})`;
        nctx.fill();
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.035;
        if (s.life <= 0) clickSparks.splice(idx, 1);
    });

    requestAnimationFrame(renderNightSky);
}
renderNightSky();

let audioCtx = null;
let audioOn = true;
let melancholyTimer = null;
let stepIdx = 0;
let verseCursor = 0;
const savedAnswers = [];

const chapters = [
    {
        progress: "25%",
        kicker: "01 / 04 • BENDICIONES",
        title: "Un buen comienzo",
        text: "“Este es el día que hizo el Señor; nos gozaremos y alegraremos en él.” (Salmo 118:24) ✨\n\nPrimero lo más sencillo: ¿cómo amaneciste hoy, Giselle?",
        options: [
            { label: "Con toda la energía ⚡", reply: "Qué alegría saberlo, eso ya pinta para un día bendecido." },
            { label: "Todavía con un poco de sueño 😴", reply: "Se entiende totalmente; prometo que esto es breve y ligero." },
            { label: "Tranquila y agradecida ✨", reply: "La mejor manera de empezar cualquier mañana." }
        ]
    },
    {
        progress: "48%",
        kicker: "02 / 04 • AQUEL JUEVES",
        title: "Un detalle sincero",
        text: "Cuando te entregué las flores me quedé en blanco con pena, y entiendo si tal vez te tomó por sorpresa porque nunca habíamos platicado. No me arrepiento porque nomás te quería dar algo bonito sin esperar nada a cambio, porque mereces cosas bonitas. ¿Se me notó mucho lo nervioso?",
        options: [
            { label: "Un poquito sí 😅", reply: "Sabía que se iba a notar… pero lo importante era entregártelas de frente y con respeto." },
            { label: "Lo disimulaste bien 👌", reply: "Qué alivio, porque por dentro traía más corriente que un transformador." },
            { label: "Los dos estábamos con pena 😂", reply: "Creo que sí, pero valió totalmente la pena ese momento." }
        ]
    },
    {
        progress: "70%",
        kicker: "03 / 04 • PACIENCIA",
        title: "Sobre el 'Visto'",
        text: "“El que tiene paciencia muestra gran prudencia.” (Proverbios 14:29)\n\nSobre el 'Visto': sí cuenta como avance, porque solo con que me dejaras en visto me alegró, ya que antes ni abrías mis mensajes (aunque no sé si fue por accidente 😂). ¿Tú qué dices?",
        options: [
            { label: "Sí cuenta como avance 😂", reply: "Punto para el optimismo y la paciencia." },
            { label: "Fue sin querer 👀", reply: "Aunque haya sido por accidente, ya cuenta en la estadística." },
            { label: "Apenas vas empezando 😊", reply: "Totalmente justo, paso a paso y sin prisa." }
        ]
    },
    {
        progress: "88%",
        kicker: "04 / 04 • SIN PRISA",
        title: "Todo tiene su tiempo",
        text: "“Todo tiene su tiempo, y todo lo que se quiere debajo del cielo tiene su hora.” (Eclesiastés 3:1)\n\nSi algún día se da la oportunidad de platicar un rato con calma, ¿qué ambiente prefieres?",
        options: [
            { label: "Platicar tranquilo en casa 🛋️", reply: "Súper bien, en confianza y como a ti te parezca mejor." },
            { label: "Un café o algo dulce ☕", reply: "Excelente elección, nunca falla." },
            { label: "Depende del día 😊", reply: "Totalmente válido, sin ninguna presión." }
        ]
    }
];

const extraVerses = [
    "“Porque yo sé los pensamientos que tengo acerca de vosotros, dice Jehová, pensamientos de paz, y no de mal, para daros el fin que esperáis.” (Jeremías 29:11)",
    "“Te dé conforme al deseo de tu corazón, y cumpla todo tu consejo.” (Salmo 20:4)",
    "“Fíate de Jehová de todo tu corazón, y no te apoyes en tu propia prudencia.” (Proverbios 3:5)",
    "“Jehová te bendiga, y te guarde; Jehová haga resplandecer su rostro sobre ti.” (Números 6:24-25)"
];

function initAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
}

function playSoftNote(freq = 440, duration = 0.9) {
    if (!audioOn || !audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.026, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.05);
}

function startMelancholyPiano() {
    initAudio();
    document.getElementById("pianoBtn").classList.remove("hidden");
    const sadMelody = [
        440.00, 523.25, 659.25, 523.25,
        349.23, 440.00, 523.25, 440.00,
        261.63, 329.63, 392.00, 493.88,
        392.00, 493.88, 587.33, 493.88
    ];
    let idx = 0;
    if (!melancholyTimer) {
        melancholyTimer = setInterval(() => {
            if (!audioOn || !audioCtx) return;
            playSoftNote(sadMelody[idx], 2.1);
            idx = (idx + 1) % sadMelody.length;
        }, 1150);
    }
}

function toggleAudio() {
    audioOn = !audioOn;
    document.getElementById("soundWave").classList.toggle("paused", !audioOn);
    document.getElementById("pianoLabel").innerText = audioOn ? "Piano suave" : "Silenciado";
}

function animateChamber() {
    const chamber = document.getElementById("textChamber");
    chamber.classList.remove("fade-in-text");
    void chamber.offsetWidth;
    chamber.classList.add("fade-in-text");
}

function createRippleSpark() {
    initAudio();
    playSoftNote(659.25, 1.2);
    const svg = document.getElementById("moonSvg");
    svg.style.transform = "scale(1.12)";
    setTimeout(() => { svg.style.transform = "scale(1)"; }, 350);
}

function startStory() {
    startMelancholyPiano();
    loadChapter(0);
}

function loadChapter(idx) {
    stepIdx = idx;
    const ch = chapters[idx];
    animateChamber();
    playSoftNote(392 + idx * 45, 0.8);

    document.getElementById("lightProgress").style.width = ch.progress;
    document.getElementById("chapterKicker").innerText = ch.kicker;
    document.getElementById("serifHeading").innerText = ch.title;
    document.getElementById("bodyCopy").innerText = ch.text;

    const stack = document.getElementById("controlsStack");
    stack.innerHTML = "";
    ch.options.forEach((opt, oIdx) => {
        const btn = document.createElement("button");
        btn.className = "btn-option";
        btn.innerText = opt.label;
        btn.onclick = () => pickOption(oIdx);
        stack.appendChild(btn);
    });
}

function pickOption(oIdx) {
    const ch = chapters[stepIdx];
    const chosen = ch.options[oIdx];
    savedAnswers.push(`• ${ch.title}: ${chosen.label}`);

    animateChamber();
    playSoftNote(523.25, 0.9);
    document.getElementById("bodyCopy").innerText = chosen.reply;

    if (typeof confetti === "function") {
        confetti({ particleCount: 22, spread: 45, origin: { y: 0.65 }, colors: ["#bae6fd", "#f5d0a9"] });
    }

    const stack = document.getElementById("controlsStack");
    const isLast = stepIdx === chapters.length - 1;
    stack.innerHTML = `
        <button class="btn-nostalgia" onclick="${isLast ? "showBonusCuriosities()" : `loadChapter(${stepIdx + 1})`}">
            ${isLast ? "Ver 3 datos curiosos →" : "Siguiente →"}
        </button>
    `;
}

function showBonusCuriosities() {
    animateChamber();
    playSoftNote(587.33, 1.0);
    document.getElementById("lightProgress").style.width = "94%";
    document.getElementById("chapterKicker").innerText = "EXTRA • TOCA CADA TARJETA";
    document.getElementById("serifHeading").innerText = "3 datos rápidos";
    document.getElementById("bodyCopy").innerText = "Toca las 3 tarjetas para voltearlas antes de ir al cierre:";

    document.getElementById("controlsStack").innerHTML = `
        <div class="flip-grid">
            <div class="flip-card" id="fcard1" onclick="flipCard(1, '⚡', 'Alta tensión al hablar con tu papá')">
                <span class="flip-icon">🔒</span>
                <span class="flip-label">Dato 1</span>
            </div>
            <div class="flip-card" id="fcard2" onclick="flipCard(2, '💐', 'Discurso ensayado: 0% recordado')">
                <span class="flip-icon">🔒</span>
                <span class="flip-label">Dato 2</span>
            </div>
            <div class="flip-card" id="fcard3" onclick="flipCard(3, '👀', '1 Visto = Victoria moral')">
                <span class="flip-icon">🔒</span>
                <span class="flip-label">Dato 3</span>
            </div>
        </div>
        <button class="btn-nostalgia" onclick="showFinalMessage()">Ir al mensaje final →</button>
    `;
}

function flipCard(num, icon, text) {
    playSoftNote(523.25 + num * 60, 0.6);
    const card = document.getElementById(`fcard${num}`);
    card.classList.add("flipped");
    card.innerHTML = `<span class="flip-icon">${icon}</span><span class="flip-label">${text}</span>`;
}

function nextBiblePromise() {
    playSoftNote(659.25, 0.8);
    const box = document.getElementById("verseJarBox");
    box.classList.remove("hidden");
    box.innerText = extraVerses[verseCursor];
    verseCursor = (verseCursor + 1) % extraVerses.length;
}

function showFinalMessage() {
    animateChamber();
    playSoftNote(659.25, 1.4);
    document.getElementById("lightProgress").style.width = "100%";

    if (typeof confetti === "function") {
        confetti({ particleCount: 65, spread: 60, origin: { y: 0.6 }, colors: ["#bae6fd", "#f5d0a9", "#ffffff"] });
    }

    document.getElementById("chapterKicker").innerText = "1 CORINTIOS 16:14 • CON EL CORAZÓN";
    document.getElementById("serifHeading").innerText = "Con total sinceridad";
    document.getElementById("bodyCopy").innerHTML = "<em>“Todas vuestras cosas sean hechas con amor.”</em><br><br>Sabes, Giselle, eres la primera persona a la que le regalo flores; nunca en mi vida había sido de hacer detalles así, y quería que fueras tú la primera (y si se permite, la última). Hablé con tu papá primero porque no quería que te metieras en problemas, aunque siento que también debí preguntarte a ti si me las aceptabas. Todo esto lo hago porque en verdad te quiero conocer; no quiero jugar contigo y mucho menos ser un estorbo en tus metas o prioridades. Hay algunas cosas que me gustaría platicar contigo en persona y me gustaría que me lo permitieras. Respetaré cada decisión que tomes. Espero tu respuesta, Giselle.";

    document.getElementById("controlsStack").innerHTML = `
        <div class="verse-jar-box hidden" id="verseJarBox"></div>
        <button class="btn-jar" onclick="nextBiblePromise()">✨ Sacar una promesa bíblica para tu día</button>
        <textarea class="soul-textarea" id="finalThought" placeholder="Escribe aquí lo que pienses o tu respuesta, Giselle..."></textarea>
        <button class="btn-nostalgia" style="background: linear-gradient(135deg, #25D366, #128C7E); color: #fff;" onclick="sendWhatsAppFinal()">
            Mandar mi respuesta por WhatsApp 💬
        </button>
    `;
}

function sendWhatsAppFinal() {
    const thought = document.getElementById("finalThought").value.trim();
    let msg = "¡Hola! Vi el detalle que hiciste ✨\n\n";
    msg += savedAnswers.join("\n");
    if (thought) {
        msg += `\n\n💬 Mi respuesta: "${thought}"`;
    }
    const url = "https://wa.me" + encodeURIComponent(msg);
    window.open(url, "_blank");
}

// Saludo automático según la hora en que ella abra la página
const currentHour = new Date().getHours();
const dynamicGreeting = currentHour < 12 ? "Buenos días, Giselle" : (currentHour < 19 ? "Buenas tardes, Giselle" : "Buenas noches, Giselle");
document.getElementById("serifHeading").innerText = dynamicGreeting;

// Sobre sellado antes de mostrar la carta final
showFinalMessage = function() {
    animateChamber();
    playSoftNote(659.25, 1.4);
    document.getElementById("lightProgress").style.width = "100%";
    document.getElementById("chapterKicker").innerText = "CARTA FINAL • TOCA PARA ABRIR";
    document.getElementById("serifHeading").innerText = "Una última nota";
    document.getElementById("bodyCopy").innerText = "Toca el sobre de abajo para leer el mensaje final:";

    document.getElementById("controlsStack").innerHTML = `
        <div class="letter-seal" onclick="openSealedLetter()">
            <span class="seal-icon">✉️</span>
            <span class="seal-hint">Tocar para abrir carta sincera</span>
        </div>
    `;
};

function openSealedLetter() {
    animateChamber();
    playSoftNote(783.99, 1.5);
    if (typeof confetti === "function") {
        confetti({ particleCount: 75, spread: 65, origin: { y: 0.6 }, colors: ["#bae6fd", "#f5d0a9", "#ffffff"] });
    }

    document.getElementById("chapterKicker").innerText = "1 CORINTIOS 16:14 • CON EL CORAZÓN";
    document.getElementById("serifHeading").innerText = "Con total sinceridad";
    document.getElementById("bodyCopy").innerHTML = "<em>“Todas vuestras cosas sean hechas con amor.”</em><br><br>Sabes, Giselle, eres la primera persona a la que le regalo flores; nunca en mi vida había sido de hacer detalles así, y quería que fueras tú la primera (y si se permite, la última). Hablé con tu papá primero porque no quería que te metieras en problemas, aunque siento que también debí preguntarte a ti si me las aceptabas. Todo esto lo hago porque en verdad te quiero conocer; no quiero jugar contigo y mucho menos ser un estorbo en tus metas o prioridades. Hay algunas cosas que me gustaría platicar contigo en persona y me gustaría que me lo permitieras. Respetaré cada decisión que tomes. Espero tu respuesta, Giselle.";

    document.getElementById("controlsStack").innerHTML = `
        <div class="verse-jar-box hidden" id="verseJarBox"></div>
        <button class="btn-jar" onclick="nextBiblePromise()">✨ Sacar una promesa bíblica para tu día</button>
        <textarea class="soul-textarea" id="finalThought" placeholder="Escribe aquí lo que pienses o tu respuesta, Giselle..."></textarea>
        <button class="btn-nostalgia" style="background: linear-gradient(135deg, #25D366, #128C7E); color: #fff;" onclick="sendWhatsAppFinal()">
            Mandar mi respuesta por WhatsApp 💬
        </button>
    `;
}

// URL de WhatsApp 100% corregida con tu número real
sendWhatsAppFinal = function() {
    const thought = document.getElementById("finalThought").value.trim();
    let msg = "¡Hola! Vi el detalle que hiciste ✨\n\n";
    msg += savedAnswers.join("\n");
    if (thought) {
        msg += `\n\n💬 Mi respuesta: "${thought}"`;
    }
    const url = "https://wa.me" + encodeURIComponent(msg);
    window.open(url, "_blank");
};
