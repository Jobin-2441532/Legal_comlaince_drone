const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Grid Size
html = html.replace(
    /width: 100%; max-width: 50vh; aspect-ratio: 1;/,
    "width: 100%; max-width: min(92%, 820px); margin: 0 auto; aspect-ratio: 1 / 1;"
);

// 2. Cell overflow
html = html.replace(
    /user-select: none; }/,
    "user-select: none; overflow: hidden; }"
);

// 3. Cell content layout
html = html.replace(
    /\.cell-content \{\s*display: none;\s*position: absolute;\s*top: 0; left: 0; right: 0; bottom: 0;\s*flex-direction: column;\s*justify-content: center;\s*padding: 2px;\s*\}/,
    ".cell-content { display: none; position: absolute; top: 0; left: 0; width: 100%; height: 100%; flex-direction: column; justify-content: center; align-items: center; padding: 14px 4px 4px 4px; z-index: 8; }"
);

html = html.replace(
    /\.cell-zid \{\s*position: absolute;\s*top: 2px; left: 2px;\s*font-size: 0\.65rem;\s*color: rgba\(92, 88, 82, 0\.4\);\s*font-weight: bold;\s*\}/,
    ".cell-zid { position: absolute; top: 2px; left: 2px; font-size: clamp(6px, 0.7vw, 8px); opacity: 0.45; pointer-events: none; color: #5c5852; font-weight: bold; z-index: 8; }"
);

html = html.replace(
    /\.cell-name \{\s*font-size: 0\.65rem;\s*color: #5c5852;\s*text-align: center;\s*line-height: 1\.1;\s*font-weight: bold;\s*text-shadow: 1px 1px 0px rgba\(255,255,255,0\.7\), -1px -1px 0px rgba\(255,255,255,0\.7\);\s*margin-bottom: 2px;\s*\}/,
    ".cell-name { font-size: clamp(7px, 0.95vw, 11px); line-height: 1.15; letter-spacing: 0; color: #5c5852; text-align: center; font-weight: bold; text-shadow: 0 0 3px #f2efe9, 0 0 2px #f2efe9; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; text-overflow: ellipsis; margin-bottom: 2px; z-index: 8; }"
);

html = html.replace(
    /\.cell-icon \{\s*font-size: 1\.1rem;\s*text-align: center;\s*filter: drop-shadow\(0 2px 2px rgba\(0,0,0,0\.2\)\);\s*\}/,
    ".cell-icon { font-size: clamp(12px, 1.2vw, 16px); text-align: center; filter: drop-shadow(0 2px 2px rgba(0,0,0,0.2)); margin-bottom: 2px; z-index: 8; }"
);

// 4. Layers
html = html.replace(
    /z-index: 5; transition: transform 0\.4s ease-in-out; pointer-events: none; \}/,
    "z-index: 10; transition: transform 0.4s ease-in-out; pointer-events: none; }"
);

html = html.replace(
    /z-index: 3; pointer-events: none; \}/,
    "z-index: 9; pointer-events: none; }"
);

