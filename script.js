import * as THREE from "three";

// =====================================
// FIREBASE — IMPORTAÇÕES
// =====================================

import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.0/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    query,
    where,
    onSnapshot
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-firestore.js";

import {
    getAuth,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/11.0.0/firebase-auth.js";







// =====================================
// FIREBASE — CONFIGURAÇÃO
// =====================================

const firebaseConfig = {
    apiKey: "AIzaSyDUVUI0RY3LzCY_gnzdWgGgS8ub0GjDBlk",
    authDomain: "ifam-christmas-experience-2026.firebaseapp.com",
    projectId: "ifam-christmas-experience-2026",
    storageBucket: "ifam-christmas-experience-2026.firebasestorage.app",
    messagingSenderId: "510279372312",
    appId: "1:510279372312:web:a8122d32da823ee4c43d6d"
};

const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);



// ==========================================
// AUTENTICAÇÃO DAS TURMAS
// ==========================================

const auth = getAuth(firebaseApp);

let currentYear = null;
let selectedYear = null;
let messagesListener = null;


// ==========================================
// RESTAURAR SESSÃO DA TURMA
// ==========================================

onAuthStateChanged(auth, (user) => {

    console.log("VERIFICAÇÃO DA SESSÃO:", {
    email: user?.email ?? "SEM USUÁRIO",
    uid: user?.uid ?? "SEM UID"
});

    if (!user) {
        currentYear = null;
        return;
    }

    if (user.uid === "HF3ty0ioBhgMliQfrCBlXgqcMrX2") {
        currentYear = 1;
    } else if (user.uid === "TvF0cry0WmfKM1rIzfHNNiWmsU62") {
        currentYear = 2;
    } else if (user.uid === "5FAGlbnuysaYwDC1QOOUUEIcrwg1") {
        currentYear = 3;
    } else {
        currentYear = null;
        return;
    }

    startMessagesListener(currentYear);

});










// =====================================
// CONFIGURAÇÃO
// =====================================

const container = document.getElementById("scene");

const scene = new THREE.Scene();

scene.fog = new THREE.FogExp2("#080e18", 0.025);

const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    100
);

camera.position.set(0, 2.2, 10);
camera.lookAt(0, 2.8, 0);

const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power"
});

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 1.5)
);

renderer.setSize(
    window.innerWidth,
    window.innerHeight
);

renderer.outputColorSpace = THREE.SRGBColorSpace;

container.appendChild(renderer.domElement);

// =====================================
// ILUMINAÇÃO
// =====================================

scene.add(new THREE.AmbientLight("#ffffff", 1.2));

const goldenLight = new THREE.PointLight(
    "#ffdb79",
    30,
    12
);

goldenLight.position.set(0, 5, 2);
scene.add(goldenLight);

const greenLight = new THREE.PointLight(
    "#328b55",
    15,
    10
);

greenLight.position.set(-3, 2, 1);
scene.add(greenLight);

// =====================================
// GRUPO PRINCIPAL
// =====================================

const treeGroup = new THREE.Group();
scene.add(treeGroup);





// =====================================
// ESTRELAS DO FUNDO
// =====================================

const starPositions = [];

for (let i = 0; i < 500; i++) {
    starPositions.push(
        (Math.random() - 0.5) * 25,
        Math.random() * 13 - 3,
        -Math.random() * 12 - 3
    );
}

const starGeometry = new THREE.BufferGeometry();

starGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(starPositions, 3)
);

const backgroundStars = new THREE.Points(
    starGeometry,
    new THREE.PointsMaterial({
        color: "#dceaff",
        size: 0.035,
        transparent: true,
        opacity: 0.8
    })
);

scene.add(backgroundStars);

// =====================================
// ÁRVORE DE PARTÍCULAS 3D
// =====================================

const treeHeight = 4.5;
const treeRadius = 1.65;

const particleCount =
    window.innerWidth < 600 ? 14000 : 28000;

const particleData = [];

for (let i = 0; i < particleCount; i++) {

    const y = Math.random() * treeHeight;

    const normalized = y / treeHeight;

    const layer = Math.sin(normalized * Math.PI * 10);

    const branchShape = 0.88 + layer * 0.12;

    const radius =
        treeRadius *
        (1 - normalized) *
        branchShape *
        Math.sqrt(Math.random());

    const angle = Math.random() * Math.PI * 2;

    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;

    let color;

    const chance = Math.random();

    if (chance > 0.94) {
        color = new THREE.Color("#e9f5df");
    } else if (chance > 0.88) {
        color = new THREE.Color("#9bcf9d");
    } else {
        color = new THREE.Color(
            Math.random() > 0.5 ? "#1d663c" : "#32854c"
        );
    }

    particleData.push({
        x, y, z, color
    });
}

// Organizar partículas de baixo para cima
particleData.sort((a, b) => a.y - b.y);

const treePositions = [];
const treeColors = [];

