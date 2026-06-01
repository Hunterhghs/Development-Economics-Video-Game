/**
 * Countries.js — Country Archetype Definitions
 * Convergence: The Development Economics Game
 *
 * Defines 6 country archetypes with complete starting states.
 * Public API: getAll(), getById(id), getStartingState(id)
 */
const Countries = (() => {

    // ---------------------------------------------------------------
    // Country meta definitions
    // ---------------------------------------------------------------
    const archetypes = [
        {
            id: 'coastal-hub',
            name: 'Azura',
            description: 'A coastal trading hub with a thriving port economy and moderate institutions. High inequality and weak social protection persist despite strong commercial ties to the global economy.',
            icon: '⚓',
            difficulty: 2,
            color: '#00b4d8'
        },
        {
            id: 'resource-rich',
            name: 'Petrallia',
            description: 'A resource-rich state flush with oil and mineral wealth but plagued by Dutch disease and institutional decay. Corruption runs deep and the manufacturing base has withered under easy commodity revenue.',
            icon: '⛏',
            difficulty: 3,
            color: '#f5c542'
        },
        {
            id: 'agricultural',
            name: 'Verdania',
            description: 'An agricultural heartland with fertile soil and a strong rural social fabric. Industrialization has barely begun, infrastructure is threadbare, and the economy remains tied to seasonal harvests.',
            icon: '🌾',
            difficulty: 3,
            color: '#00c77b'
        },
        {
            id: 'post-conflict',
            name: 'Nova Republic',
            description: 'A post-conflict nation rebuilding from the ashes of civil war. Infrastructure is shattered, trust is scarce, but a young and determined population offers a foundation for renewal.',
            icon: '🌟',
            difficulty: 5,
            color: '#ef4444'
        },
        {
            id: 'island-digital',
            name: 'Archipela',
            description: 'A small island nation betting on digital leapfrogging. An educated diaspora, high connectivity, and nimble governance give it an outsized chance to punch above its weight.',
            icon: '🌴',
            difficulty: 2,
            color: '#8b5cf6'
        },
        {
            id: 'continental-giant',
            name: 'Magnatera',
            description: 'A continental giant with a massive and diverse population spread across competing federal regions. Scale brings opportunity but also bureaucratic inertia and stubborn regional disparities.',
            icon: '🏛',
            difficulty: 4,
            color: '#f59e0b'
        }
    ];

    // ---------------------------------------------------------------
    // Starting state factories — one per archetype
    // ---------------------------------------------------------------

    function _makeBaseState(overrides) {
        const base = {
            year: 2025,
            turn: 1,
            maxTurns: 50,
            countryId: '',

            gdp: 0,
            gdpPerCapita: 0,
            population: 0,
            budget: 0,
            budgetBase: 0,
            debt: 0,
            debtToGdp: 0,

            pillars: {
                income: 0,
                institutions: 0,
                education: 0,
                health: 0,
                infrastructure: 0,
                socialProtection: 0,
                environment: 0,
                innovation: 0
            },

            sectors: {
                agriculture: 0,
                manufacturing: 0,
                services: 0,
                digital: 0,
                extractives: 0,
                publicSector: 0
            },

            infra: {
                transport: 0,
                energy: 0,
                digital: 0,
                water: 0,
                urban: 0
            },

            inst: {
                ruleOfLaw: 0,
                bureaucracy: 0,
                corruption: 50,
                regulatory: 0,
                stability: 0
            },

            demo: {
                growthRate: 0,
                urbanization: 0,
                youthShare: 0,
                dependencyRatio: 0,
                lifeExpectancy: 0,
                literacyRate: 0
            },

            trade: {
                openness: 0,
                fdiInflow: 0,
                exports: 0,
                imports: 0
            },

            satisfaction: 50,
            politicalCapital: 50,
            devIndex: 0,

            history: {
                gdp: [],
                devIndex: [],
                satisfaction: [],
                population: [],
                pillarSnapshots: []
            },

            activePolicies: [],
            eventLog: [],

            modifiers: {
                gdpGrowth: 0,
                satisfaction: 0,
                budgetMult: 1,
                fdiMult: 1,
                pillarBonus: {}
            }
        };

        // Deep merge overrides
        return _deepMerge(base, overrides);
    }

    function _deepMerge(target, source) {
        const result = Object.assign({}, target);
        for (const key in source) {
            if (
                source[key] &&
                typeof source[key] === 'object' &&
                !Array.isArray(source[key])
            ) {
                result[key] = _deepMerge(result[key] || {}, source[key]);
            } else {
                result[key] = source[key];
            }
        }
        return result;
    }

    function _seedHistory(state) {
        state.history.gdp = [state.gdp];
        state.history.devIndex = [state.devIndex];
        state.history.satisfaction = [state.satisfaction];
        state.history.population = [state.population];
        state.history.pillarSnapshots = [Object.assign({}, state.pillars)];
        return state;
    }

    // ---------------------------------------------------------------
    // Azura — Coastal Trading Hub
    // ---------------------------------------------------------------
    function _coastalHubState() {
        const state = _makeBaseState({
            countryId: 'coastal-hub',

            gdp: 85,
            gdpPerCapita: 3864,
            population: 22,
            budget: 10.2,
            budgetBase: 10.2,
            debt: 29.8,
            debtToGdp: 35,

            pillars: {
                income: 32,
                institutions: 35,
                education: 38,
                health: 34,
                infrastructure: 36,
                socialProtection: 18,
                environment: 40,
                innovation: 22
            },

            // Port/services economy. Services dominant, moderate manufacturing,
            // small ag and extractives, growing digital sector.
            // Sum: 12 + 16 + 42 + 8 + 6 + 16 = 100
            sectors: {
                agriculture: 12,
                manufacturing: 16,
                services: 42,
                digital: 8,
                extractives: 6,
                publicSector: 16
            },

            infra: {
                transport: 45,
                energy: 38,
                digital: 32,
                water: 30,
                urban: 42
            },

            inst: {
                ruleOfLaw: 36,
                bureaucracy: 34,
                corruption: 48,
                regulatory: 38,
                stability: 55
            },

            demo: {
                growthRate: 1.8,
                urbanization: 62,
                youthShare: 0.32,
                dependencyRatio: 0.52,
                lifeExpectancy: 68,
                literacyRate: 78
            },

            trade: {
                openness: 72,
                fdiInflow: 4.2,
                exports: 32,
                imports: 38
            },

            satisfaction: 48,
            politicalCapital: 52,
            devIndex: 32
        });

        return _seedHistory(state);
    }

    // ---------------------------------------------------------------
    // Petrallia — Resource-Rich State
    // ---------------------------------------------------------------
    function _resourceRichState() {
        const state = _makeBaseState({
            countryId: 'resource-rich',

            gdp: 180,
            gdpPerCapita: 4000,
            population: 45,
            budget: 28.8,
            budgetBase: 28.8,
            debt: 54,
            debtToGdp: 30,

            pillars: {
                income: 35,
                institutions: 22,
                education: 30,
                health: 28,
                infrastructure: 32,
                socialProtection: 20,
                environment: 18,
                innovation: 15
            },

            // Dutch disease: extractives dominant, manufacturing hollowed out,
            // large public sector from oil revenue distribution.
            // Sum: 10 + 8 + 28 + 4 + 30 + 20 = 100
            sectors: {
                agriculture: 10,
                manufacturing: 8,
                services: 28,
                digital: 4,
                extractives: 30,
                publicSector: 20
            },

            infra: {
                transport: 35,
                energy: 50,
                digital: 22,
                water: 28,
                urban: 38
            },

            inst: {
                ruleOfLaw: 24,
                bureaucracy: 22,
                corruption: 72,
                regulatory: 20,
                stability: 42
            },

            demo: {
                growthRate: 2.4,
                urbanization: 55,
                youthShare: 0.36,
                dependencyRatio: 0.58,
                lifeExpectancy: 65,
                literacyRate: 72
            },

            trade: {
                openness: 58,
                fdiInflow: 8.5,
                exports: 68,
                imports: 52
            },

            satisfaction: 42,
            politicalCapital: 55,
            devIndex: 25
        });

        return _seedHistory(state);
    }

    // ---------------------------------------------------------------
    // Verdania — Agricultural Heartland
    // ---------------------------------------------------------------
    function _agriculturalState() {
        const state = _makeBaseState({
            countryId: 'agricultural',

            gdp: 40,
            gdpPerCapita: 1429,
            population: 28,
            budget: 4.4,
            budgetBase: 4.4,
            debt: 10.8,
            debtToGdp: 27,

            pillars: {
                income: 18,
                institutions: 30,
                education: 28,
                health: 32,
                infrastructure: 15,
                socialProtection: 35,
                environment: 52,
                innovation: 10
            },

            // Agriculture-dominated employment with minimal industrial base.
            // Sum: 55 + 6 + 18 + 2 + 3 + 16 = 100
            sectors: {
                agriculture: 55,
                manufacturing: 6,
                services: 18,
                digital: 2,
                extractives: 3,
                publicSector: 16
            },

            infra: {
                transport: 18,
                energy: 20,
                digital: 12,
                water: 22,
                urban: 15
            },

            inst: {
                ruleOfLaw: 32,
                bureaucracy: 28,
                corruption: 42,
                regulatory: 26,
                stability: 58
            },

            demo: {
                growthRate: 2.6,
                urbanization: 28,
                youthShare: 0.38,
                dependencyRatio: 0.68,
                lifeExpectancy: 62,
                literacyRate: 64
            },

            trade: {
                openness: 35,
                fdiInflow: 1.2,
                exports: 12,
                imports: 16
            },

            satisfaction: 52,
            politicalCapital: 58,
            devIndex: 28
        });

        return _seedHistory(state);
    }

    // ---------------------------------------------------------------
    // Nova Republic — Post-Conflict Rebuilder
    // ---------------------------------------------------------------
    function _postConflictState() {
        const state = _makeBaseState({
            countryId: 'post-conflict',

            gdp: 12,
            gdpPerCapita: 1500,
            population: 8,
            budget: 1.6,
            budgetBase: 1.6,
            debt: 7.2,
            debtToGdp: 60,

            pillars: {
                income: 10,
                institutions: 12,
                education: 15,
                health: 12,
                infrastructure: 8,
                socialProtection: 10,
                environment: 22,
                innovation: 5
            },

            // Subsistence farming, large informal services, oversized
            // public/security sector from reconstruction, almost no industry.
            // Sum: 38 + 5 + 22 + 1 + 4 + 30 = 100
            sectors: {
                agriculture: 38,
                manufacturing: 5,
                services: 22,
                digital: 1,
                extractives: 4,
                publicSector: 30
            },

            infra: {
                transport: 10,
                energy: 8,
                digital: 6,
                water: 12,
                urban: 10
            },

            inst: {
                ruleOfLaw: 14,
                bureaucracy: 12,
                corruption: 65,
                regulatory: 10,
                stability: 22
            },

            demo: {
                growthRate: 3.2,
                urbanization: 32,
                youthShare: 0.42,
                dependencyRatio: 0.78,
                lifeExpectancy: 54,
                literacyRate: 48
            },

            trade: {
                openness: 22,
                fdiInflow: 0.4,
                exports: 2.8,
                imports: 5.6
            },

            satisfaction: 30,
            politicalCapital: 35,
            devIndex: 12
        });

        return _seedHistory(state);
    }

    // ---------------------------------------------------------------
    // Archipela — Island Digital Leapfrog
    // ---------------------------------------------------------------
    function _islandDigitalState() {
        const state = _makeBaseState({
            countryId: 'island-digital',

            gdp: 14,
            gdpPerCapita: 4667,
            population: 3,
            budget: 2.1,
            budgetBase: 2.1,
            debt: 4.5,
            debtToGdp: 32,

            pillars: {
                income: 38,
                institutions: 45,
                education: 55,
                health: 48,
                infrastructure: 30,
                socialProtection: 32,
                environment: 44,
                innovation: 42
            },

            // Small island: tourism-heavy services, growing digital sector,
            // tiny ag and manufacturing, almost no extractives.
            // Sum: 10 + 6 + 40 + 18 + 2 + 24 = 100
            sectors: {
                agriculture: 10,
                manufacturing: 6,
                services: 40,
                digital: 18,
                extractives: 2,
                publicSector: 24
            },

            infra: {
                transport: 28,
                energy: 32,
                digital: 40,
                water: 35,
                urban: 38
            },

            inst: {
                ruleOfLaw: 48,
                bureaucracy: 42,
                corruption: 30,
                regulatory: 44,
                stability: 62
            },

            demo: {
                growthRate: 1.2,
                urbanization: 52,
                youthShare: 0.28,
                dependencyRatio: 0.45,
                lifeExpectancy: 72,
                literacyRate: 92
            },

            trade: {
                openness: 65,
                fdiInflow: 1.8,
                exports: 5.2,
                imports: 7.8
            },

            satisfaction: 58,
            politicalCapital: 60,
            devIndex: 42
        });

        return _seedHistory(state);
    }

    // ---------------------------------------------------------------
    // Magnatera — Continental Giant
    // ---------------------------------------------------------------
    function _continentalGiantState() {
        const state = _makeBaseState({
            countryId: 'continental-giant',

            gdp: 450,
            gdpPerCapita: 2045,
            population: 220,
            budget: 49.5,
            budgetBase: 49.5,
            debt: 157.5,
            debtToGdp: 35,

            pillars: {
                income: 22,
                institutions: 28,
                education: 30,
                health: 26,
                infrastructure: 24,
                socialProtection: 22,
                environment: 30,
                innovation: 18
            },

            // Sprawling mixed economy: large agriculture, moderate
            // manufacturing, growing services, some extractives.
            // Sum: 30 + 14 + 26 + 5 + 10 + 15 = 100
            sectors: {
                agriculture: 30,
                manufacturing: 14,
                services: 26,
                digital: 5,
                extractives: 10,
                publicSector: 15
            },

            infra: {
                transport: 25,
                energy: 28,
                digital: 18,
                water: 22,
                urban: 26
            },

            inst: {
                ruleOfLaw: 30,
                bureaucracy: 26,
                corruption: 55,
                regulatory: 28,
                stability: 48
            },

            demo: {
                growthRate: 2.2,
                urbanization: 42,
                youthShare: 0.34,
                dependencyRatio: 0.62,
                lifeExpectancy: 64,
                literacyRate: 70
            },

            trade: {
                openness: 40,
                fdiInflow: 12.5,
                exports: 85,
                imports: 95
            },

            satisfaction: 44,
            politicalCapital: 45,
            devIndex: 25
        });

        return _seedHistory(state);
    }

    // ---------------------------------------------------------------
    // State factory lookup
    // ---------------------------------------------------------------
    const stateFactories = {
        'coastal-hub': _coastalHubState,
        'resource-rich': _resourceRichState,
        'agricultural': _agriculturalState,
        'post-conflict': _postConflictState,
        'island-digital': _islandDigitalState,
        'continental-giant': _continentalGiantState
    };

    // ---------------------------------------------------------------
    // Public API
    // ---------------------------------------------------------------

    /**
     * Returns an array of all country archetype descriptors.
     * Each object contains: id, name, description, icon, difficulty, color.
     */
    function getAll() {
        return archetypes.map(function (a) {
            return Object.assign({}, a);
        });
    }

    /**
     * Returns a single country archetype descriptor by id, or null.
     */
    function getById(id) {
        const found = archetypes.find(function (a) {
            return a.id === id;
        });
        return found ? Object.assign({}, found) : null;
    }

    /**
     * Returns a complete, deep-copied starting game state for the
     * given country id, or null if the id is not recognized.
     * The returned state matches the full SHARED STATE shape.
     */
    function getStartingState(id) {
        const factory = stateFactories[id];
        if (!factory) {
            return null;
        }
        // Each factory call produces a fresh object
        return factory();
    }

    return { getAll, getById, getStartingState };

})();
