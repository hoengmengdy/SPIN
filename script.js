// chance = ឱកាសឈ្នះជាភាគរយ (បូកសរុបគួរស្មើ 100)
// chance: 0 = បង្ហាញលើកង់ តែមិនអាចឈ្នះបានទេ
const options = [{
        text: "កក់សក់ស្ពៃ  1កញ្ចប់ ",
        img: "img/Pouch-spout-shampoo-35ml.png",
        chance: 25
    },
    {
        text: "ដុសខ្លួនស្ពៃរំដួល  1កញ្ចប់  ",
        img: "img/Pouch-spout-60ml-Rumdoul-Cabbage.png",
        chance: 25
    },
    {
        text: "លាងចានម្នាស់ 1ដប",
        img: "img/mockup.png",
        chance: 25
    },
    {
        text: "កក់សក់ ឬ ដុសខ្លួន 1កញ្ចប់ ",
        img: "img/POUCH-refill-720ml-Mint-Cabbage.png",
        chance: 0
    },
    {
        text: "លាងចានក្រូចសើច 1ដប",
        img: "img/WPS Photo(2).png",
        chance: 25
    }
];

// ពណ៌ផ្នែកកង់ (មួយពណ៌ក្នុងមួយរង្វាន់) - រង្វាន់ធំប្រើពណ៌មាស
// [ពណ៌ខាងក្នុង, ពណ៌គែម, ពណ៌អក្សរ]
const colors = [
    ["#ffffff", "#fff6d6", "#0b5d2b"],
    ["#18a33f", "#0a6b26", "#ffffff"],
    ["#ffffff", "#fff6d6", "#0b5d2b"],
    ["#ffe27a", "#f2b51d", "#5a3500"],
    ["#18a33f", "#0a6b26", "#ffffff"]
];

const FONT_FAMILY = '"Kantumruy Pro", sans-serif';
const SIZE = 400; // ទំហំគូរ
const PIXEL_RATIO = 2.5; // ឱ្យរូបច្បាស់លើអេក្រង់ទូរស័ព្ទ

const canvas = document.getElementById("wheel");
const ctx = canvas.getContext("2d");

canvas.width = SIZE * PIXEL_RATIO;
canvas.height = SIZE * PIXEL_RATIO;
ctx.scale(PIXEL_RATIO, PIXEL_RATIO);

const center = SIZE / 2;
const radius = SIZE / 2;
const arc = (Math.PI * 2) / options.length;

function loadImage(src) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });
}

// គូររូបក្នុងប្រអប់ ដោយមិនឱ្យខូចទម្រង់
function drawImageContained(img, x, y, boxSize) {
    const scale = Math.min(boxSize / img.width, boxSize / img.height);
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, x - w / 2, y - h / 2, w, h);
}

// ឈ្មោះរង្វាន់ជាអក្សរ HTML (មិនគូរលើ canvas ទេ ព្រោះ iPhone បង្ហាញខុសកន្លែង)
const rotor = document.getElementById("wheelRotor");

options.forEach((item, i) => {
    const label = document.createElement("div");
    label.className = "wheel-label";
    label.textContent = item.text.trim();
    label.style.setProperty("--label-angle", `${(i + 0.5) * 360 / options.length}deg`);
    label.style.setProperty("--label-color", colors[i][2]);
    if (colors[i][2] === "#ffffff") {
        label.style.setProperty("--label-shadow", "0 1px 2px rgba(0, 0, 0, 0.35)");
    }
    rotor.appendChild(label);
});

// អំពូលភ្លើងជុំវិញគែមកង់
const wheelContainer = document.getElementById("wheelContainer");
const rim = document.getElementById("wheelRim");
const BULB_COUNT = 20;

for (let i = 0; i < BULB_COUNT; i++) {
    const bulb = document.createElement("span");
    bulb.className = "bulb";
    bulb.style.setProperty("--a", `${i * 360 / BULB_COUNT}deg`);
    rim.prepend(bulb);
}

// ផ្កាយភ្លឺៗអណ្ដែតលើផ្ទៃខាងក្រោយ
const sparkles = document.querySelector(".sparkles");

for (let i = 0; i < 24; i++) {
    const dot = document.createElement("span");
    dot.style.left = `${Math.random() * 100}%`;
    dot.style.setProperty("--s", `${4 + Math.random() * 8}px`);
    dot.style.setProperty("--d", `${7 + Math.random() * 8}s`);
    dot.style.setProperty("--delay", `${-Math.random() * 15}s`);
    sparkles.appendChild(dot);
}

// ទំហំអក្សរតាមទំហំកង់
function updateWheelSize() {
    rotor.style.setProperty("--wheel-size", `${rotor.clientWidth}px`);
    rim.style.setProperty("--wheel-outer", `${rim.clientWidth}px`);
}

updateWheelSize();

if (window.ResizeObserver) {
    new ResizeObserver(updateWheelSize).observe(rotor);
} else {
    window.addEventListener("resize", updateWheelSize);
}

function drawWheel(images = []) {
    ctx.clearRect(0, 0, SIZE, SIZE);

    options.forEach((item, i) => {
        const start = i * arc - Math.PI / 2;

        // គូរផ្នែកកង់
        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.arc(center, center, radius, start, start + arc);
        ctx.closePath();

        const fill = ctx.createRadialGradient(center, center, HUB_RADIUS, center, center, radius);
        fill.addColorStop(0, colors[i][0]);
        fill.addColorStop(1, colors[i][1]);
        ctx.fillStyle = fill;
        ctx.fill();

        ctx.strokeStyle = "#f7c948";
        ctx.lineWidth = 3;
        ctx.stroke();

        // បង្វិលទៅកណ្ដាលផ្នែក - ផ្នែកខាងលើរូបបែរទៅគែមកង់
        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(start + arc / 2 + Math.PI / 2);

        // រូបរង្វាន់
        if (images[i]) {
            drawImageContained(images[i], 0, -radius * 0.46, 72);
        }

        ctx.restore();
    });

    drawCenterCircle();
}