for (const p of particleData) {
    treePositions.push(p.x, p.y, p.z);

    treeColors.push(
        p.color.r,
        p.color.g,
        p.color.b
    );
}

const treeGeometry = new THREE.BufferGeometry();

treeGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(treePositions, 3)
);

treeGeometry.setAttribute(
    "color",
    new THREE.Float32BufferAttribute(treeColors, 3)
);

treeGeometry.setDrawRange(0, 0);

const treeMaterial = new THREE.PointsMaterial({
    size: 0.055,
    vertexColors: true,
    transparent: false,
    opacity: 1,
    sizeAttenuation: true,
    depthWrite: true
});

const treeParticles = new THREE.Points(
    treeGeometry,
    treeMaterial
);

treeGroup.add(treeParticles);

// =====================================
// FITA DOURADA EM ESPIRAL
// =====================================

const ribbonPoints = [];

const turns = 5.5;

for (let i = 0; i <= 900; i++) {

    const t = i / 900;

    const y = 0.15 + t * 4.25;

    const radius =
        treeRadius * (1 - t) + 0.035;

    const angle = t * Math.PI * 2 * turns;

    ribbonPoints.push(
        new THREE.Vector3(
            Math.cos(angle) * radius * 1.04,
            y,
            Math.sin(angle) * radius * 1.04
        )
    );
}

const ribbonCurve = new THREE.CatmullRomCurve3(
    ribbonPoints
);

const ribbonGeometry = new THREE.TubeGeometry(
    ribbonCurve,
    900,
    0.018,
    5,
    false
);

const ribbonMaterial = new THREE.MeshBasicMaterial({
    color: "#f5c94e",
    transparent: true,
    opacity: 0
});

const ribbon = new THREE.Mesh(
    ribbonGeometry,
    ribbonMaterial
);

treeGroup.add(ribbon);

// =====================================
// BOLAS NATALINAS
// =====================================

const ornaments = [];

const ornamentColors = [
    "#d83240",
    "#f0c34d",
    "#e8eeee",
    "#368ac4"
];

for (let i = 0; i < 32; i++) {

    const y = THREE.MathUtils.randFloat(0.5, 4.1);

    const normalized = y / treeHeight;

    const radius =
        treeRadius * (1 - normalized) * 0.92;

    const angle = Math.random() * Math.PI * 2;

    const color = ornamentColors[
        Math.floor(Math.random() * ornamentColors.length)
    ];

    const ball = new THREE.Mesh(
        new THREE.SphereGeometry(0.055, 10, 10),
        new THREE.MeshStandardMaterial({
            color,
            metalness: 0.55,
            roughness: 0.2,
            emissive: color,
            emissiveIntensity: 0.18
        })
    );

    ball.position.set(
        Math.cos(angle) * radius,
        y,
        Math.sin(angle) * radius
    );

    // Bolas começam invisíveis
    ball.scale.setScalar(0.001);

    ornaments.push(ball);
    treeGroup.add(ball);
}

// =====================================
// ESTRELA NO TOPO
// =====================================

const starShape = new THREE.Shape();

const outerRadius = 0.23;
const innerRadius = 0.10;

for (let i = 0; i < 10; i++) {

    const angle = Math.PI / 2 + i * Math.PI / 5;

    const radius = i % 2 === 0
        ? outerRadius
        : innerRadius;

    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    if (i === 0) starShape.moveTo(x, y);
    else starShape.lineTo(x, y);
}

starShape.closePath();

const starGeometry3D = new THREE.ShapeGeometry(starShape);

const starMaterial = new THREE.MeshBasicMaterial({
    color: "#ffe18a",
    side: THREE.DoubleSide
});

const christmasStar = new THREE.Mesh(
    starGeometry3D,
    starMaterial
);

christmasStar.position.set(0, 4.85, 0);

// Estrela começa invisível
christmasStar.scale.setScalar(0.001);

treeGroup.add(christmasStar);


// =====================================
// PRESENTES
// =====================================

const gifts = [];

function createGift(x, z, color, size) {

    const gift = new THREE.Group();

    const box = new THREE.Mesh(
        new THREE.BoxGeometry(size, size * 0.8, size),
        new THREE.MeshStandardMaterial({
            color,
            roughness: 0.35,
            metalness: 0.1
        })
    );

    gift.add(box);

    // Fita vertical
    const verticalRibbon = new THREE.Mesh(
        new THREE.BoxGeometry(
            size * 0.14,
            size * 0.81,
            size * 1.01
        ),
        new THREE.MeshStandardMaterial({
            color: "#f5d36e",
            metalness: 0.5,
            roughness: 0.25
        })
    );

    gift.add(verticalRibbon);

    // Tampa
    const lid = new THREE.Mesh(
        new THREE.BoxGeometry(
            size * 1.08,
            size * 0.12,
            size * 1.08
        ),
        new THREE.MeshStandardMaterial({
            color,
            roughness: 0.3
        })
    );

    lid.position.y = size * 0.42;
    gift.add(lid);

    // Laço
    for (const side of [-1, 1]) {

        const bow = new THREE.Mesh(
            new THREE.TorusGeometry(
                size * 0.13,
                size * 0.035,
                8,
                16
            ),
            new THREE.MeshStandardMaterial({
                color: "#ffe18a",
                metalness: 0.6
            })
        );

        bow.position.set(
            side * size * 0.10,
            size * 0.55,
            0
        );

        bow.rotation.y = Math.PI / 2;

        gift.add(bow);
    }

    gift.position.set(x, size * 0.4, z);

    gifts.push(gift);
    treeGroup.add(gift);
}