html = html.replace(
    /\.grid-wrapper\.map-mode \.cell\.denied::before \{\s*text-shadow: 0 0 10px rgba\(255,255,255,0\.8\);\s*color: #cc0000;\s*\}/,
    ".grid-wrapper.map-mode .cell.denied::before { text-shadow: 0 0 4px #fff, 0 0 10px #fff; color: #cc0000; z-index: 10; }"
);

// 5. Zone Names
const oldNames = `const ZONE_NAMES = [
    ["Doddaballapur Rd", "Rajanukunte", "Bettahalasur", "Chikkajala", "Bagalur Cross", "Devanahalli", "Kempegowda Intl", "Budigere Cross"],
    ["Hesaraghatta", "Madanayakanahalli", "Chikkabanavara", "Yelahanka AFS", "Jakkur North", "Bagalur", "Devanahalli Rd", "Sulibele Rd"],
    ["Tavarekere", "Nelamangala Rd", "Vidyaranyapura", "Yelahanka", "Jakkur Aerodrome", "Kannuru", "Hennur–Bagalur Rd", "Bidarahalli"],
    ["Machohalli", "Peenya Industrial", "Yeshwanthpur", "Hebbal", "Nagawara", "Horamavu", "KR Puram North", "Medahalli"],
    ["Sunkadakatte", "Nandini Layout", "Malleshwaram", "Shivajinagar", "Indiranagar", "KR Puram", "Hoodi", "Whitefield"],
    ["Kengeri North", "Nagarbhavi", "Vijayanagar", "Basavanagudi", "Old Airport Rd", "HAL Airport", "Marathahalli", "Varthur"],
    ["Kengeri", "RR Nagar", "Banashankari", "JP Nagar", "BTM Layout", "HSR Layout", "Bellandur", "Kadubeesanahalli"],
    ["Kumbalgodu", "Thalaghattapura", "Kanakapura Rd", "Konanakunte", "Hulimavu", "Electronic City", "Chandapura", "Sarjapur"]
];`;

const newNames = `const ZONE_NAMES = [
    ["Doddaballapur", "Rajanukunte", "Bettahalasur", "Chikkajala", "Bagalur Cross", "Devanahalli", "KIA Airport", "Budigere"],
    ["Hesaraghatta", "Madanayaka", "Chikkabana", "Yelahanka AFS", "Jakkur North", "Bagalur", "Devanahalli Rd", "Sulibele"],
    ["Tavarekere", "Nelamangala", "Vidyaranya", "Yelahanka", "Jakkur", "Kannuru", "Hennur", "Bidarahalli"],
    ["Machohalli", "Peenya", "Yeshwanthpur", "Hebbal", "Nagawara", "Horamavu", "KR Puram N", "Medahalli"],
    ["Sunkadakatte", "Nandini", "Malleshwaram", "Shivajinagar", "Indiranagar", "KR Puram", "Hoodi", "Whitefield"],
    ["Kengeri N", "Nagarbhavi", "Vijayanagar", "Basavanagudi", "Old Airport Rd", "HAL Airport", "Marathahalli", "Varthur"],
    ["Kengeri", "RR Nagar", "Banashankari", "JP Nagar", "BTM Layout", "HSR Layout", "Bellandur", "Kadubeesana"],
    ["Kumbalgodu", "Thalaghatta", "Kanakapura", "Konanakunte", "Hulimavu", "Electronic City", "Chandapura", "Sarjapur"]
];`;
html = html.replace(oldNames, newNames);

// 6. SVG generation replacements
const oldSVGStart = `let svgHTML = '<svg class="map-svg" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg">';`;
const oldSVGEnd = `svgHTML += \`</svg>\`;`;
let svgBlock = html.substring(html.indexOf(oldSVGStart), html.indexOf(oldSVGEnd) + oldSVGEnd.length);

const newSVGLogic = `let svgHTML = '<svg class="map-svg" viewBox="0 0 800 800" xmlns="http://www.w3.org/2000/svg">';
// Base Land is CSS background. Add minor roads:
for (let r=0; r<8; r++) {
    for (let c=0; c<8; c++) {
        let xOff = c*100; let yOff = r*100;
        let numLines = 1 + (pseudoHash(r,c,0) % 2); // Reduced density
        if (r>=3 && r<=6 && c>=2 && c<=6) numLines += 1; // Less extra density
        for (let i=0; i<numLines; i++) {
            let x1 = xOff + (pseudoHash(r,c,i*4+1) % 100);
            let y1 = yOff + (pseudoHash(r,c,i*4+2) % 100);
            let x2 = xOff + (pseudoHash(r,c,i*4+3) % 100);
            let y2 = yOff + (pseudoHash(r,c,i*4+4) % 100);
            // Minor roads: 1.2px opacity 0.55
            svgHTML += \`<line x1="\${x1}" y1="\${y1}" x2="\${x2}" y2="\${y2}" stroke="#ffffff" stroke-width="1.2" opacity="0.55" />\`;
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
parks.forEach(p => svgHTML += \`<polygon points="\${p}" fill="#c5e6c0" opacity="0.55" />\`);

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
lakes.forEach(l => svgHTML += \`<polygon points="\${l}" fill="#a5d8f3" stroke="#8ecdf0" stroke-width="2" opacity="0.55" />\`);

// Major Roads
// Arterials
const arterials = [
    "350,350 350,250 650,50", // NH44 North
    "450,650 450,750 550,750 650,750", // Hosur Rd
    "450,450 550,450 650,450 750,450", // Old Airport Rd
    "350,550 350,650 250,750 150,750", // Kanakapura
    "250,550 50,650 50,750", // Mysore
    "350,550 350,650 450,750" // Bannerghatta
];
arterials.forEach(r => {
    svgHTML += \`<polyline points="\${r}" fill="none" stroke="#c9c4bb" stroke-width="4.5" stroke-linejoin="round" />\`;
    svgHTML += \`<polyline points="\${r}" fill="none" stroke="#ffffff" stroke-width="3" stroke-linejoin="round" />\`;
});

// ORR
const orr = "350,350 450,350 550,450 650,550 650,650 450,650 250,650 150,550 150,350 350,350";
svgHTML += \`<polyline points="\${orr}" fill="none" stroke="#d9c86a" stroke-width="7" stroke-linejoin="round" />\`;
svgHTML += \`<polyline points="\${orr}" fill="none" stroke="#fdf0a8" stroke-width="5" stroke-linejoin="round" />\`;
svgHTML += \`<polyline points="\${orr}" fill="none" stroke="rgba(0,0,0,0.15)" stroke-width="1" stroke-dasharray="5,5" />\`;

// Labels
svgHTML += \`<text x="635" y="665" fill="#6a9fc0" font-style="italic" font-size="14" font-family="sans-serif" opacity="0.8">Bellandur Lake</text>\`;
svgHTML += \`<text x="330" y="365" fill="#6a9fc0" font-style="italic" font-size="14" font-family="sans-serif" opacity="0.8">Hebbal Lake</text>\`;
svgHTML += \`<text x="340" y="475" fill="#588550" font-style="italic" font-size="14" font-family="sans-serif" opacity="0.8">Cubbon Park</text>\`;
svgHTML += \`<text x="350" y="555" fill="#588550" font-style="italic" font-size="14" font-family="sans-serif" opacity="0.8">Lalbagh</text>\`;

svgHTML += \`</svg>\`;`;
html = html.replace(svgBlock, newSVGLogic);

// 7. Legend
const legendCSS = `
.map-legend {
    display: none;
    width: 100%; max-width: min(92%, 820px); margin: 15px auto 0 auto;
    justify-content: center; align-items: center; gap: 1rem; flex-wrap: wrap;
    background: #0a0a0a; border: 1px solid #1a1a1a; padding: 0.8rem 1rem;
    border-radius: 8px; font-family: sans-serif; font-size: 0.8rem;
}
.grid-wrapper.map-mode + .map-legend {
    display: flex;
}
.legend-item { display: flex; align-items: center; gap: 6px; color: #c9d1d9; }
.swatch { width: 14px; height: 14px; border-radius: 3px; display: inline-block; }
.swatch.no-fly { background: rgba(220,60,60,0.38); border: 1px solid rgba(220,60,60,0.5); }
.swatch.buffer { background: rgba(255,140,50,0.22); border: 1px dotted rgba(255,140,50,0.6); }
.swatch.sensitive { background: rgba(255,180,60,0.30); border: 1px solid rgba(255,180,60,0.5); }
.swatch.private { background: rgba(150,90,200,0.25); border: 1px solid rgba(150,90,200,0.5); }
.swatch.auth { border: 1px solid #2ea043; box-shadow: inset 0 0 10px rgba(46,160,67,0.1); }
.swatch.drone-icon { border-radius: 50%; background: #58a6ff; border: 2px solid #fff; box-shadow: 0 0 5px rgba(0,0,0,0.5); position: relative; }
.swatch.drone-icon::after { content:''; position: absolute; top:-3px; left:-3px; right:-3px; bottom:-3px; border: 1px dashed rgba(255,255,255,0.8); border-radius: 50%; }
`;

html = html.replace('</style>', legendCSS + '\n</style>');

const legendHTML = `
        <div class="map-legend">
            <div class="legend-item"><span class="swatch no-fly"></span>NoFlyZone</div>
            <div class="legend-item"><span class="swatch buffer"></span>BufferZone</div>
            <div class="legend-item"><span class="swatch sensitive"></span>SensitiveZone</div>
            <div class="legend-item"><span class="swatch private"></span>PrivateProperty</div>
            <div class="legend-item"><span class="swatch auth"></span>Authorized</div>
            <div class="legend-item"><span class="swatch drone-icon"></span>Drone</div>
        </div>
`;

// Insert after grid-wrapper. We look for `<div class="explanation-panel">` which is right after `grid-wrapper`.
html = html.replace('<div class="explanation-panel">', legendHTML + '\n        <div class="explanation-panel">');

fs.writeFileSync('index.html', html);
console.log('Fixed index.html successfully!');
