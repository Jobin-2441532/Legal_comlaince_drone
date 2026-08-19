const fs = require('fs');

let css = fs.readFileSync('style.css', 'utf8');
let engineJs = fs.readFileSync('coworker_files/engine.js', 'utf8');
let appJs = fs.readFileSync('coworker_files/app.js', 'utf8');

// --- 1. Update CSS ---
css += `
/* =======================================================
   MAP MODE OVERRIDES & NEW RENDERINGS
   ======================================================= */
.grid-wrapper.map-mode {
    border-radius: 8px;
    overflow: hidden;
    box-shadow: 0 0 20px rgba(0,0,0,0.5), inset 0 0 10px rgba(0,0,0,0.5);
}
.grid-wrapper.map-mode .grid-container {
    background: transparent;
    z-index: 2;
}
.map-svg {
    position: absolute;
    top: 0; left: 0;
    width: 100%; height: 100%;
    z-index: 0;
    background: #f2efe9;
    display: none;
    pointer-events: none;
}
.grid-wrapper.map-mode .map-svg {
    display: block;
}
.grid-wrapper.map-mode .cell {
    background: transparent;
    border: 1px solid rgba(0,0,0,0.10);
    color: transparent; /* hides original text */
}

/* Translucent compliance overlays */
.grid-wrapper.map-mode .cell.type-SensitiveZone {
    background: rgba(255,180,60,0.30);
    border: 1px solid rgba(255,180,60,0.5);
}
.grid-wrapper.map-mode .cell.type-NoFlyZone {
    background: repeating-linear-gradient(45deg, rgba(220,60,60,0.38), rgba(220,60,60,0.38) 10px, rgba(220,60,60,0.1) 10px, rgba(220,60,60,0.1) 20px);
    border: 1px solid rgba(220,60,60,0.5);
}
.grid-wrapper.map-mode .cell.type-BufferZone {
    background: rgba(255,140,50,0.22);
    border: 1px dotted rgba(255,140,50,0.6);
}
.grid-wrapper.map-mode .cell.type-PrivateProperty {
    background: rgba(150,90,200,0.25);
    border: 1px solid rgba(150,90,200,0.5);
}

.cell-content {
    display: none;
    position: absolute;
    top: 0; left: 0; right: 0; bottom: 0;
    flex-direction: column;
    justify-content: center;
    padding: 2px;
}
.grid-wrapper.map-mode .cell-content {
    display: flex;
}
.cell-zid {
    position: absolute;
    top: 2px; left: 2px;
    font-size: 0.65rem;
    color: rgba(92, 88, 82, 0.4);
    font-weight: bold;
}
.cell-name {
    font-size: 0.65rem;
    color: #5c5852;
    text-align: center;
    line-height: 1.1;
    font-weight: bold;
    text-shadow: 1px 1px 0px rgba(255,255,255,0.7), -1px -1px 0px rgba(255,255,255,0.7);
    margin-bottom: 2px;
}
.cell-icon {
    font-size: 1.1rem;
    text-align: center;
    filter: drop-shadow(0 2px 2px rgba(0,0,0,0.2));
}

.cell-tooltip {
    display: none;
    position: absolute;
    bottom: 100%; left: 50%;
    transform: translateX(-50%);
    background: rgba(0,0,0,0.85);
    color: #fff;
    padding: 4px 8px;
    border-radius: 4px;
    font-size: 0.7rem;
    white-space: nowrap;
    z-index: 100;
    pointer-events: none;
    box-shadow: 0 4px 10px rgba(0,0,0,0.3);
}
.grid-wrapper.map-mode .cell:hover .cell-tooltip {
    display: block;
}

/* Denied flash override */
.grid-wrapper.map-mode .cell.denied::before {
    text-shadow: 0 0 10px rgba(255,255,255,0.8);
    color: #cc0000;
}

/* Drone Override */
.grid-wrapper.map-mode .drone-marker {
    background: #58a6ff;
    box-shadow: 0 5px 15px rgba(0,0,0,0.5);
    border: 2px solid #fff;
}
.grid-wrapper.map-mode .drone-marker::after {
    content: '';
    position: absolute;
    top: -4px; left: -4px; right: -4px; bottom: -4px;
    border: 2px dashed rgba(255,255,255,0.8);
    border-radius: 50%;
    animation: spin 2s linear infinite;
}
@keyframes spin { 100% { transform: rotate(360deg); } }
`;

// --- 2. Update APP JS ---