createGift(-0.95, 0.45, "#bd303b", 0.62);
createGift(-0.25, 0.75, "#d5a83e", 0.55);
createGift(0.65, 0.45, "#276d48", 0.68);
createGift(1.05, -0.25, "#b52f48", 0.48);












// =====================================
// PINGUIM NATALINO 3D
// =====================================

const penguin = new THREE.Group();

const blackMaterial = new THREE.MeshStandardMaterial({
    color: "#171c24",
    roughness: 0.8
});

const whiteMaterial = new THREE.MeshStandardMaterial({
    color: "#f7f5ed",
    roughness: 0.8
});

const redMaterial = new THREE.MeshStandardMaterial({
    color: "#d83240",
    roughness: 0.5
});

const greenMaterial = new THREE.MeshStandardMaterial({
    color: "#247849",
    roughness: 0.5
});

const orangeMaterial = new THREE.MeshStandardMaterial({
    color: "#f49b32",
    roughness: 0.5
});

// Corpo
const penguinBody = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 32, 32),
    blackMaterial
);

penguinBody.scale.set(0.85, 1.15, 0.75);
penguinBody.position.y = 0.55;
penguin.add(penguinBody);

// Barriga branca
const penguinBelly = new THREE.Mesh(
    new THREE.SphereGeometry(0.38, 32, 32),
    whiteMaterial
);

penguinBelly.scale.set(0.85, 1.05, 0.35);
penguinBelly.position.set(0, 0.53, 0.27);
penguin.add(penguinBelly);

// Cabeça
const penguinHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 32, 32),
    blackMaterial
);

penguinHead.position.set(0, 1.13, 0.03);
penguin.add(penguinHead);

// Olhos
for (const side of [-1, 1]) {

    const eye = new THREE.Mesh(
        new THREE.SphereGeometry(0.075, 20, 20),
        whiteMaterial
    );

    eye.position.set(side * 0.13, 1.17, 0.33);
    penguin.add(eye);

    const pupil = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 16, 16),
        blackMaterial
    );

    pupil.position.set(side * 0.13, 1.17, 0.39);
    penguin.add(pupil);
}

// Bico
const beak = new THREE.Mesh(
    new THREE.ConeGeometry(0.105, 0.18, 5),
    orangeMaterial
);

beak.rotation.x = Math.PI / 2;
beak.position.set(0, 0.98, 0.43);
penguin.add(beak);

// Asas
for (const side of [-1, 1]) {

    const wing = new THREE.Mesh(
        new THREE.SphereGeometry(0.2, 20, 20),
        blackMaterial
    );

    wing.scale.set(0.65, 1.5, 0.65);
    wing.position.set(side * 0.39, 0.55, 0);
    wing.rotation.z = side * -0.25;

    penguin.add(wing);
}

// Pés
for (const side of [-1, 1]) {

    const foot = new THREE.Mesh(
        new THREE.SphereGeometry(0.15, 20, 20),
        orangeMaterial
    );

    foot.scale.set(1.2, 0.35, 1.5);
    foot.position.set(side * 0.17, 0.07, 0.13);

    penguin.add(foot);
}

// Cachecol
const scarf = new THREE.Mesh(
    new THREE.TorusGeometry(0.29, 0.075, 12, 40),
    redMaterial
);

scarf.rotation.x = Math.PI / 2;
scarf.position.y = 0.85;
penguin.add(scarf);

// Parte pendurada do cachecol
const scarfTail = new THREE.Mesh(
    new THREE.BoxGeometry(0.13, 0.35, 0.09),
    redMaterial
);

scarfTail.position.set(0.17, 0.65, 0.31);
scarfTail.rotation.z = -0.2;
penguin.add(scarfTail);

// Gorro verde
const santaHat = new THREE.Mesh(
    new THREE.ConeGeometry(0.25, 0.48, 32),
    greenMaterial
);

santaHat.position.set(0, 1.48, 0);
santaHat.rotation.z = -0.15;
penguin.add(santaHat);

// Borda branca do gorro
const hatRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.23, 0.055, 12, 32),
    whiteMaterial
);

