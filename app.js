// =====================================================================
        // SECTION 3: DRONE AGENT
        // =====================================================================
        class DroneAgent {
            constructor(start, goal) {
                this.pos = start;
                this.goal = goal;
                this.path = [];
                this.blocked = new Set();
                this.tick = 0;
                this.status = 'BOOTSTRAP';
                this.stats = { queried: 0, denied: 0, reroutes: 0, rulesFired: 0, steps: 0 };
            }
            
            planPath() {
                let q = [[this.pos]];
                let visited = new Set([this.pos]);
                while(q.length > 0) {
                    let p = q.shift();
                    let curr = p[p.length - 1];
                    if (curr === this.goal) {
                        this.path = p.slice(1);
                        return true;
                    }
                    let r = parseInt(curr[1]), c = parseInt(curr[2]);
                    let neighbors = [];
                    if (c>0) neighbors.push(`Z${r}${c-1}`);
                    if (c<7) neighbors.push(`Z${r}${c+1}`);
                    if (r>0) neighbors.push(`Z${r-1}${c}`);
                    if (r<7) neighbors.push(`Z${r+1}${c}`);
                    
                    for (let n of neighbors) {
                        if (!visited.has(n) && !this.blocked.has(n)) {
                            visited.add(n);
                            q.push([...p, n]);
                        }
                    }
                }
                return false;
            }
            
            step() {
                this.tick++;
                if (this.pos === this.goal) {
                    this.status = 'ARRIVED';
                    return { type: 'ARRIVED' };
                }
                
                if (this.path.length === 0) {
                    let isInitial = this.tick === 1;
                    let found = this.planPath();
                    if (!found) {
                        this.status = 'FAILED';
                        return { type: 'FAILED', reason: 'No path found' };
                    }
                    if (!isInitial) this.stats.reroutes++;
                }
                
                let nextCell = this.path[0];
                
                if (this.status !== 'QUERYING') {
                    this.status = 'QUERYING';
                    return { type: 'QUERYING', cell: nextCell };
                }
                
                this.stats.queried++;
                Engine.bcCounter = 0;
                let goalLiteral = parseLiteral(`FlyOver(d1,${nextCell})`);
                let res = Engine.backwardChain(kb, goalLiteral, {}, 0);
                this.stats.rulesFired += Engine.bcCounter;
                
                if (res.success) {
                    this.status = 'MOVING';
                    this.pos = nextCell;
                    this.path.shift();
                    this.stats.steps++;
                    return { type: 'APPROVED', cell: nextCell, tree: res.tree };
                } else {
                    this.stats.denied++;
                    let denyLiteral = parseLiteral(`¬FlyOver(d1,${nextCell})`);
                    Engine.bcCounter = 0;
                    let denyRes = Engine.backwardChain(kb, denyLiteral, {}, 0);
                    this.stats.rulesFired += Engine.bcCounter;
                    
                    this.blocked.add(nextCell);
                    this.path = [];
                    this.status = 'REROUTING';
                    return { type: 'DENIED', cell: nextCell, tree: denyRes.success ? denyRes.tree : res.tree };
                }
            }
        }

        // =====================================================================
        // SECTION 4: RENDERER & SECTION 5: MAIN LOOP
        // =====================================================================
        let agent = new DroneAgent('Z73', 'Z03');
        let isPlaying = false;
        let speed = 1;
        let loopTimer = null;
        let hasBootstrapped = false;
        
        const gridWrapper = document.getElementById('grid-wrapper');
        const gridEl = document.getElementById('grid');
        const logContainer = document.getElementById('log-container');
        const explPanel = document.getElementById('simple-explanation');
        
        for (let r=0; r<8; r++) {
            for (let c=0; c<8; c++) {
                let cell = document.createElement('div');
                cell.className = 'cell';
                cell.id = `Z${r}${c}`;
                cell.innerText = `Z${r}${c}`;
                gridEl.appendChild(cell);
            }
        }

        kb.factObjs.forEach(f => {
            if (f.args.length === 1 && f.args[0].startsWith('Z')) {
                let cell = document.getElementById(f.args[0]);
                if (cell) {
                    if (f.pred === 'Hospital' || f.pred === 'School') cell.classList.add('type-SensitiveZone');
                    if (f.pred === 'Military' || f.pred === 'Airport') cell.classList.add('type-NoFlyZone');
                    if (f.pred === 'PrivateProperty') cell.classList.add('type-PrivateProperty');
                }
            }
        });

        function logEntry(type, title, content, cssClass) {
            let el = document.createElement('div');
            el.className = `log-entry ${cssClass}`;
            let html = `<div class="tick">[${type}]</div><div class="title">${title}</div>`;
            if (content) html += `<pre>${content}</pre>`;
            el.innerHTML = html;
            logContainer.appendChild(el);
            logContainer.scrollTop = logContainer.scrollHeight;
        }
        
        function updateSimpleExplanation(evType, cellName) {
            if (evType === 'BOOTSTRAP') {
                explPanel.innerHTML = `<strong>Bootstrap Complete:</strong> The drone has mapped the environment. Press Play to begin the mission to Z03.`;
            } else if (evType === 'QUERYING') {
                explPanel.innerHTML = `<strong>Thinking:</strong> The drone wants to move to zone ${cellName}. It is asking its internal AI engine if it has the legal right to fly there.`;
            } else if (evType === 'APPROVED') {
                explPanel.innerHTML = `<strong>Action:</strong> The flight path to ${cellName} is legal! The drone successfully advances.`;
            } else if (evType === 'DENIED') {
                explPanel.innerHTML = `<strong>Warning:</strong> The drone is NOT legally permitted to enter ${cellName}. It is halting and calculating a new safe route around the obstacle.`;
            } else if (evType === 'ARRIVED') {
                explPanel.innerHTML = `<strong>Success:</strong> The drone has successfully delivered the package while strictly obeying all aviation laws!`;
            } else if (evType === 'FAILED') {
                explPanel.innerHTML = `<strong>Failure:</strong> The drone could not find any completely legal path to the destination.`;
            }
        }

        function updateStats() {
            document.getElementById('stat-queried').innerText = agent.stats.queried;
            document.getElementById('stat-denied').innerText = agent.stats.denied;
            document.getElementById('stat-reroutes').innerText = agent.stats.reroutes;
            document.getElementById('stat-rules').innerText = agent.stats.rulesFired;
            document.getElementById('stat-steps').innerText = agent.stats.steps;
            document.getElementById('tick-counter').innerText = agent.tick;
            document.getElementById('drone-pos').innerText = agent.pos;
        }

        function updateStatus(st) {
            let badge = document.getElementById('status-badge');
            badge.innerText = st;
            badge.className = 'status-badge status-' + st;
        }

        function updateOverlayPositions() {
            let drone = document.getElementById('drone-marker');
            if (!drone) {
                drone = document.createElement('div');
                drone.id = 'drone-marker';
                drone.className = 'drone-marker';
                gridWrapper.appendChild(drone);
            }
            let dr = parseInt(agent.pos[1]), dc = parseInt(agent.pos[2]);
            drone.style.top = `calc(${dr * 12.5}% + ${12.5 * 0.25}%)`;
            drone.style.left = `calc(${dc * 12.5}% + ${12.5 * 0.25}%)`;
            
            let goalEl = document.getElementById('goal-marker');
            if (!goalEl) {
                goalEl = document.createElement('div');
                goalEl.id = 'goal-marker';
                goalEl.className = 'goal-marker';
                gridWrapper.appendChild(goalEl);
            }
            let gr = parseInt(agent.goal[1]), gc = parseInt(agent.goal[2]);
            goalEl.style.top = `calc(${gr * 12.5}% + ${12.5 * 0.3}%)`;
            goalEl.style.left = `calc(${gc * 12.5}% + ${12.5 * 0.3}%)`;
            
            document.querySelectorAll('.path-dot').forEach(e => e.remove());
            agent.path.forEach(z => {
                let dot = document.createElement('div');
                dot.className = 'path-dot';
                let pr = parseInt(z[1]), pc = parseInt(z[2]);
                dot.style.top = `calc(${pr * 12.5}% + ${12.5 * 0.425}%)`;
                dot.style.left = `calc(${pc * 12.5}% + ${12.5 * 0.425}%)`;
                gridWrapper.appendChild(dot);
            });
        }

        function startBootstrap() {
            if (hasBootstrapped) return;
            hasBootstrapped = true;
            let derivations = Engine.forwardChain(kb);
            let i = 0;
            
            function stepFC() {
                if (i < derivations.length) {
                    let d = derivations[i];
                    logEntry('BOOTSTRAP', `Derived: ${d.newFactStr}`, `Rule: ${d.rule}\nBindings: ${JSON.stringify(d.bindings)}\nFrom: ${d.supportingFacts.join(', ')}`, 'entry-bootstrap');
                    
                    let match = d.newFactStr.match(/(SensitiveZone|NoFlyZone|BufferZone|PrivateProperty|Restricted|Authorized)\(.*(Z\d\d)\)/);
                    if (match) {
                        let type = match[1], z = match[2];
                        let cell = document.getElementById(z);
                        if (cell) {
                            if (type === 'Authorized') cell.classList.add('authorized');
                            else if (type !== 'Restricted') cell.classList.add(`type-${type}`);
                        }
                    }
                    i++;
                    setTimeout(stepFC, 20); // Faster bootstrap for better UX
                } else {
                    logEntry('SYSTEM', 'Bootstrap complete.', 'Agent ready for mission.', 'entry-bootstrap');
                    agent.status = 'READY';
                    updateStatus('READY');
                    updateOverlayPositions();
                    updateSimpleExplanation('BOOTSTRAP');
                }
            }
            stepFC();
        }

        function agentStep() {
            if (agent.status === 'ARRIVED' || agent.status === 'FAILED') {
                isPlaying = false;
                document.getElementById('btn-play').style.display = 'block';
                document.getElementById('btn-pause').style.display = 'none';
                return;
            }
            
            let ev = agent.step();
            updateStats();
            updateStatus(agent.status);
            updateOverlayPositions();
            
            if (ev.type === 'QUERYING') {
                document.getElementById(ev.cell).classList.add('querying');
                logEntry('QUERY', `Tick ${agent.tick}: Requesting access to ${ev.cell}...`, null, 'entry-query');
                updateSimpleExplanation('QUERYING', ev.cell);
                if (isPlaying) loopTimer = setTimeout(agentStep, 1200 / speed);
            } else if (ev.type === 'APPROVED') {
                document.getElementById(ev.cell).classList.remove('querying');
                document.getElementById(ev.cell).classList.add('approved');
                setTimeout(() => document.getElementById(ev.cell).classList.remove('approved'), 500);
                
                let treeStr = Engine.formatProofTree(ev.tree);
                logEntry('APPROVED', `Tick ${agent.tick}: Access granted to ${ev.cell}`, treeStr, 'entry-approved');
                updateSimpleExplanation('APPROVED', ev.cell);
                if (isPlaying) loopTimer = setTimeout(agentStep, 600 / speed);
            } else if (ev.type === 'DENIED') {
                document.getElementById(ev.cell).classList.remove('querying');
                document.getElementById(ev.cell).classList.add('denied');
                gridEl.classList.add('grid-shake');
                setTimeout(() => gridEl.classList.remove('grid-shake'), 400);
                
                let treeStr = Engine.formatProofTree(ev.tree);
                logEntry('DENIED', `Tick ${agent.tick}: Access denied to ${ev.cell}. Rerouting...`, treeStr, 'entry-denied');
                updateSimpleExplanation('DENIED', ev.cell);
                if (isPlaying) loopTimer = setTimeout(agentStep, 1200 / speed);
            } else if (ev.type === 'ARRIVED') {
                logEntry('ARRIVED', `Mission complete at ${agent.pos}.`, `Total Steps: ${agent.stats.steps}\nReroutes: ${agent.stats.reroutes}\nRules Fired: ${agent.stats.rulesFired}`, 'entry-approved');
                updateSimpleExplanation('ARRIVED', agent.pos);
            } else if (ev.type === 'FAILED') {
                logEntry('FAILED', `Mission failed.`, ev.reason, 'entry-denied');
                updateSimpleExplanation('FAILED');
            }
        }

        // Routing & UI Interactions
        document.getElementById('start-btn').addEventListener('click', () => {
            document.getElementById('home-view').classList.add('hidden');
            document.getElementById('dashboard').classList.add('active');
            
            // Allow layout render before starting bootstrap
            setTimeout(() => startBootstrap(), 100);
        });
        
        document.getElementById('return-home-btn').addEventListener('click', () => {
            document.getElementById('dashboard').classList.remove('active');
            document.getElementById('home-view').classList.remove('hidden');
        });

        document.getElementById('btn-play').addEventListener('click', () => {
            if (agent.status === 'READY') agent.status = 'PLANNING';
            if (agent.status === 'ARRIVED' || agent.status === 'FAILED') return;
            isPlaying = true;
            document.getElementById('btn-play').style.display = 'none';
            document.getElementById('btn-pause').style.display = 'block';
            agentStep();
        });

        document.getElementById('btn-pause').addEventListener('click', () => {
            isPlaying = false;
            clearTimeout(loopTimer);
            document.getElementById('btn-play').style.display = 'block';
            document.getElementById('btn-pause').style.display = 'none';
        });

        document.getElementById('btn-step').addEventListener('click', () => {
            if (agent.status === 'READY') agent.status = 'PLANNING';
            isPlaying = false;
            clearTimeout(loopTimer);
            document.getElementById('btn-play').style.display = 'block';
            document.getElementById('btn-pause').style.display = 'none';
            agentStep();
        });

        document.getElementById('btn-restart').addEventListener('click', () => {
            // Because it's a SPA now, we just reload the whole frame to reset the logic engine cleanly
            location.reload();
        });

        document.getElementById('speed-select').addEventListener('change', (e) => {
            speed = parseFloat(e.target.value);
        });

        document.getElementById('export-btn').addEventListener('click', () => {
            let text = logContainer.innerText;
            let blob = new Blob([text], {type: 'text/plain'});
            let a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'decision_log.txt';
            a.click();
        });

        document.getElementById('rules-btn').addEventListener('click', () => {
            document.getElementById('rules-modal').classList.add('open');
        });
        document.getElementById('close-rules').addEventListener('click', () => {
            document.getElementById('rules-modal').classList.remove('open');
        });

        window.addEventListener('keydown', (e) => {
            if (document.getElementById('dashboard').classList.contains('active')) {
                if (e.code === 'Space') {
                    e.preventDefault();
                    if (isPlaying) document.getElementById('btn-pause').click();
                    else document.getElementById('btn-play').click();
                } else if (e.code === 'KeyS') {
                    document.getElementById('btn-step').click();
                } else if (e.code === 'KeyR') {
                    document.getElementById('btn-restart').click();
                }
            }
        });