// គូររង្វង់កណ្ដាល ជាមួយឡូហ្គោ
const HUB_RADIUS = 48;
const LOGO_CROP = { x: 95, y: 85, w: 1050, h: 600 }; // កាត់គែមសរបស់ Logo.png
let logoImg = null;

function drawCenterCircle() {
    ctx.beginPath();
    ctx.arc(center, center, HUB_RADIUS, 0, Math.PI * 2);

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
    ctx.shadowBlur = 10;
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.restore();

    const ring = ctx.createLinearGradient(center - HUB_RADIUS, center - HUB_RADIUS, center + HUB_RADIUS, center + HUB_RADIUS);
    ring.addColorStop(0, "#fff3b0");
    ring.addColorStop(0.5, "#f7c948");
    ring.addColorStop(1, "#b07507");
    ctx.lineWidth = 6;
    ctx.strokeStyle = ring;
    ctx.stroke();

    if (logoImg) {
        const w = HUB_RADIUS * 1.72;
        const h = w * LOGO_CROP.h / LOGO_CROP.w;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(
            logoImg,
            LOGO_CROP.x, LOGO_CROP.y, LOGO_CROP.w, LOGO_CROP.h,
            center - w / 2, center - h / 2, w, h
        );
        return;
    }

    // បើឡូហ្គោមិនទាន់ផ្ទុក ឬផ្ទុកមិនបាន
    ctx.fillStyle = "#0b5d2b";
    ctx.font = `700 24px ${FONT_FAMILY}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("LSV", center, center);
}

// គូរភ្លាមៗ រួចគូរម្ដងទៀតពេលរូបផ្ទុករួច
drawWheel();

Promise.all([
    Promise.all(options.map((item) => loadImage(item.img))),
    loadImage("Logo.png")
]).then(([images, logo]) => {
    logoImg = logo;
    drawWheel(images);
});

let spinning = false;
let hasPlayed = false;
let rotation = 0;

// ជ្រើសរង្វាន់តាមឱកាស (chance) របស់វា
function pickWinnerIndex() {
    const total = options.reduce((sum, item) => sum + item.chance, 0);
    let roll = Math.random() * total;

    for (let i = 0; i < options.length; i++) {
        roll -= options[i].chance;
        if (roll < 0) {
            return i;
        }
    }

    return options.length - 1;
}

function spin() {
    if (spinning || hasPlayed) {
        return;
    }

    spinning = true;

    const spinBtn = document.getElementById("spinBtn");

    spinBtn.disabled = true;
    spinBtn.innerHTML =
        '<span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>កំពុងបង្វិល...';

    const winnerIndex = pickWinnerIndex();

    const slice = 360 / options.length;
    const targetAngle = winnerIndex * slice + slice / 2;
    const finalRotation = 360 - targetAngle;

    rotation = 3600 + finalRotation;

    wheelContainer.classList.add("is-spinning");
    rotor.style.transition = "transform 5s cubic-bezier(0.15, 0.6, 0.2, 1)";
    rotor.style.transform = `rotate(${rotation}deg)`;

    setTimeout(() => {
        const prize = options[winnerIndex];

        const result = document.getElementById("result");
        result.innerHTML =
            `🎉 អបអរសាទរ! អ្នកទទួលបាន<br><b>${prize.text}</b>`;
        result.classList.remove("d-none");

        const winnerImg = document.getElementById("winnerImg");
        winnerImg.src = prize.img;
        winnerImg.alt = prize.text;

        document.getElementById("winnerText").innerHTML =
            `អ្នកទទួលបាន<br>${prize.text}`;

        wheelContainer.classList.remove("is-spinning");
        launchConfetti();

        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("winnerPopup")
        ).show();

        spinning = false;
        hasPlayed = true;

        spinBtn.classList.add("d-none"); // ប្រអប់លទ្ធផលជំនួសប៊ូតុង
    }, 5000);
}

document.getElementById("spinBtn").addEventListener("click", spin);

// ក្រដាសពណ៌ធ្លាក់ពេលឈ្នះ
function launchConfetti() {
    const palette = ["#f7c948", "#18a33f", "#e11d2e", "#ffffff", "#fff3b0", "#0a7d28"];

    for (let i = 0; i < 120; i++) {
        const piece = document.createElement("span");
        piece.className = "confetti";
        piece.style.left = `${Math.random() * 100}vw`;
        piece.style.background = palette[i % palette.length];
        piece.style.animationDelay = `${Math.random() * 0.6}s`;
        piece.style.setProperty("--fall", `${2.4 + Math.random() * 2}s`);
        piece.style.setProperty("--drift", `${(Math.random() - 0.5) * 200}px`);
        piece.style.setProperty("--spin", `${(Math.random() - 0.5) * 1440}deg`);
        if (Math.random() > 0.5) {
            piece.style.borderRadius = "50%";
            piece.style.height = "9px";
        }
        piece.addEventListener("animationend", () => piece.remove());
        document.body.appendChild(piece);
    }
}