hatRim.rotation.x = Math.PI / 2;
hatRim.position.y = 1.27;
penguin.add(hatRim);

// Pompom
const pompom = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 20, 20),
    whiteMaterial
);

pompom.position.set(-0.07, 1.72, 0);
penguin.add(pompom);

// Posicionamento na neve
penguin.position.set(1.48, 0, 1.18);

scene.add(penguin);





















// =====================================
// CHÃO NEVADO
// =====================================

const snowPlatform = new THREE.Mesh(
    new THREE.CylinderGeometry(2.25, 2.35, 0.18, 64),
    new THREE.MeshStandardMaterial({
        color: "#edf5f5",
        roughness: 0.85
    })
);

snowPlatform.position.y = -0.13;
scene.add(snowPlatform);

// A plataforma começa invisível
snowPlatform.scale.setScalar(0.001);




const snowBase = new THREE.Mesh(
    new THREE.CylinderGeometry(2.5, 2.5, 0.08, 64),
    new THREE.MeshStandardMaterial({
        color: "#a9c3d2",
        roughness: 0.7
    })
);

snowBase.position.y = -0.26;
scene.add(snowBase);

// A base também começa invisível
snowBase.scale.setScalar(0.001);

// =====================================
// EXPLOSÃO MÁGICA — ILHA DE NEVE
// =====================================

const burstCount = window.innerWidth < 600 ? 1800 : 3200;

const burstPositions = [];
const burstStart = [];
const burstTarget = [];

for (let i = 0; i < burstCount; i++) {

    const angle = Math.random() * Math.PI * 2;

    // Formato de estrela com cinco pontas
    const starRadius =
        1.25 +
        1.1 * Math.pow(
            (Math.cos(angle * 5) + 1) / 2,
            1.3
        );

    const distance = Math.sqrt(Math.random());

    const startX = Math.cos(angle) * starRadius * distance;
    const startZ = Math.sin(angle) * starRadius * distance;

    // Destino: superfície circular da ilha
    const targetRadius = Math.sqrt(Math.random()) * 2.15;
    const targetAngle = Math.random() * Math.PI * 2;

    const targetX = Math.cos(targetAngle) * targetRadius;
    const targetZ = Math.sin(targetAngle) * targetRadius;

    burstStart.push(startX, 0.04, startZ);
    burstTarget.push(targetX, 0.04, targetZ);

    burstPositions.push(startX, 0.04, startZ);
}

const burstGeometry = new THREE.BufferGeometry();

burstGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(burstPositions, 3)
);

const burstMaterial = new THREE.PointsMaterial({
    color: "#ffffff",
    size: 0.055,
    transparent: true,
    opacity: 1,
    depthWrite: false
});

const snowBurst = new THREE.Points(
    burstGeometry,
    burstMaterial
);

scene.add(snowBurst);





// =====================================
// NEVE CAINDO
// =====================================

const snowCount =
    window.innerWidth < 600 ? 350 : 700;

const snowPositions = [];

const snowSpeeds = [];

for (let i = 0; i < snowCount; i++) {

    snowPositions.push(
        (Math.random() - 0.5) * 11,
        Math.random() * 9,
        (Math.random() - 0.5) * 7
    );

    snowSpeeds.push(0.008 + Math.random() * 0.02);
}

const fallingSnowGeometry = new THREE.BufferGeometry();

fallingSnowGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(snowPositions, 3)
);

const fallingSnow = new THREE.Points(
    fallingSnowGeometry,
    new THREE.PointsMaterial({
        color: "#ffffff",
        size: 0.045,
        transparent: true,
        opacity: 0.8
    })
);

scene.add(fallingSnow);
fallingSnow.visible = false;

// =====================================
// ANIMAÇÃO
// =====================================

const clock = new THREE.Clock();