// We need to inject ZONE_NAMES, cellToLatLng, SVG generation, and the render loop modification.
const injectedData = `
const ZONE_NAMES = [
    ["Doddaballapur Rd", "Rajanukunte", "Bettahalasur", "Chikkajala", "Bagalur Cross", "Devanahalli", "Kempegowda Intl", "Budigere Cross"],
    ["Hesaraghatta", "Madanayakanahalli", "Chikkabanavara", "Yelahanka AFS", "Jakkur North", "Bagalur", "Devanahalli Rd", "Sulibele Rd"],
    ["Tavarekere", "Nelamangala Rd", "Vidyaranyapura", "Yelahanka", "Jakkur Aerodrome", "Kannuru", "Hennur–Bagalur Rd", "Bidarahalli"],
    ["Machohalli", "Peenya Industrial", "Yeshwanthpur", "Hebbal", "Nagawara", "Horamavu", "KR Puram North", "Medahalli"],
    ["Sunkadakatte", "Nandini Layout", "Malleshwaram", "Shivajinagar", "Indiranagar", "KR Puram", "Hoodi", "Whitefield"],
    ["Kengeri North", "Nagarbhavi", "Vijayanagar", "Basavanagudi", "Old Airport Rd", "HAL Airport", "Marathahalli", "Varthur"],
    ["Kengeri", "RR Nagar", "Banashankari", "JP Nagar", "BTM Layout", "HSR Layout", "Bellandur", "Kadubeesanahalli"],
    ["Kumbalgodu", "Thalaghattapura", "Kanakapura Rd", "Konanakunte", "Hulimavu", "Electronic City", "Chandapura", "Sarjapur"]
];

function cellToLatLng(row, col) {
    const latStart = 13.22, latEnd = 12.83;
    const lngStart = 77.45, lngEnd = 77.78;
    const lat = latStart + (latEnd - latStart) * (row / 7);
    const lng = lngStart + (lngEnd - lngStart) * (col / 7);
    return \`\${lat.toFixed(4)}° N, \${lng.toFixed(4)}° E\`;
}

function pseudoHash(r, c, i) {
    let h = Math.imul(r ^ (c << 5) ^ i, 2654435761);
    return (h ^ (h >>> 16)) >>> 0;
}

// Generate the SVG Map
let svgHTML = '<svg class="map-svg" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg">';
// Base Land is CSS background. Add minor roads:
for (let r=0; r<8; r++) {
    for (let c=0; c<8; c++) {
        let xOff = c*100; let yOff = r*100;
        let numLines = 3 + (pseudoHash(r,c,0) % 4);
        // Denser in rows 3-6 cols 2-6
        if (r>=3 && r<=6 && c>=2 && c<=6) numLines += 3;
        for (let i=0; i<numLines; i++) {
            let x1 = xOff + (pseudoHash(r,c,i*4+1) % 100);
            let y1 = yOff + (pseudoHash(r,c,i*4+2) % 100);
            let x2 = xOff + (pseudoHash(r,c,i*4+3) % 100);
            let y2 = yOff + (pseudoHash(r,c,i*4+4) % 100);
            svgHTML += \`<line x1="\${x1}" y1="\${y1}" x2="\${x2}" y2="\${y2}" stroke="#e0dcd4" stroke-width="2.5" />\`;
            svgHTML += \`<line x1="\${x1}" y1="\${y1}" x2="\${x2}" y2="\${y2}" stroke="#ffffff" stroke-width="1.5" />\`;
        }
    }
}
// Parks
const parks = [
    "330,430 380,420 390,480 340,490", // Cubbon
    "330,530 380,520 390,580 340,590", // Lalbagh
    "320,720 480,710 490,790 310,790", // Bannerghatta
    "120,720 180,710 190,780 130,790", // Turahalli
    "620,20 680,10 690,80 630,90"      // Greenbelt
];
parks.forEach(p => svgHTML += \`<polygon points="\${p}" fill="#c5e6c0" />\`);
// Water
const lakes = [
    "320,320 380,330 390,380 340,390", // Hebbal
    "420,330 480,310 490,360 430,380", // Nagawara
    "380,450 420,440 440,480 390,490", // Ulsoor
    "620,620 690,610 680,680 610,690", // Bellandur
    "720,530 780,520 790,580 730,590", // Varthur
    "480,640 520,630 540,680 490,690", // Madiwala
    "230,430 270,420 280,470 240,480", // Sankey
    "20,120 80,110 90,160 30,170"      // Hesaraghatta
];
lakes.forEach(l => svgHTML += \`<polygon points="\${l}" fill="#a5d8f3" stroke="#8ecdf0" stroke-width="2" />\`);

// Major Roads
const roads = [
    "350,350 450,350 550,450 650,550 650,650 450,650 250,650 150,550 150,350 350,350", // ORR
    "350,350 350,250 650,50", // NH44 North
    "450,650 450,750 550,750 650,750", // Hosur Rd
    "450,450 550,450 650,450 750,450", // Old Airport Rd
    "350,550 350,650 250,750 150,750", // Kanakapura
    "250,550 50,650 50,750", // Mysore
    "350,550 350,650 450,750" // Bannerghatta
];
roads.forEach(r => {
    svgHTML += \`<polyline points="\${r}" fill="none" stroke="#e8d98a" stroke-width="7" stroke-linejoin="round" />\`;
    svgHTML += \`<polyline points="\${r}" fill="none" stroke="#fdf0a8" stroke-width="5" stroke-linejoin="round" />\`;
});

// Water Labels
svgHTML += \`<text x="650" y="650" fill="#6a9fc0" font-style="italic" font-size="16" font-family="sans-serif">Bellandur Lake</text>\`;
svgHTML += \`</svg>\`;

document.getElementById('grid-wrapper').insertAdjacentHTML('afterbegin', svgHTML);
`;

