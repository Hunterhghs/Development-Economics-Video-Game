/**
 * engine.js -- Core economic simulation engine for Convergence: The Development Economics Game
 * Manages game state, turn advancement, and all economic/demographic/institutional simulation.
 */

const GameEngine = (() => {
    // ─── Private state ───────────────────────────────────────────────
    let state = null;

    // ─── Helpers ─────────────────────────────────────────────────────
    function clamp(v, min, max) {
        return Math.max(min, Math.min(max, v));
    }

    function round(v, decimals) {
        const m = Math.pow(10, decimals);
        return Math.round(v * m) / m;
    }

    function deepCopy(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    /** Average of an array of numbers. */
    function avg(arr) {
        if (!arr || arr.length === 0) return 0;
        return arr.reduce((a, b) => a + b, 0) / arr.length;
    }

    /** Average of all values in an object keyed by string. */
    function objAvg(obj) {
        const vals = Object.values(obj);
        return avg(vals);
    }

    // ─── Initialization ──────────────────────────────────────────────
    function init(countryId) {
        const starting = Countries.getStartingState(countryId);
        state = deepCopy(starting);

        // Ensure core fields exist with defaults
        if (state.year === undefined) state.year = 2025;
        if (state.turn === undefined) state.turn = 1;
        if (state.maxTurns === undefined) state.maxTurns = 50;
        if (state.countryId === undefined) state.countryId = countryId;

        // Ensure history arrays exist and seed with initial values
        if (!state.history) state.history = {};
        const h = state.history;
        if (!h.gdp) h.gdp = [];
        if (!h.devIndex) h.devIndex = [];
        if (!h.satisfaction) h.satisfaction = [];
        if (!h.population) h.population = [];
        if (!h.pillarSnapshots) h.pillarSnapshots = [];

        h.gdp.push(state.gdp);
        h.population.push(state.population);
        h.satisfaction.push(state.satisfaction || 50);
        h.devIndex.push(state.devIndex || 0);
        h.pillarSnapshots.push(deepCopy(state.pillars));

        // Ensure modifiers
        if (!state.modifiers) {
            state.modifiers = {
                gdpGrowth: 0,
                satisfaction: 0,
                budgetMult: 1,
                fdiMult: 1,
                pillarBonus: {}
            };
        }

        if (!state.activePolicies) state.activePolicies = [];
        if (!state.eventLog) state.eventLog = [];

        return state;
    }

    // ─── State accessors ─────────────────────────────────────────────
    function getState() {
        return state;
    }

    function setState(s) {
        state = s;
    }

    // ─── Turn advancement ────────────────────────────────────────────
    /**
     * Advance the simulation by one year.
     * @param {Array} policies - Array of policy objects selected by the player (each has .cost, .effects)
     * @param {Object} eventEffects - Aggregated effects object from the random event choice
     * @returns {Object} Updated state
     */
    function advanceTurn(policies, eventEffects) {
        if (!state) return null;
        if (state.turn >= state.maxTurns) return state;

        // Track spending for budget/debt calculations
        let totalSpent = 0;

        // ── Step 1: Apply policy costs and effects ───────────────────
        if (policies && policies.length > 0) {
            policies.forEach(policy => {
                totalSpent += (policy.cost || 0);
                applyEffects(policy.effects);
                if (policy.id && !state.activePolicies.includes(policy.id)) {
                    state.activePolicies.push(policy.id);
                }
            });
        }

        // ── Step 2: Apply event consequences ─────────────────────────
        if (eventEffects) {
            applyEffects(eventEffects);
        }

        // ── Step 3: GDP Growth ───────────────────────────────────────
        const growthRate = computeGDPGrowth();
        state.gdp = round(state.gdp * (1 + growthRate), 2);
        if (state.gdp < 0.1) state.gdp = 0.1;

        // ── Step 4: GDP per capita ───────────────────────────────────
        state.gdpPerCapita = round((state.gdp * 1e9) / (state.population * 1e6), 0);

        // ── Step 5: Population dynamics ──────────────────────────────
        updatePopulation();

        // ── Step 6: Structural transformation ────────────────────────
        updateSectorStructure();

        // ── Step 7: Infrastructure decay ─────────────────────────────
        updateInfrastructure();

        // ── Step 8: Institutional drift ──────────────────────────────
        updateInstitutions();

        // ── Step 9: Demographics ─────────────────────────────────────
        updateDemographics();

        // ── Step 10: Trade ───────────────────────────────────────────
        updateTrade();

        // ── Step 11: Satisfaction ────────────────────────────────────
        updateSatisfaction(growthRate);

        // ── Step 12: Political capital ───────────────────────────────
        updatePoliticalCapital();

        // ── Step 13: Pillar scores ───────────────────────────────────
        if (typeof Scoring !== 'undefined' && Scoring.computePillarScores) {
            state.pillars = Scoring.computePillarScores(state);
        }

        // Apply pillar bonuses from modifiers
        if (state.modifiers.pillarBonus) {
            Object.entries(state.modifiers.pillarBonus).forEach(([key, val]) => {
                if (state.pillars[key] !== undefined) {
                    state.pillars[key] = clamp(state.pillars[key] + val, 0, 100);
                }
            });
        }

        // ── Step 14: Dev index ───────────────────────────────────────
        if (typeof Scoring !== 'undefined' && Scoring.computeDevIndex) {
            state.devIndex = Scoring.computeDevIndex(state);
        }

        // ── Step 15: Budget for next turn ────────────────────────────
        computeNextBudget(totalSpent);

        // ── Step 16: Debt ────────────────────────────────────────────
        updateDebt(totalSpent);

        // ── Step 17: Push to history arrays ──────────────────────────
        state.history.gdp.push(round(state.gdp, 2));
        state.history.devIndex.push(round(state.devIndex, 1));
        state.history.satisfaction.push(round(state.satisfaction, 1));
        state.history.population.push(round(state.population, 2));
        state.history.pillarSnapshots.push(deepCopy(state.pillars));

        // ── Step 18: Increment year/turn, reset modifiers ────────────
        state.year++;
        state.turn++;
        resetModifiers();

        // ── Step 19: Return updated state ────────────────────────────
        return state;
    }

    // ─── Effects applicator ──────────────────────────────────────────
    /**
     * Apply an effects object to the state. Effects can target:
     *   pillars, sectors, infra, inst, trade, demo, satisfaction,
     *   politicalCapital, modifiers (gdpGrowth, satisfaction, budgetMult, fdiMult, pillarBonus)
     */
    function applyEffects(effects) {
        if (!effects) return;

        // Pillar direct adjustments
        if (effects.pillars) {
            Object.entries(effects.pillars).forEach(([key, val]) => {
                if (state.pillars && state.pillars[key] !== undefined) {
                    state.pillars[key] = clamp(state.pillars[key] + val, 0, 100);
                }
            });
        }

        // Sector share adjustments (will be rebalanced in structural transformation)
        if (effects.sectors) {
            Object.entries(effects.sectors).forEach(([key, val]) => {
                if (state.sectors && state.sectors[key] !== undefined) {
                    state.sectors[key] = clamp(state.sectors[key] + val, 0, 80);
                }
            });
            rebalanceSectors();
        }

        // Infrastructure adjustments
        if (effects.infra) {
            Object.entries(effects.infra).forEach(([key, val]) => {
                if (state.infra && state.infra[key] !== undefined) {
                    state.infra[key] = clamp(state.infra[key] + val, 0, 100);
                }
            });
        }

        // Institutional adjustments
        if (effects.inst) {
            Object.entries(effects.inst).forEach(([key, val]) => {
                if (state.inst && state.inst[key] !== undefined) {
                    state.inst[key] = clamp(state.inst[key] + val, 0, 100);
                }
            });
        }

        // Trade adjustments
        if (effects.trade) {
            Object.entries(effects.trade).forEach(([key, val]) => {
                if (state.trade && state.trade[key] !== undefined) {
                    state.trade[key] = Math.max(0, state.trade[key] + val);
                }
            });
        }

        // Demographic adjustments
        if (effects.demo) {
            Object.entries(effects.demo).forEach(([key, val]) => {
                if (state.demo && state.demo[key] !== undefined) {
                    state.demo[key] += val;
                }
            });
        }

        // Direct satisfaction adjustment
        if (effects.satisfaction !== undefined) {
            state.satisfaction = clamp(
                (state.satisfaction || 50) + effects.satisfaction, 0, 100
            );
        }

        // Direct politicalCapital adjustment
        if (effects.politicalCapital !== undefined) {
            state.politicalCapital = clamp(
                (state.politicalCapital || 50) + effects.politicalCapital, 0, 100
            );
        }

        // Modifier adjustments (persist for this turn's calculations)
        if (effects.modifiers) {
            const m = effects.modifiers;
            if (m.gdpGrowth !== undefined) state.modifiers.gdpGrowth += m.gdpGrowth;
            if (m.satisfaction !== undefined) state.modifiers.satisfaction += m.satisfaction;
            if (m.budgetMult !== undefined) state.modifiers.budgetMult *= m.budgetMult;
            if (m.fdiMult !== undefined) state.modifiers.fdiMult *= m.fdiMult;
            if (m.pillarBonus) {
                if (!state.modifiers.pillarBonus) state.modifiers.pillarBonus = {};
                Object.entries(m.pillarBonus).forEach(([key, val]) => {
                    state.modifiers.pillarBonus[key] =
                        (state.modifiers.pillarBonus[key] || 0) + val;
                });
            }
        }
    }

    // ─── GDP Growth Calculation ──────────────────────────────────────
    function computeGDPGrowth() {
        // Base convergence: higher growth when poorer, diminishing as income rises
        // ~6% at $1k/capita tapering to ~2% at $20k/capita
        const percapita = state.gdpPerCapita || 1000;
        const convergence = 0.02 + 0.04 * Math.max(0, 1 - percapita / 20000);

        // Infrastructure contribution: average of all infra subsystems
        const infraAvg = state.infra ? objAvg(state.infra) : 30;
        const infraFactor = (infraAvg / 100) * 0.02;

        // Institutional quality factor (higher rule of law, lower corruption => growth)
        const instQuality = computeInstitutionalQuality();
        const instFactor = instQuality * 0.015;

        // Trade openness contribution
        const tradeOpenness = (state.trade && state.trade.openness) ? state.trade.openness : 30;
        const tradeFactor = (tradeOpenness / 100) * 0.01;

        // Human capital factor (education + health weighted)
        const education = (state.pillars && state.pillars.education) ? state.pillars.education : 30;
        const health = (state.pillars && state.pillars.health) ? state.pillars.health : 30;
        const humanCapital = (education * 0.6 + health * 0.4) / 100;
        const humanFactor = humanCapital * 0.01;

        // Modifiers from policies/events
        const modGrowth = state.modifiers.gdpGrowth || 0;

        const totalGrowth = convergence + infraFactor + instFactor + tradeFactor + humanFactor + modGrowth;

        return clamp(totalGrowth, -0.05, 0.12);
    }

    /**
     * Compute a 0-1 institutional quality score.
     * Higher ruleOfLaw, bureaucracy, regulatory, stability = better.
     * Higher corruption = worse.
     */
    function computeInstitutionalQuality() {
        if (!state.inst) return 0.3;
        const positives = (
            (state.inst.ruleOfLaw || 30) +
            (state.inst.bureaucracy || 30) +
            (state.inst.regulatory || 30) +
            (state.inst.stability || 40)
        ) / 4;
        const corruptionPenalty = (state.inst.corruption || 50) / 100;
        // Quality is positive average normalized, penalized by corruption
        return clamp((positives / 100) * (1 - corruptionPenalty * 0.5), 0, 1);
    }

    // ─── Step 5: Population ──────────────────────────────────────────
    function updatePopulation() {
        if (!state.demo) return;
        const growthRate = state.demo.growthRate || 0.02;
        state.population = round(state.population * (1 + growthRate), 2);

        // Urbanization increases, faster with infrastructure
        const infraAvg = state.infra ? objAvg(state.infra) : 30;
        const urbanDelta = 0.2 + (infraAvg / 100) * 0.5;
        state.demo.urbanization = clamp(
            (state.demo.urbanization || 40) + urbanDelta, 10, 98
        );

        // Population growth rate slowly declines as development increases
        const devFactor = (state.devIndex || 20) / 100;
        state.demo.growthRate = clamp(
            growthRate - devFactor * 0.001, 0.001, 0.04
        );
    }

    // ─── Step 6: Structural Transformation ───────────────────────────
    function updateSectorStructure() {
        if (!state.sectors) return;

        const education = (state.pillars && state.pillars.education) ? state.pillars.education : 30;
        const infraAvg = state.infra ? objAvg(state.infra) : 30;
        const tradeOpenness = (state.trade && state.trade.openness) ? state.trade.openness : 30;
        const digitalInfra = (state.infra && state.infra.digital) ? state.infra.digital : 20;

        // Speed of transformation depends on education + infrastructure + trade openness
        const transformSpeed = (education + infraAvg + tradeOpenness) / 300; // 0-1

        // Agriculture slowly declines
        const agriDecline = 0.3 * transformSpeed + 0.1;
        if (state.sectors.agriculture > 5) {
            state.sectors.agriculture = Math.max(5, state.sectors.agriculture - agriDecline);
        }

        // Manufacturing grows (absorbs some from agriculture)
        const mfgGain = agriDecline * 0.35 * transformSpeed;
        state.sectors.manufacturing = Math.min(40, state.sectors.manufacturing + mfgGain);

        // Services grow
        const svcGain = agriDecline * 0.35 * transformSpeed;
        state.sectors.services = Math.min(60, state.sectors.services + svcGain);

        // Digital sector grows faster with digital infrastructure
        const digGain = (digitalInfra / 100) * 0.3 * transformSpeed + 0.05;
        state.sectors.digital = Math.min(30, state.sectors.digital + digGain);

        // Extractives and public sector remain relatively stable with small drift
        state.sectors.extractives = clamp(
            state.sectors.extractives + (Math.random() - 0.5) * 0.2, 0, 50
        );
        state.sectors.publicSector = clamp(
            state.sectors.publicSector + (Math.random() - 0.5) * 0.1, 3, 30
        );

        rebalanceSectors();
    }

    /** Normalize sector shares so they sum to approximately 100. */
    function rebalanceSectors() {
        if (!state.sectors) return;
        const keys = Object.keys(state.sectors);
        const total = keys.reduce((sum, k) => sum + state.sectors[k], 0);
        if (total <= 0) return;
        const scale = 100 / total;
        keys.forEach(k => {
            state.sectors[k] = round(state.sectors[k] * scale, 1);
        });
    }

    // ─── Step 7: Infrastructure Decay ────────────────────────────────
    function updateInfrastructure() {
        if (!state.infra) return;
        // Each subsystem loses 0.3-0.8 per year from deferred maintenance
        const decayRates = {
            transport: 0.6,
            energy: 0.7,
            digital: 0.4,
            water: 0.8,
            urban: 0.5
        };
        Object.keys(state.infra).forEach(key => {
            const decay = decayRates[key] || 0.5;
            state.infra[key] = clamp(
                round(state.infra[key] - decay, 1), 0, 100
            );
        });
    }

    // ─── Step 8: Institutional Drift ─────────────────────────────────
    function updateInstitutions() {
        if (!state.inst) return;

        // Corruption slowly increases unless actively fought
        state.inst.corruption = clamp(
            state.inst.corruption + 0.2, 0, 100
        );

        // Other institutional metrics drift slowly toward 50
        ['ruleOfLaw', 'bureaucracy', 'regulatory', 'stability'].forEach(key => {
            if (state.inst[key] === undefined) return;
            const current = state.inst[key];
            const drift = (50 - current) * 0.02; // 2% pull toward 50
            state.inst[key] = clamp(round(current + drift, 1), 0, 100);
        });
    }

    // ─── Step 9: Demographics ────────────────────────────────────────
    function updateDemographics() {
        if (!state.demo) return;

        // Life expectancy improves with health pillar
        const healthPillar = (state.pillars && state.pillars.health) ? state.pillars.health : 30;
        const leTarget = 60 + (healthPillar / 100) * 25; // range 60-85
        const leCurrent = state.demo.lifeExpectancy || 60;
        state.demo.lifeExpectancy = round(
            leCurrent + (leTarget - leCurrent) * 0.05, 1
        );

        // Literacy rate improves with education pillar
        const eduPillar = (state.pillars && state.pillars.education) ? state.pillars.education : 30;
        const litTarget = 50 + (eduPillar / 100) * 50; // range 50-100
        const litCurrent = state.demo.literacyRate || 60;
        state.demo.literacyRate = clamp(
            round(litCurrent + (litTarget - litCurrent) * 0.04, 1), 0, 100
        );

        // Dependency ratio shifts with age structure and development
        const devFactor = (state.devIndex || 20) / 100;
        state.demo.dependencyRatio = clamp(
            round(state.demo.dependencyRatio - devFactor * 0.3 + 0.1, 1), 30, 100
        );

        // Youth share slowly declines with development (demographic transition)
        if (state.demo.youthShare !== undefined) {
            state.demo.youthShare = clamp(
                round(state.demo.youthShare - devFactor * 0.1, 1), 15, 60
            );
        }
    }

    // ─── Step 10: Trade ──────────────────────────────────────────────
    function updateTrade() {
        if (!state.trade) return;

        // Exports grow with manufacturing share and trade openness
        const mfgShare = (state.sectors && state.sectors.manufacturing) ? state.sectors.manufacturing : 15;
        const openness = state.trade.openness || 30;
        const exportGrowth = (mfgShare / 100) * 0.03 + (openness / 100) * 0.02 + 0.01;
        state.trade.exports = round(
            Math.max(0.1, (state.trade.exports || 1) * (1 + exportGrowth)), 2
        );

        // Imports grow roughly with GDP
        const gdpGrowth = computeGDPGrowth();
        state.trade.imports = round(
            Math.max(0.1, (state.trade.imports || 1) * (1 + gdpGrowth * 0.8 + 0.01)), 2
        );

        // FDI grows with institutional quality + infrastructure + trade openness
        const instQuality = computeInstitutionalQuality();
        const infraAvg = state.infra ? objAvg(state.infra) : 30;
        const fdiGrowthRate = instQuality * 0.04 + (infraAvg / 100) * 0.03 + (openness / 100) * 0.02;
        const fdiMult = state.modifiers.fdiMult || 1;
        state.trade.fdiInflow = round(
            Math.max(0, (state.trade.fdiInflow || 0.5) * (1 + fdiGrowthRate) * fdiMult), 2
        );

        // Trade openness drifts slowly based on policies (captured in effects)
        // Natural slight increase from globalization pressures
        state.trade.openness = clamp(
            state.trade.openness + 0.1, 0, 100
        );
    }

    // ─── Step 11: Satisfaction ────────────────────────────────────────
    function updateSatisfaction(gdpGrowthRate) {
        if (state.satisfaction === undefined) state.satisfaction = 50;

        // GDP growth factor: positive growth raises satisfaction
        const growthSat = gdpGrowthRate * 50; // e.g., 5% growth => +2.5

        // Employment proxy: lower agriculture dominance = more formal employment
        const agriShare = (state.sectors && state.sectors.agriculture) ? state.sectors.agriculture : 40;
        const employmentSat = (100 - agriShare) / 100 * 5 - 2.5; // range roughly -2.5 to +2.5

        // Infrastructure quality
        const infraAvg = state.infra ? objAvg(state.infra) : 30;
        const infraSat = (infraAvg - 50) / 100 * 3; // positive when above 50

        // Institutional quality
        const instQuality = computeInstitutionalQuality();
        const instSat = (instQuality - 0.5) * 4; // positive when quality above 0.5

        // Inequality proxy: gap between gdpPerCapita and median approximation
        const inequalitySat = -Math.max(0, (state.gdpPerCapita || 1000) / 10000 - 0.5) * 2;

        // Modifier bonus
        const modSat = state.modifiers.satisfaction || 0;

        const delta = growthSat + employmentSat + infraSat + instSat + inequalitySat + modSat;

        // Satisfaction is sticky -- changes are dampened
        state.satisfaction = clamp(
            round(state.satisfaction + delta * 0.3, 1), 0, 100
        );
    }

    // ─── Step 12: Political Capital ──────────────────────────────────
    function updatePoliticalCapital() {
        if (state.politicalCapital === undefined) state.politicalCapital = 50;

        // Slowly regenerates toward a baseline driven by satisfaction
        const baseline = state.satisfaction * 0.6 + 20; // range 20-80
        const regen = (baseline - state.politicalCapital) * 0.1;
        state.politicalCapital = clamp(
            round(state.politicalCapital + regen, 1), 0, 100
        );
    }

    // ─── Step 15: Budget ─────────────────────────────────────────────
    function computeNextBudget(totalSpent) {
        // Tax rate: base 4% + institutional quality bonus
        const instAvg = state.inst ? (
            ((state.inst.ruleOfLaw || 30) + (state.inst.bureaucracy || 30) +
             (state.inst.regulatory || 30) + (state.inst.stability || 40)) / 4
        ) : 30;
        const taxRate = 0.04 + instAvg / 2000;

        // FDI contribution
        const fdiContrib = (state.trade && state.trade.fdiInflow) ? state.trade.fdiInflow * 0.1 : 0;

        // Aid factor: higher when poorer (decreases as country develops)
        const devIndex = state.devIndex || 20;
        const aidFactor = Math.max(0, (1 - devIndex / 100) * 2); // up to $2B for poorest

        // Debt service: percentage of debt
        const debtService = (state.debt || 0) * 0.05;

        // Budget multiplier from modifiers
        const budgetMult = state.modifiers.budgetMult || 1;

        const rawBudget = (state.gdp * taxRate + fdiContrib + aidFactor - debtService) * budgetMult;

        state.budget = round(Math.max(1, rawBudget), 1);
        state.budgetBase = state.budget;
    }

    // ─── Step 16: Debt ───────────────────────────────────────────────
    function updateDebt(totalSpent) {
        if (state.debt === undefined) state.debt = 0;

        // Debt increases if spending exceeded the base budget
        const budgetBase = state.budgetBase || state.budget || 5;
        if (totalSpent > budgetBase) {
            state.debt += (totalSpent - budgetBase);
        }

        // Small debt repayment from budget surplus
        if (totalSpent < budgetBase && state.debt > 0) {
            const repayment = Math.min(state.debt, (budgetBase - totalSpent) * 0.5);
            state.debt = Math.max(0, state.debt - repayment);
        }

        state.debt = round(state.debt, 2);
        state.debtToGdp = state.gdp > 0 ? round(state.debt / state.gdp, 3) : 0;
    }

    // ─── Reset per-turn modifiers ────────────────────────────────────
    function resetModifiers() {
        state.modifiers = {
            gdpGrowth: 0,
            satisfaction: 0,
            budgetMult: 1,
            fdiMult: 1,
            pillarBonus: {}
        };
    }

    // ─── Region Economy ──────────────────────────────────────────────
    function getRegionEconomy(regionId) {
        if (!state) return null;
        if (typeof Regions === 'undefined' || !Regions.getById) return null;

        const region = Regions.getById(regionId);
        if (!region) return null;

        return {
            gdp: round(state.gdp * (region.gdpShare || 0), 2),
            population: round(state.population * (region.popShare || 0), 2),
            devLevel: region.devLevel || 0
        };
    }

    // ─── Grade ───────────────────────────────────────────────────────
    function getGrade() {
        if (!state) return 'F';
        if (typeof Scoring !== 'undefined' && Scoring.getGrade) {
            return Scoring.getGrade(state.devIndex || 0);
        }
        // Fallback grading if Scoring module not loaded
        const d = state.devIndex || 0;
        if (d >= 90) return 'S';
        if (d >= 80) return 'A+';
        if (d >= 70) return 'A';
        if (d >= 60) return 'B+';
        if (d >= 50) return 'B';
        if (d >= 40) return 'C+';
        if (d >= 30) return 'C';
        if (d >= 20) return 'D';
        return 'F';
    }

    // ─── Public API ──────────────────────────────────────────────────
    return {
        init,
        getState,
        setState,
        advanceTurn,
        getGrade,
        getRegionEconomy
    };
})();