function animate() {

    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();






    // Animação suave do pinguim
if (elapsed > 3) {

    const penguinEntrance = THREE.MathUtils.smoothstep(
        elapsed,
        3,
        5
    );

    penguin.position.y =
        penguinEntrance * 0.04 +
        Math.sin(elapsed * 2) * 0.035;

    penguin.rotation.y =
        Math.sin(elapsed * 1.2) * 0.12;

    penguin.rotation.z =
        Math.sin(elapsed * 1.8) * 0.035;

    penguin.scale.setScalar(penguinEntrance);
}


// =====================================
// FORMAÇÃO DA ILHA DE NEVE
// =====================================

// Partículas se reúnem no centro
const gatherProgress = THREE.MathUtils.smoothstep(
    elapsed,
    0.8,
    2.8
);

const currentPositions =
    burstGeometry.attributes.position.array;

for (let i = 0; i < burstCount; i++) {

    const index = i * 3;

    currentPositions[index] = THREE.MathUtils.lerp(
        burstStart[index],
        burstTarget[index],
        gatherProgress
    );

    currentPositions[index + 2] = THREE.MathUtils.lerp(
        burstStart[index + 2],
        burstTarget[index + 2],
        gatherProgress
    );
}

burstGeometry.attributes.position.needsUpdate = true;

// Partículas desaparecem depois de se reunir
burstMaterial.opacity =
    1 - THREE.MathUtils.smoothstep(elapsed, 2.0, 3.0);

// Ilha de neve aparece
const islandProgress = THREE.MathUtils.smoothstep(
    elapsed,
    2.0,
    3.2
);

const islandScale = Math.max(0.001, islandProgress);

snowPlatform.scale.setScalar(islandScale);
snowBase.scale.setScalar(islandScale);

// Neve começa a cair normalmente
if (elapsed >= 3.0) {
    fallingSnow.visible = true;
}

if (elapsed >= 3.0) {
    snowBurst.visible = false;
}
   


if (
    elapsed > 13 &&
    yearSelection.hidden &&
    letterPanel.hidden &&
    messageWall.hidden &&
    accessPanel.hidden
) {
    yearSelection.hidden = false;
}



    // Árvore sobe de baixo para cima
    const formation = Math.min(elapsed / 7, 1);

    const visibleParticles = Math.floor(
        particleCount * formation
    );

    treeGeometry.setDrawRange(
        0,
        visibleParticles
    );

    // Fita aparece depois da formação
    ribbonMaterial.opacity = THREE.MathUtils.smoothstep(
        elapsed,
        7,
        10
    );



    // =====================================
// ANIMAÇÃO DE CORES DA FITA
// =====================================

const rainbowHue = (elapsed * 0.22) % 1;

ribbonMaterial.color.setHSL(
    rainbowHue,
    0.95,
    0.58
);

    // Presentes aparecem depois da fita
    const giftProgress = THREE.MathUtils.smoothstep(
        elapsed,
        9,
        11
    );

    gifts.forEach((gift, index) => {

        const delay = index * 0.15;

        const progress = THREE.MathUtils.smoothstep(
            elapsed,
            9 + delay,
            11 + delay
        );

        gift.scale.setScalar(progress);
    });

    // Rotação tridimensional
    treeGroup.rotation.y = elapsed * 0.18;

    // Estrela aparece no final
const starProgress = THREE.MathUtils.smoothstep(
    elapsed,
    12,
    14
);

const beat = Math.pow(
    Math.max(0, Math.sin(elapsed * 3.2)),
    12
);

const starScale = starProgress * (1 + beat * 0.28);

christmasStar.scale.set(
    starScale,
    starScale,
    starScale
);
    // Bolas aparecem depois da formação da árvore
const ornamentProgress = THREE.MathUtils.smoothstep(
    elapsed,
    10,
    12
);

ornaments.forEach((ball, index) => {

    const pulse =
        1 + Math.sin(elapsed * 3 + index) * 0.12;

    ball.scale.setScalar(
        Math.max(0.001, ornamentProgress * pulse)
    );
});

    // Neve caindo
    const positions =
        fallingSnowGeometry.attributes.position.array;

    for (let i = 0; i < snowCount; i++) {

        const index = i * 3;

        positions[index + 1] -= snowSpeeds[i];

        positions[index] += Math.sin(
            elapsed + i
        ) * 0.001;

        if (positions[index + 1] < -1) {
            positions[index + 1] = 8;
        }
    }

    fallingSnowGeometry.attributes.position.needsUpdate = true;

    // Fundo com movimento sutil
    backgroundStars.rotation.y = elapsed * 0.003;

    renderer.render(scene, camera);
}

// =====================================
// REDIMENSIONAMENTO
// =====================================

window.addEventListener("resize", () => {

    camera.aspect =
        window.innerWidth / window.innerHeight;

    camera.updateProjectionMatrix();

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 1.5)
    );
});




// ==========================================
// IFAM CHRISTMAS — SISTEMA DE CARTAS
// ==========================================

const yearSelection = document.getElementById("yearSelection");
const messageWall = document.getElementById("messageWall");

const accessPanel = document.getElementById("accessPanel");
const accessTitle = document.getElementById("accessTitle");
const accessForm = document.getElementById("accessForm");
const accessCode = document.getElementById("accessCode");
const accessError = document.getElementById("accessError");
const accessBackButton = document.getElementById("accessBackButton");


const letterPanel = document.getElementById("letterPanel");

