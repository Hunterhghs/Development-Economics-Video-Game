const Scoring = (() => {
    // ---------------------
    // Private helpers
    // ---------------------

    function clamp(val, min, max) {
        return Math.max(min, Math.min(max, val));
    }

    function safeNum(val, fallback) {
        const n = Number(val);
        return Number.isFinite(n) ? n : fallback;
    }

    // Logarithmic mapping of gdpPerCapita to 0-100
    function mapIncomeScore(gdpPerCapita) {
        if (gdpPerCapita <= 0) return 0;
        const score = (Math.log(gdpPerCapita + 1) / Math.log(35001)) * 100;
        return clamp(score, 0, 100);
    }

    // Linear interpolation of life expectancy (40-82) to 0-100
    function mapLifeExpectancy(le) {
        if (le <= 40) return 0;
        if (le >= 82) return 100;
        return ((le - 40) / (82 - 40)) * 100;
    }

    // Extract sector share by name, defaulting to 0
    function sectorShare(sectors, name) {
        return safeNum(sectors && sectors[name], 0);
    }

    // ---------------------
    // computePillarScores
    // ---------------------

    function computePillarScores(state) {
        const sectors = state.sectors || {};
        const infra = state.infra || {};
        const inst = state.inst || {};
        const demo = state.demo || {};
        const trade = state.trade || {};
        const pillars = state.pillars || {};

        const agricultureShare = safeNum(sectors.agriculture, 0);
        const manufacturingShare = safeNum(sectors.manufacturing, 0);
        const servicesShare = safeNum(sectors.services, 0);
        const digitalShare = safeNum(sectors.digital, 0);
        const extractivesShare = safeNum(sectors.extractives, 0);

        const infraTransport = safeNum(infra.transport, 0);
        const infraEnergy = safeNum(infra.energy, 0);
        const infraDigital = safeNum(infra.digital, 0);
        const infraWater = safeNum(infra.water, 0);
        const infraUrban = safeNum(infra.urban, 0);

        const ruleOfLaw = safeNum(inst.ruleOfLaw, 0);
        const bureaucracy = safeNum(inst.bureaucracy, 0);
        const corruption = safeNum(inst.corruption, 50);
        const regulatory = safeNum(inst.regulatory, 0);
        const stability = safeNum(inst.stability, 0);

        const literacyRate = safeNum(demo.literacyRate, 0);
        const urbanization = safeNum(demo.urbanization, 0);
        const lifeExpectancy = safeNum(demo.lifeExpectancy, 40);

        const tradeOpenness = safeNum(trade.openness, 0);
        const satisfaction = safeNum(state.satisfaction, 50);
        const gdpPerCapita = safeNum(state.gdpPerCapita, 0);

        // Check active policies for environment bonuses
        const activePolicies = state.activePolicies || [];
        const envPolicyBonus = activePolicies.reduce((sum, pid) => {
            const id = (pid || '').toLowerCase();
            if (id.indexOf('environment') !== -1 ||
                id.indexOf('green') !== -1 ||
                id.indexOf('renewable') !== -1 ||
                id.indexOf('conservation') !== -1 ||
                id.indexOf('climate') !== -1) {
                return sum + 3;
            }
            return sum;
        }, 0);

        // --- INCOME ---
        // Logarithmic mapping with poverty penalty from high agriculture share
        const baseIncomeScore = mapIncomeScore(gdpPerCapita);
        const povertyPenalty = agricultureShare * 0.15; // high ag share = more poverty
        pillars.income = clamp(baseIncomeScore - povertyPenalty, 0, 100);

        // --- INSTITUTIONS ---
        // Average of five components (corruption inverted: 0=clean -> 100 contribution)
        const instScore = (ruleOfLaw + bureaucracy + regulatory + stability + (100 - corruption)) / 5;
        pillars.institutions = clamp(instScore, 0, 100);

        // --- EDUCATION ---
        // literacyRate (0.4) + education spending proxy from services/digital share (0.3) + urbanization access (0.3)
        const eduSpendingProxy = clamp((servicesShare + digitalShare) * 1.2, 0, 100);
        const eduAccessProxy = clamp(urbanization / 2, 0, 50);
        const eduScore = literacyRate * 0.4 + eduSpendingProxy * 0.3 + eduAccessProxy * 0.3;
        pillars.education = clamp(eduScore, 0, 100);

        // --- HEALTH ---
        // Life expectancy mapped linearly + water infrastructure bonus
        const healthBase = mapLifeExpectancy(lifeExpectancy);
        const waterBonus = infraWater * 0.2;
        pillars.health = clamp(healthBase * 0.8 + waterBonus, 0, 100);

        // --- INFRASTRUCTURE ---
        // Average of all 5 infra subsystems
        pillars.infrastructure = clamp(
            (infraTransport + infraEnergy + infraDigital + infraWater + infraUrban) / 5,
            0, 100
        );

        // --- SOCIAL PROTECTION ---
        // satisfaction * 0.3 + (100 - inequality_proxy) * 0.4 + institutional_quality * 0.3
        const inequalityProxy = agricultureShare; // rough: high agriculture = high inequality
        const institutionalQuality = pillars.institutions;
        const spScore = satisfaction * 0.3 + (100 - inequalityProxy) * 0.4 + institutionalQuality * 0.3;
        pillars.socialProtection = clamp(spScore, 0, 100);

        // --- ENVIRONMENT ---
        // Start at 60, penalize manufacturing+extractives, reward energy infra and policies
        const envScore = 60
            - (manufacturingShare + extractivesShare) * 0.3
            + infraEnergy * 0.2
            + envPolicyBonus;
        pillars.environment = clamp(envScore, 0, 100);

        // --- INNOVATION ---
        // digital sector share * 2 + digital infra * 0.3 + education pillar * 0.2 + trade openness * 0.1
        const innovScore = digitalShare * 2
            + infraDigital * 0.3
            + pillars.education * 0.2
            + tradeOpenness * 0.1;
        pillars.innovation = clamp(innovScore, 0, 100);

        // Apply any pillar bonuses from modifiers
        const pillarBonus = (state.modifiers && state.modifiers.pillarBonus) || {};
        const pillarKeys = [
            'income', 'institutions', 'education', 'health',
            'infrastructure', 'socialProtection', 'environment', 'innovation'
        ];
        for (let i = 0; i < pillarKeys.length; i++) {
            const key = pillarKeys[i];
            if (pillarBonus[key]) {
                pillars[key] = clamp(pillars[key] + safeNum(pillarBonus[key], 0), 0, 100);
            }
        }

        // Round to one decimal for display consistency
        for (let i = 0; i < pillarKeys.length; i++) {
            pillars[pillarKeys[i]] = Math.round(pillars[pillarKeys[i]] * 10) / 10;
        }

        // Write back to state
        state.pillars = pillars;
        return pillars;
    }

    // ---------------------
    // computeDevIndex
    // ---------------------

    function computeDevIndex(state) {
        // Ensure pillar scores are up to date
        const pillars = computePillarScores(state);

        const sum = pillars.income
            + pillars.institutions
            + pillars.education
            + pillars.health
            + pillars.infrastructure
            + pillars.socialProtection
            + pillars.environment
            + pillars.innovation;

        const devIndex = Math.round((sum / 8) * 10) / 10;
        state.devIndex = devIndex;
        return devIndex;
    }

    // ---------------------
    // getGrade
    // ---------------------

    function getGrade(devIndex) {
        if (devIndex >= 85) return 'S';
        if (devIndex >= 70) return 'A';
        if (devIndex >= 55) return 'B';
        if (devIndex >= 40) return 'C';
        if (devIndex >= 25) return 'D';
        return 'F';
    }

    // ---------------------
    // getEndGameReport
    // ---------------------

    function getEndGameReport(state) {
        const devIndex = safeNum(state.devIndex, computeDevIndex(state));
        const grade = getGrade(devIndex);
        const pillars = Object.assign({}, state.pillars || {});
        const gdpPerCapita = safeNum(state.gdpPerCapita, 0);
        const literacyRate = safeNum(state.demo && state.demo.literacyRate, 0);
        const lifeExpectancy = safeNum(state.demo && state.demo.lifeExpectancy, 0);
        const tradeOpenness = safeNum(state.trade && state.trade.openness, 0);
        const urbanization = safeNum(state.demo && state.demo.urbanization, 0);

        // Compute years played
        const turn = safeNum(state.turn, 0);
        const yearsPlayed = turn; // each turn = 1 year

        // GDP growth total
        const history = state.history || {};
        const gdpHistory = history.gdp || [];
        let gdpGrowthTotal = 0;
        if (gdpHistory.length >= 2) {
            const startGDP = gdpHistory[0];
            const endGDP = gdpHistory[gdpHistory.length - 1];
            if (startGDP > 0) {
                gdpGrowthTotal = Math.round(((endGDP - startGDP) / startGDP) * 10000) / 100; // percent with 2 decimals
            }
        }

        // Achievements
        const achievements = [];

        if (gdpPerCapita > 15000) {
            achievements.push('Reached high-income status');
        }
        if (gdpPerCapita > 35000) {
            achievements.push('Achieved developed-world income levels');
        }
        if (literacyRate > 98) {
            achievements.push('Universal literacy');
        }
        if (pillars.institutions > 80) {
            achievements.push('Institutional excellence');
        }
        if (pillars.health > 80) {
            achievements.push('World-class healthcare system');
        }
        if (pillars.infrastructure > 80) {
            achievements.push('Modern infrastructure network');
        }
        if (pillars.innovation > 80) {
            achievements.push('Innovation powerhouse');
        }
        if (pillars.environment > 75) {
            achievements.push('Environmental steward');
        }
        if (pillars.education > 85) {
            achievements.push('Education leader');
        }
        if (pillars.socialProtection > 80) {
            achievements.push('Strong social safety net');
        }
        if (devIndex >= 85) {
            achievements.push('Developed-world standards achieved');
        }
        if (lifeExpectancy >= 80) {
            achievements.push('Life expectancy above 80 years');
        }
        if (tradeOpenness >= 80) {
            achievements.push('Highly open economy');
        }
        if (urbanization >= 75) {
            achievements.push('Urbanized society');
        }
        if (gdpGrowthTotal >= 500) {
            achievements.push('Economic miracle (500%+ GDP growth)');
        }
        if (grade === 'S') {
            achievements.push('S-rank development achieved');
        }
        if (grade === 'F') {
            achievements.push('State collapse');
        }

        // No duplicate achievements
        const uniqueAchievements = [];
        const seen = {};
        for (let i = 0; i < achievements.length; i++) {
            if (!seen[achievements[i]]) {
                seen[achievements[i]] = true;
                uniqueAchievements.push(achievements[i]);
            }
        }

        return {
            grade: grade,
            devIndex: devIndex,
            pillars: pillars,
            achievements: uniqueAchievements,
            yearsPlayed: yearsPlayed,
            finalGDP: safeNum(state.gdp, 0),
            finalPopulation: safeNum(state.population, 0),
            gdpGrowthTotal: gdpGrowthTotal
        };
    }

    // ---------------------
    // Public API
    // ---------------------

    return {
        computeDevIndex: computeDevIndex,
        computePillarScores: computePillarScores,
        getGrade: getGrade,
        getEndGameReport: getEndGameReport
    };
})();