// Modify app.js grid generation
const gridGenTarget = `for (let r=0; r<8; r++) {
            for (let c=0; c<8; c++) {
                let cell = document.createElement('div');
                cell.className = 'cell';
                cell.id = \`Z\${r}\${c}\`;
                cell.innerText = \`Z\${r}\${c}\`;
                gridEl.appendChild(cell);
            }
        }`;
const gridGenReplacement = `for (let r=0; r<8; r++) {
            for (let c=0; c<8; c++) {
                let cell = document.createElement('div');
                cell.className = 'cell';
                cell.id = \`Z\${r}\${c}\`;
                cell.innerText = \`Z\${r}\${c}\`;
                
                let name = ZONE_NAMES[r][c];
                let coords = cellToLatLng(r, c);
                
                let contentHTML = \`
                    <div class="cell-content">
                        <div class="cell-zid">Z\${r}\${c}</div>
                        <div class="cell-icon" id="icon-Z\${r}\${c}"></div>
                        <div class="cell-name">\${name}</div>
                        <div class="cell-tooltip">\${name} | \${coords}</div>
                    </div>
                \`;
                cell.innerHTML += contentHTML;
                
                gridEl.appendChild(cell);
            }
        }`;
appJs = appJs.replace(gridGenTarget, gridGenReplacement);

const mapIconsTarget = `if (f.pred === 'Hospital' || f.pred === 'School') cell.classList.add('type-SensitiveZone');
                    if (f.pred === 'Military' || f.pred === 'Airport') cell.classList.add('type-NoFlyZone');
                    if (f.pred === 'PrivateProperty') cell.classList.add('type-PrivateProperty');`;
const mapIconsReplacement = `if (f.pred === 'Hospital' || f.pred === 'School') cell.classList.add('type-SensitiveZone');
                    if (f.pred === 'Military' || f.pred === 'Airport') cell.classList.add('type-NoFlyZone');
                    if (f.pred === 'PrivateProperty') cell.classList.add('type-PrivateProperty');
                    
                    let iconEl = document.getElementById('icon-' + f.args[0]);
                    if (iconEl) {
                        if (f.pred === 'Airport') iconEl.innerText = '✈️';
                        else if (f.pred === 'Military') iconEl.innerText = '🎖️';
                        else if (f.pred === 'Hospital') iconEl.innerText = '🏥';
                        else if (f.pred === 'School') iconEl.innerText = '🏫';
                        else if (f.pred === 'PrivateProperty') iconEl.innerText = '🏢';
                    }`;
appJs = appJs.replace(mapIconsTarget, mapIconsReplacement);

// Setup Toggle
const setupTarget = `let hasBootstrapped = false;`;
const setupReplacement = `let hasBootstrapped = false;\n${injectedData}\n
document.getElementById('btn-map-toggle').addEventListener('click', () => {
    document.getElementById('grid-wrapper').classList.toggle('map-mode');
});
`;
appJs = appJs.replace(setupTarget, setupReplacement);


// --- 3. Update HTML ---
let html = fs.readFileSync('index.html', 'utf8');

// Replace external references with inline
html = html.replace(/<link rel="stylesheet".*?>/, `<style>\n${css}\n</style>`);
html = html.replace(/<script src="coworker_files\/engine\.js"><\/script>\s*<script src="coworker_files\/app\.js"><\/script>/, `<script>\n${engineJs}\n${appJs}\n</script>`);

// Add Toggle Button
html = html.replace('<button id="export-btn" class="primary">Export Log</button>', '<button id="btn-map-toggle">Map / Plain</button>\n                <button id="export-btn" class="primary">Export Log</button>');

// Make sure map-mode is active by default
html = html.replace('<div class="grid-wrapper" id="grid-wrapper">', '<div class="grid-wrapper map-mode" id="grid-wrapper">');

fs.writeFileSync('index.html', html);
console.log('Build successful!');