const letterTitle = document.getElementById("letterTitle");
const letterMessage = document.getElementById("letterMessage");

    const letterMusic = document.getElementById("letterMusic");
    const mainMusicToggle = document.getElementById("mainMusicToggle");
    const mainMusicPlayer = document.getElementById("mainMusicPlayer");

    if (mainMusicToggle && mainMusicPlayer) {
        mainMusicToggle.addEventListener("click", () => {

            // Se o player estiver aberto, fecha a música
            if (!mainMusicPlayer.hidden) {
                mainMusicPlayer.innerHTML = "";
                mainMusicPlayer.hidden = true;
                mainMusicToggle.textContent = "▶ TOCAR MÚSICA DE NATAL";
                return;
            }

            // Carrega a música do Spotify
            mainMusicPlayer.innerHTML = `
                <iframe
                    src="https://open.spotify.com/embed/track/1Vvgia5C2jZZ6h1xQSZcZJ?utm_source=generator"
                    width="100%"
                    height="152"
                    frameborder="0"
                    allow="autoplay; encrypted-media; picture-in-picture; web-share"
                    allowfullscreen>
                </iframe>
            `;

            mainMusicPlayer.hidden = false;
            mainMusicToggle.textContent = "✕ FECHAR MÚSICA";
        });
    }
    const musicTitle = document.getElementById("musicTitle");
    const musicPlayer = document.getElementById("musicPlayer");
    const musicToggle = document.getElementById("musicToggle");

    const backButton = document.getElementById("backButton");

    const yearCards = document.querySelectorAll(".year-card");

    // ==========================================
    // MENSAGENS OFICIAIS
    // ==========================================

    
const messages = {
  1: [
    {
      title: "O começo de uma nova história",
      text: "Todo começo traz consigo descobertas, expectativas e um pouco de ansiedade. O primeiro ano foi uma oportunidade de conhecer novas pessoas, explorar novos caminhos e descobrir tudo o que o IFAM tem a oferecer. Cada aula, amizade e experiência fez parte dessa caminhada. Que vocês guardem com carinho tudo o que viveram e continuem construindo histórias incríveis. Feliz Natal!"
    },
    {
      title: "Novas amizades, grandes lembranças",
      text: "Entre novas salas, rostos desconhecidos, trabalhos e momentos de descontração, muitas histórias começaram a ser construídas. Talvez algumas amizades tenham surgido sem que vocês percebessem, e talvez alguns dos melhores momentos tenham acontecido justamente nos dias mais simples. Que essa primeira etapa seja apenas o início de muitas conquistas. Boas festas!"
    },
    {
      title: "Ainda há muito pela frente",
      text: "O primeiro ano é apenas uma parte de uma jornada cheia de possibilidades. Ainda existem desafios para enfrentar, conhecimentos para descobrir e momentos especiais esperando por vocês. Aproveitem cada oportunidade, valorizem as pessoas que caminham ao lado de vocês e nunca deixem de acreditar no próprio potencial. O melhor ainda está por vir!"
    }
  ],

  2: [
    {
      title: "Tudo o que construímos até aqui",
      text: "O segundo ano chega trazendo histórias que antes nem imaginávamos viver. Já não somos os mesmos do início dessa caminhada: aprendemos, mudamos, enfrentamos dificuldades e construímos lembranças que fazem parte da nossa história. Cada desafio superado representa um passo a mais nessa jornada. Que vocês tenham orgulho de tudo o que conquistaram até aqui. Feliz Natal!"
    },
    {
      title: "Entre desafios e conquistas",
      text: "Nem todos os dias foram fáceis. Houve trabalhos, provas, responsabilidades e momentos em que tudo parecia acontecer ao mesmo tempo. Mas também houve risadas, amizades, descobertas e pequenas conquistas que fizeram tudo valer a pena. Cada experiência ajudou a construir quem vocês são hoje. Que nunca falte coragem para continuar e motivos para celebrar."
    },
    {
      title: "A jornada continua",
      text: "O caminho ainda não terminou, mas já existe muita coisa para recordar. As experiências vividas até aqui mostram o quanto vocês cresceram e o quanto ainda podem conquistar. Que o próximo ano seja repleto de oportunidades, novos aprendizados e momentos que mereçam ser lembrados. Continuem seguindo em frente, porque ainda há muita história para escrever!"
    }
  ],

  3: [
    {
      title: "Tudo o que vivemos",
      text: "Ao longo dessa caminhada, foram muitos momentos que fizeram parte da nossa história: as conversas nos corredores, as brincadeiras durante as aulas, os trabalhos, as dificuldades e as amizades que surgiram pelo caminho. Talvez algumas dessas lembranças pareçam simples agora, mas, com o tempo, serão justamente elas que farão mais falta. Cada pessoa, cada experiência e cada detalhe ajudou a tornar essa trajetória única. Algumas fases terminam, mas as histórias que construímos continuam fazendo parte de nós."
    },
    {
      title: "O último capítulo",
      text: "É estranho pensar que uma rotina que parecia tão comum está chegando ao fim. As salas de aula, os professores, os colegas e até os dias mais cansativos logo farão parte das lembranças de uma etapa que não voltará da mesma maneira. Foram anos de aprendizado, mudanças, desafios e momentos inesquecíveis. Agora, novos caminhos começam a surgir, trazendo oportunidades e também incertezas. Este não é o fim das suas histórias. É apenas o encerramento de um capítulo."
    },
    {
      title: "O mundo espera por vocês",
      text: "Chegar até aqui significa muito mais do que concluir uma etapa escolar. Significa carregar experiências, conhecimentos, amizades e aprendizados que acompanharão vocês por muitos anos. O futuro pode parecer incerto, mas também está cheio de possibilidades. Que cada um tenha coragem para buscar seus sonhos, descobrir novos caminhos e aproveitar as oportunidades que surgirem. Vão em frente. Existem muitos horizontes esperando para serem descobertos."
    }
  ]
};



