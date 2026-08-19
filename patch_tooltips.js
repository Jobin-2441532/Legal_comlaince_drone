const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// 1. Fix Modal Z-Index
html = html.replace(/(#rules-modal\s*\{[^}]*)z-index:\s*100;([^}]*\})/, '$1z-index: 3000;$2');

// 2. Add function to update tooltips
const tooltipLogic = `
        function updateTooltipsWithCompliance() {
            for (let r=0; r<8; r++) {
                for (let c=0; c<8; c++) {
                    let zId = \`Z\${r}\${c}\`;
                    let tooltip = document.querySelector(\`#\${zId} .cell-tooltip\`);
                    if (!tooltip) continue;
                    
                    let statusText = '';
                    let isRestricted = kb.facts.has(\`Restricted(\${zId})\`);
                    let isAuth = kb.facts.has(\`Authorized(d1,\${zId})\`);
                    
                    if (isRestricted && !isAuth) {
                        statusText = '<br><span style="color:#ff7b72;">DENIED:</span> ';
                        if (kb.facts.has(\`NoFlyZone(\${zId})\`)) statusText += 'Critical No-Fly Zone (Military/Airport).';
                        else if (kb.facts.has(\`BufferZone(\${zId})\`)) statusText += 'Safety Buffer adjacent to No-Fly Zone.';
                        else if (kb.facts.has(\`SensitiveZone(\${zId})\`)) statusText += 'Sensitive Zone (Hospital/School) - Permit Required.';
                        else if (kb.facts.has(\`PrivateProperty(\${zId})\`)) statusText += 'Private Property - Permit Required.';
                        else statusText += 'Restricted Airspace.';
                    } else if (isRestricted && isAuth) {
                        statusText = '<br><span style="color:#3fb950;">AUTHORIZED:</span> Has valid permit for this restricted zone.';
                    } else {
                        statusText = '<br><span style="color:#79c0ff;">PERMITTED:</span> Unrestricted public airspace.';
                    }
                    tooltip.innerHTML += statusText;
                }
            }
        }
`;

html = html.replace('function startBootstrap() {', tooltipLogic + '\n        function startBootstrap() {');
html = html.replace("updateSimpleExplanation('BOOTSTRAP');", "updateSimpleExplanation('BOOTSTRAP');\n                    updateTooltipsWithCompliance();");

fs.writeFileSync('index.html', html);
console.log("Patched tooltips and modal successfully!");
