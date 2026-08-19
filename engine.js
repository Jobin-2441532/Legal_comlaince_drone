// =====================================================================
        // SECTION 1: FOL INFERENCE ENGINE
        // =====================================================================
        const Engine = (() => {
            function isVar(x) { return typeof x === 'string' && x.startsWith('?'); }
            function isConst(x) { return typeof x === 'string' && !x.startsWith('?'); }
            
            function unify(x, y, theta) {
                if (theta === null) return null;
                if (x === y) return theta;
                if (isVar(x)) return unifyVar(x, y, theta);
                if (isVar(y)) return unifyVar(y, x, theta);
                if (Array.isArray(x) && Array.isArray(y)) {
                    if (x.length !== y.length) return null;
                    if (x.length === 0) return theta;
                    return unify(x.slice(1), y.slice(1), unify(x[0], y[0], theta));
                }
                if (typeof x === 'object' && typeof y === 'object' && x !== null && y !== null) {
                    if (x.pred !== y.pred || x.neg !== y.neg || x.args.length !== y.args.length) return null;
                    return unify(x.args, y.args, theta);
                }
                return null;
            }
            
            function unifyVar(v, x, theta) {
                if (v in theta) return unify(theta[v], x, theta);
                if (isVar(x) && x in theta) return unify(v, theta[x], theta);
                if (occursCheck(v, x, theta)) return null;
                let newTheta = Object.assign({}, theta);
                newTheta[v] = x;
                return newTheta;
            }
            
            function occursCheck(v, x, theta) {
                if (v === x) return true;
                if (isVar(x) && x in theta) return occursCheck(v, theta[x], theta);
                if (Array.isArray(x)) return x.some(el => occursCheck(v, el, theta));
                if (typeof x === 'object' && x !== null && x.args) return occursCheck(v, x.args, theta);
                return false;
            }
            
            function substituteTerm(term, theta) {
                if (isVar(term)) {
                    let val = term;
                    while (isVar(val) && val in theta) {
                        val = theta[val];
                    }
                    return val;
                }
                return term;
            }
            
            function substitute(literal, theta) {
                return {
                    pred: literal.pred,
                    args: literal.args.map(a => substituteTerm(a, theta)),
                    neg: literal.neg
                };
            }
            
            function standardizeApart(rule, counter) {
                let suffix = '_' + counter;
                function rename(term) {
                    if (isVar(term)) return term + suffix;
                    return term;
                }
                function renameLiteral(lit) {
                    return { pred: lit.pred, args: lit.args.map(rename), neg: lit.neg };
                }
                return {
                    premises: rule.premises.map(renameLiteral),
                    conclusion: renameLiteral(rule.conclusion)
                };
            }

            function formatLiteral(lit) {
                return (lit.neg ? '¬' : '') + lit.pred + '(' + lit.args.join(',') + ')';
            }
            function formatRule(rule) {
                return rule.premises.map(formatLiteral).join(' ∧ ') + ' ⟹ ' + formatLiteral(rule.conclusion);
            }

            function forwardChain(kb) {
                let derivations = [];
                let added = true;
                let iteration = 0;
                
                while (added) {
                    added = false;
                    iteration++;
                    for (let rule of kb.rules) {
                        if (rule.premises.some(p => p.neg)) continue;
                        
                        let substitutions = matchPremises(rule.premises, kb, [{}]);
                        for (let theta of substitutions) {
                            let concl = substitute(rule.conclusion, theta);
                            let factStr = formatLiteral(concl);
                            
                            if (!kb.facts.has(factStr) && concl.pred !== 'FlyOver') {
                                kb.facts.add(factStr);
                                kb.factObjs.push(concl);
                                
                                let suppFacts = rule.premises.map(p => formatLiteral(substitute(p, theta)));
                                derivations.push({
                                    newFact: concl,
                                    newFactStr: factStr,
                                    rule: formatRule(rule),
                                    bindings: theta,
                                    supportingFacts: suppFacts,
                                    iteration: iteration
                                });
                                added = true;
                            }
                        }
                    }
                }
                return derivations;
            }
            
            function matchPremises(premises, kb, thetas) {
                if (premises.length === 0) return thetas;
                let first = premises[0];
                let rest = premises.slice(1);
                let newThetas = [];
                
                for (let theta of thetas) {
                    let p_sub = substitute(first, theta);
                    for (let fact of kb.factObjs) {
                        if (fact.neg) continue;
                        let theta_new = unify(p_sub, fact, theta);
                        if (theta_new !== null) {
                            newThetas.push(theta_new);
                        }
                    }
                }
                
                if (newThetas.length > 0) {
                    return matchPremises(rest, kb, newThetas);
                }
                return [];
            }
            
            let bcCounter = 0;
            function backwardChain(kb, goal, theta, depth) {
                bcCounter++;
                if (depth > 15) return { success: false, bindings: null, tree: { goal, status: 'fail', reason: 'depth limit', children: [] } };
                
                let goal_sub = substitute(goal, theta);
                
                for (let fact of kb.factObjs) {
                    if (fact.pred === goal_sub.pred && fact.neg === goal_sub.neg) {
                        let theta_new = unify(goal_sub, fact, theta);
                        if (theta_new !== null) {
                            return { success: true, bindings: theta_new, tree: { goal: goal_sub, status: 'success', rule: 'Fact', children: [] } };
                        }
                    }
                }
                
                let failedChildren = [];
                for (let rule of kb.rules) {
                    let stdRule = standardizeApart(rule, bcCounter);
                    let theta_new = unify(goal_sub, stdRule.conclusion, theta);
                    if (theta_new !== null) {
                        let ruleSuccess = true;
                        let currentTheta = theta_new;
                        let children = [];
                        for (let p of stdRule.premises) {
                            let res = backwardChain(kb, p, currentTheta, depth + 1);
                            children.push(res.tree);
                            if (res.success) {
                                currentTheta = res.bindings;
                            } else {
                                ruleSuccess = false;
                                break;
                            }
                        }
                        if (ruleSuccess) {
                            return { success: true, bindings: currentTheta, tree: { goal: goal_sub, status: 'success', rule: formatRule(rule), children } };
                        } else {
                            failedChildren.push({ goal: goal_sub, status: 'fail', rule: formatRule(rule), children });
                        }
                    }
                }
                
                if (goal_sub.neg) {
                    let pos_goal = { pred: goal_sub.pred, args: goal_sub.args, neg: false };
                    let pos_res = backwardChain(kb, pos_goal, theta, depth + 1);
                    if (!pos_res.success) {
                        return { success: true, bindings: theta, tree: { goal: goal_sub, status: 'success', naf: true, rule: 'NAF', children: [pos_res.tree] } };
                    } else {
                        return { success: false, bindings: null, tree: { goal: goal_sub, status: 'fail', naf: true, rule: 'NAF', children: [pos_res.tree] } };
                    }
                }
                
                return { success: false, bindings: null, tree: { goal: goal_sub, status: 'fail', children: failedChildren } };
            }

            function formatProofTree(tree, indent = '', isLast = true) {
                let prefix = indent + (isLast ? '└─ ' : '├─ ');
                let statusMarker = tree.status === 'success' ? '✓' : '✗';
                let statusClass = tree.status === 'success' ? 'tree-success' : 'tree-fail';
                if (tree.naf) statusClass = 'tree-naf';
                
                let nodeStr = `<span class="${statusClass}">${prefix}${statusMarker} ${formatLiteral(tree.goal)}</span>`;
                if (tree.rule && tree.rule !== 'Fact' && tree.rule !== 'NAF') {
                    nodeStr += ` <span class="tree-rule">[${tree.rule}]</span>`;
                } else if (tree.rule) {
                     nodeStr += ` <span style="color:#8b949e">[${tree.rule}]</span>`;
                }
                
                let res = nodeStr + '\n';
                
                if (tree.children && tree.children.length > 0) {
                    let childIndent = indent + (isLast ? '   ' : '│  ');
                    for (let i = 0; i < tree.children.length; i++) {
                        res += formatProofTree(tree.children[i], childIndent, i === tree.children.length - 1);
                    }
                }
                return res;
            }

            return { unify, substitute, standardizeApart, forwardChain, backwardChain, formatLiteral, formatProofTree, formatRule, get bcCounter() { return bcCounter; }, set bcCounter(v) { bcCounter = v; } };
        })();

        // =====================================================================
        // SECTION 2: KNOWLEDGE BASE / WORLD
        // =====================================================================
        function parseLiteral(str) {
            let neg = str.startsWith('¬');
            if (neg) str = str.substring(1);
            let paren = str.indexOf('(');
            let pred = str.substring(0, paren);
            let argsStr = str.substring(paren + 1, str.length - 1);
            let args = argsStr.split(',').map(s => s.trim());
            return { pred, args, neg };
        }

        function parseRule(str) {
            let [premStr, conclStr] = str.split('⟹').map(s => s.trim());
            let premises = premStr.split('∧').map(s => parseLiteral(s.trim()));
            let conclusion = parseLiteral(conclStr);
            return { premises, conclusion };
        }

        let kb = { facts: new Set(), factObjs: [], rules: [] };

        function addFact(str) {
            kb.facts.add(str);
            kb.factObjs.push(parseLiteral(str));
        }

        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                addFact(`Zone(Z${r}${c})`);
                if (r > 0) addFact(`Adjacent(Z${r}${c},Z${r-1}${c})`);
                if (r < 7) addFact(`Adjacent(Z${r}${c},Z${r+1}${c})`);
                if (c > 0) addFact(`Adjacent(Z${r}${c},Z${r}${c-1})`);
                if (c < 7) addFact(`Adjacent(Z${r}${c},Z${r}${c+1})`);
            }
        }

        addFact('Airport(Z53)');
        addFact('Hospital(Z25)');
        addFact('School(Z42)');
        addFact('PrivateProperty(Z34)');
        addFact('Military(Z35)'); 
        addFact('Military(Z33)'); 

        addFact('Drone(d1)');
        addFact('Permit(d1,Z34)');
        addFact('EmergencyDelivery(d1)');
        addFact('Certified(d1)');

        const rawRules = [
            "Hospital(?x) ⟹ SensitiveZone(?x)",
            "School(?x) ⟹ SensitiveZone(?x)",
            "Military(?x) ⟹ NoFlyZone(?x)",
            "Airport(?x) ⟹ NoFlyZone(?x)",
            "SensitiveZone(?x) ⟹ Restricted(?x)",
            "NoFlyZone(?x) ⟹ Restricted(?x)",
            "Adjacent(?x,?y) ∧ NoFlyZone(?y) ⟹ BufferZone(?x)",
            "BufferZone(?x) ⟹ Restricted(?x)",
            "PrivateProperty(?x) ⟹ Restricted(?x)",
            "Restricted(?x) ∧ Permit(?d,?x) ⟹ Authorized(?d,?x)",
            "Hospital(?x) ∧ EmergencyDelivery(?d) ∧ Certified(?d) ⟹ Authorized(?d,?x)",
            "¬Restricted(?x) ⟹ FlyOver(?d,?x)",
            "Authorized(?d,?x) ⟹ FlyOver(?d,?x)",
            "Restricted(?x) ∧ ¬Authorized(?d,?x) ⟹ ¬FlyOver(?d,?x)"
        ];
        rawRules.forEach(r => kb.rules.push(parseRule(r)));
        document.getElementById('rules-content').innerText = rawRules.join('\n\n');