// ==========================================
// ESCOLHER UMA MENSAGEM
// ==========================================


function openLetterMusic(year) {

    delete musicPlayer.dataset.playlistId;
    delete musicPlayer.dataset.videoId;

    musicPlayer.innerHTML = "";
    musicPlayer.hidden = true;

    musicToggle.textContent = "▶ Ouvir trilha sonora";

    if (year === 1) {

        letterMusic.hidden = false;
        musicTitle.textContent = "Trilha sonora — 1º ano";
        musicPlayer.dataset.playlistId = "6yYK4utF71qnE0WyRY1P3J";

    } else if (year === 2) {

        letterMusic.hidden = false;
        musicTitle.textContent = "Trilha sonora — 2º ano";
        musicPlayer.dataset.playlistId = "3QH5RRkLFhDrlNA5xfG6pb";

    } else if (year === 3) {

        letterMusic.hidden = false;
        musicTitle.textContent = "The First I Love You — Kyle Dixon & Michael Stein";
        musicPlayer.dataset.playlistId = "3OSDiFAYsdHPMWdnOxguTD";

    } else {

        letterMusic.hidden = true;
    }
}



musicToggle.addEventListener("click", () => {

    // Se o player já estiver aberto, fecha e interrompe a música
    if (!musicPlayer.hidden) {

        musicPlayer.innerHTML = "";
        musicPlayer.hidden = true;
        musicToggle.textContent = "▶ Ouvir trilha sonora";

        return;
    }

    const mediaId = musicPlayer.dataset.playlistId || musicPlayer.dataset.videoId;
    const mediaType = musicPlayer.dataset.playlistId ? "playlist" : "track";    
    

if (!mediaId) return;

    

    // Carrega a música somente após o clique
    musicPlayer.innerHTML = `
        <iframe
            width="100%"
            height="152"
            src="https://open.spotify.com/embed/${mediaType}/${mediaId}?utm_source=generator"
            title="Trilha sonora"
            frameborder="0"
            allow="autoplay; encrypted-media; picture-in-picture; web-share"
            allowfullscreen>
        </iframe>
    `;

    musicPlayer.hidden = false;
    musicToggle.textContent = "✕ Fechar player";

});







function openLetter(year) {

    const options = messages[year];

    const selectedMessage = options[
        Math.floor(Math.random() * options.length)
    ];

    letterTitle.textContent = selectedMessage.title;
    letterMessage.textContent = selectedMessage.text;

    yearSelection.hidden = true;
    letterPanel.hidden = false;
}


// ==========================================
// EVENTOS DOS CARTÕES
// ==========================================

yearCards.forEach(card => {
    card.addEventListener("click", () => {
        console.log("CLIQUE NA TURMA DETECTADO");
             

        selectedYear = Number(card.dataset.year);

        openLetterMusic(selectedYear);

        yearSelection.hidden = true;
        accessPanel.hidden = false;

        console.log("Painel de acesso:", accessPanel.hidden);
    });
});

// ==========================================
// LOGIN DA TURMA
// ==========================================

accessForm.addEventListener("submit", async (event) => {

    event.preventDefault();

    const code = accessCode.value.trim();

    if (!selectedYear || !code) {
        accessError.textContent = "Informe o código de acesso.";
        return;
    }

    try {

        accessError.textContent = "Verificando acesso...";

        await signOut(auth);

        const email = `turma${selectedYear}@ifam.local`;

        await signInWithEmailAndPassword(auth, email, code);

        currentYear = selectedYear;

        accessError.textContent = "";

        accessPanel.hidden = true;

             

        // Carrega somente as mensagens da turma autenticada.
        startMessagesListener(currentYear);

        accessPanel.hidden = true;
        openLetter(currentYear);

    } catch (error) {

        console.error("Erro no acesso:", error);

        accessError.textContent =
            "Código incorreto. Confira o código da sua turma.";

    }

});



// ==========================================
// VOLTAR DA TELA DE ACESSO
// ==========================================

accessBackButton.addEventListener("click", () => {

    accessPanel.removeAttribute("style");

    musicPlayer.innerHTML = "";
    musicPlayer.hidden = true;
    letterMusic.hidden = true;

    accessPanel.hidden = true;
    yearSelection.hidden = false;

    

    accessCode.value = "";
    accessError.textContent = "";

    selectedYear = null;

});


// ==========================================
// VOLTAR À SELEÇÃO
// ==========================================

backButton.addEventListener("click", async () => {

    try {  

        musicPlayer.innerHTML = "";
        letterMusic.hidden = true;

        await signOut(auth);

        currentYear = null;
        selectedYear = null;

        letterPanel.hidden = true;
        yearSelection.hidden = false;

        if (messagesListener) {
            messagesListener();
            messagesListener = null;
        }

    } catch (error) {
        console.error("Erro ao sair da turma:", error);
    }

});



// ==========================================
// IFAM CHRISTMAS — NAVEGAÇÃO DO MURAL
// ==========================================

const wallButton = document.getElementById("wallButton");

const wallBackButton = document.getElementById("wallBackButton");

const messageText = document.getElementById("messageText");

// ABRIR MURAL
wallButton.addEventListener("click", () => {
    
    letterPanel.hidden = true;
    messageWall.hidden = false;

});

// VOLTAR À CARTA
wallBackButton.addEventListener("click", () => {

    messageWall.hidden = true;
    letterPanel.hidden = false;

    

});

// CONTADOR DE CARACTERES
const characterCounter = document.querySelector(".character-counter");

messageText.addEventListener("input", () => {

    const remaining = 300 - messageText.value.length;

    characterCounter.textContent =
        `${remaining} caracteres restantes`;

});




 
 
// ==========================================
// FIREBASE — MURAL DE MENSAGENS
// ==========================================

const messageForm = document.getElementById("messageForm");
const nicknameInput = document.getElementById("nickname");
const messagesList = document.getElementById("messagesList");

    
// ==========================================
// CARREGAR MENSAGENS DA TURMA AUTENTICADA
// ==========================================

function startMessagesListener(year) {

    // Encerra a consulta anterior, se existir.
    if (messagesListener) {
        messagesListener();
        messagesListener = null;
    }

    const approvedMessagesQuery = query(
        collection(db, "messages"),
        where("status", "==", "approved"),
        where("turma", "==", year)
    );

    messagesListener = onSnapshot(approvedMessagesQuery, (snapshot) => {

        messagesList.innerHTML = "";

        if (snapshot.empty) {
            messagesList.innerHTML =
                '<p class="empty-wall">Ainda não há mensagens aprovadas.</p>';
            return;
        }

        snapshot.forEach((documentSnapshot) => {

            const data = documentSnapshot.data();

            const messageCard = document.createElement("div");
            messageCard.classList.add("message-card");

            const author = document.createElement("strong");
            author.textContent = data.nickname;

            const content = document.createElement("p");
            content.textContent = data.message;

            const status = document.createElement("small");
            status.textContent = "Mensagem publicada";

            messageCard.appendChild(author);
            messageCard.appendChild(content);
            messageCard.appendChild(status);

            messagesList.appendChild(messageCard);

        });

    }, (error) => {
        console.error("Erro ao carregar mensagens:", error);
    });

}

    // ==========================================
    // ENVIAR MENSAGEM PARA O FIRESTORE
    // ==========================================

    messageForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const nickname = nicknameInput.value.trim();
        const message = messageText.value.trim();

        if (!nickname || !message) {
            alert("Preencha seu apelido e sua mensagem.");
            return;
        }

        try {

                console.log("ESTADO DO ENVIO:", {
                autenticado: !!auth.currentUser,
                turma: currentYear
            });

             console.log("SESSÃO ATUAL:", {
    usuario: auth.currentUser?.email ?? "NULL",
    currentYear: currentYear,
    selectedYear: selectedYear
});


            if (!auth.currentUser || !currentYear) {
    alert("Você precisa entrar na sua turma antes de enviar uma mensagem.");
    return;
}

await addDoc(collection(db, "messages"), {
    nickname: nickname,
    message: message,
    status: "pending",
    turma: currentYear
});

            messageForm.reset();
            characterCounter.textContent = "Até 300 caracteres.";

            alert("Mensagem recebida! Ela será exibida após a aprovação.");

        } catch (error) {
            console.error("Erro ao enviar mensagem:", error);
            alert("Não foi possível enviar sua mensagem. Tente novamente.");
        }
    });







// =====================================
// JANELA DE CRÉDITOS
// =====================================

const creditsButton = document.getElementById("creditsButton");
const creditsModal = document.getElementById("creditsModal");
const closeCredits = document.getElementById("closeCredits");

// Abrir créditos
if (creditsButton && creditsModal) {
    creditsButton.addEventListener("click", () => {
        creditsModal.hidden = false;
    });

    // Fechar pelo botão X
    if (closeCredits) {
        closeCredits.addEventListener("click", () => {
            creditsModal.hidden = true;
        });
    }

    // Fechar clicando fora da janela
    creditsModal.addEventListener("click", (event) => {
        if (event.target === creditsModal) {
            creditsModal.hidden = true;
        }
    });
}








animate();