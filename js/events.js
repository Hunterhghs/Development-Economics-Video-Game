/**
 * events.js — Event pool and trigger system for Convergence
 *
 * PUBLIC API:
 *   Events.init(countryId)          — Initialize with country-specific weighting
 *   Events.getRandomEvent(state)    — Get a weighted random event filtered by conditions
 *   Events.shouldTriggerEvent()     — 75% chance of triggering an event each turn
 *   Events.reset()                  — Clear used events list
 */
const Events = (() => {
    // -----------------------------------------------------------------------
    // Private state
    // -----------------------------------------------------------------------
    let _countryId = null;
    let _usedEvents = [];

    // -----------------------------------------------------------------------
    // Country-specific weight multipliers — tilts the event deck toward
    // events that are thematically appropriate for each archetype.
    // -----------------------------------------------------------------------
    const COUNTRY_WEIGHT_MODS = {
        'resource-rich':      { ECONOMIC: 1.4, CLIMATE: 1.1, TECHNOLOGY: 0.8 },
        'coastal-hub':        { ECONOMIC: 1.2, GLOBAL: 1.3, OPPORTUNITY: 1.2 },
        'agricultural':       { CLIMATE: 1.5, SOCIAL: 1.2, ECONOMIC: 1.1 },
        'post-conflict':      { POLITICAL: 1.5, SOCIAL: 1.3, OPPORTUNITY: 1.2 },
        'island-digital':     { TECHNOLOGY: 1.5, CLIMATE: 1.3, GLOBAL: 1.1 },
        'continental-giant':  { POLITICAL: 1.2, ECONOMIC: 1.3, SOCIAL: 1.2 }
    };

    // -----------------------------------------------------------------------
    // EVENT POOL — 48 events across 7 categories
    // -----------------------------------------------------------------------
    const POOL = [

        // ===================================================================
        // ECONOMIC (9 events)
        // ===================================================================
        {
            id: 'oil_price_surge',
            icon: '\u{1F6E2}️',
            tag: 'ECONOMIC',
            title: 'Oil Price Surge',
            desc: 'Global oil prices have spiked after OPEC production cuts and geopolitical tensions in the Middle East. Energy exporters stand to gain enormous windfall revenues, but import-dependent economies face mounting pressure on their trade balance.',
            choices: [
                {
                    label: 'Capture the Windfall',
                    desc: 'Channel surplus revenue into a sovereign wealth fund for future diversification.',
                    effects: {
                        pillars: { income: 4, innovation: -1 },
                        sectors: { extractives: 3, manufacturing: -1, services: -2 },
                        infra: {},
                        inst: {},
                        trade: { exports: 2 },
                        satisfaction: 3,
                        modifiers: { budgetMult: 1.15 }
                    }
                },
                {
                    label: 'Subsidize Fuel Prices',
                    desc: 'Shield consumers from rising costs to maintain social stability.',
                    effects: {
                        pillars: { socialProtection: 3 },
                        sectors: {},
                        infra: {},
                        inst: {},
                        trade: {},
                        satisfaction: 8,
                        modifiers: { budgetMult: 0.85 }
                    }
                }
            ],
            weight: 7,
            condition: (state) => state.sectors.extractives > 8
        },
        {
            id: 'global_recession',
            icon: '\u{1F4C9}',
            tag: 'ECONOMIC',
            title: 'Global Recession',
            desc: 'A financial crisis originating in developed economies has triggered a worldwide recession. Global demand is contracting, commodity prices are falling, and foreign investors are pulling capital back to safer markets.',
            choices: [
                {
                    label: 'Austerity Package',
                    desc: 'Slash government spending and tighten fiscal policy to weather the storm.',
                    effects: {
                        pillars: { income: -3, socialProtection: -4, institutions: 2 },
                        sectors: { publicSector: -2 },
                        infra: {},
                        inst: { stability: 3 },
                        trade: { fdiInflow: -1.5 },
                        satisfaction: -8,
                        modifiers: { budgetMult: 0.8 }
                    }
                },
                {
                    label: 'Counter-Cyclical Stimulus',
                    desc: 'Borrow and spend to prop up domestic demand and protect jobs.',
                    effects: {
                        pillars: { income: 1, infrastructure: 2 },
                        sectors: { publicSector: 3 },
                        infra: { transport: 2 },
                        inst: {},
                        trade: {},
                        satisfaction: 2,
                        modifiers: { gdpGrowth: -0.01, budgetMult: 1.1 }
                    }
                }
            ],
            weight: 5,
            condition: null
        },
        {
            id: 'currency_crisis',
            icon: '\u{1F4B1}',
            tag: 'ECONOMIC',
            title: 'Currency Crisis',
            desc: 'Speculative attacks and capital flight have caused the national currency to lose 35% of its value in two weeks. Import costs are surging, inflation is spiking, and central bank reserves are dangerously low.',
            choices: [
                {
                    label: 'Defend the Currency',
                    desc: 'Raise interest rates sharply and burn foreign reserves to stabilize the exchange rate.',
                    effects: {
                        pillars: { income: -2, institutions: 2 },
                        sectors: { manufacturing: -2 },
                        infra: {},
                        inst: { stability: 3, regulatory: 2 },
                        trade: { fdiInflow: -1 },
                        satisfaction: -5,
                        modifiers: { budgetMult: 0.9 }
                    }
                },
                {
                    label: 'Let It Float',
                    desc: 'Allow depreciation to make exports competitive and attract bargain-hunting investors.',
                    effects: {
                        pillars: { income: -1 },
                        sectors: { manufacturing: 2, agriculture: 1 },
                        infra: {},
                        inst: {},
                        trade: { exports: 2, fdiInflow: 1 },
                        satisfaction: -6,
                        modifiers: { fdiMult: 1.1 }
                    }
                }
            ],
            weight: 6,
            condition: (state) => state.inst.stability < 60
        },
        {
            id: 'inflation_spike',
            icon: '\u{1F525}',
            tag: 'ECONOMIC',
            title: 'Inflation Spike',
            desc: 'Consumer prices have jumped 18% year-over-year, driven by food costs and energy imports. Workers are demanding wage increases while businesses warn of layoffs if labor costs rise further.',
            choices: [
                {
                    label: 'Price Controls',
                    desc: 'Cap prices on essential goods to protect the poorest households.',
                    effects: {
                        pillars: { socialProtection: 3, income: -2 },
                        sectors: { agriculture: -2 },
                        infra: {},
                        inst: { regulatory: -2 },
                        trade: {},
                        satisfaction: 4,
                        modifiers: { gdpGrowth: -0.005 }
                    }
                },
                {
                    label: 'Tight Monetary Policy',
                    desc: 'Let the central bank raise rates and endure short-term economic pain.',
                    effects: {
                        pillars: { institutions: 3, income: -1 },
                        sectors: {},
                        infra: {},
                        inst: { stability: 3 },
                        trade: {},
                        satisfaction: -6,
                        modifiers: { gdpGrowth: -0.01 }
                    }
                }
            ],
            weight: 6,
            condition: null
        },
        {
            id: 'commodity_boom',
            icon: '\u{1F331}',
            tag: 'ECONOMIC',
            title: 'Commodity Boom',
            desc: 'Global demand for agricultural commodities and raw materials has surged. Your country\'s primary exports are fetching record prices, and foreign buyers are lining up with long-term contracts.',
            choices: [
                {
                    label: 'Maximize Exports',
                    desc: 'Ramp up commodity production and ride the boom for all it is worth.',
                    effects: {
                        pillars: { income: 5, environment: -4 },
                        sectors: { agriculture: 3, extractives: 2, manufacturing: -2 },
                        infra: {},
                        inst: {},
                        trade: { exports: 4, openness: 3 },
                        satisfaction: 4,
                        modifiers: { gdpGrowth: 0.02 }
                    }
                },
                {
                    label: 'Value-Added Processing',
                    desc: 'Invest in processing facilities to export finished goods instead of raw materials.',
                    effects: {
                        pillars: { income: 2, innovation: 3, environment: -1 },
                        sectors: { manufacturing: 3 },
                        infra: {},
                        inst: {},
                        trade: { exports: 2 },
                        satisfaction: 1,
                        modifiers: { budgetMult: 0.9, gdpGrowth: 0.01 }
                    }
                }
            ],
            weight: 6,
            condition: (state) => state.sectors.agriculture > 15 || state.sectors.extractives > 10
        },
        {
            id: 'manufacturing_surge',
            icon: '\u{1F3ED}',
            tag: 'ECONOMIC',
            title: 'Manufacturing Surge',
            desc: 'Rising labor costs in Asia are driving multinational manufacturers to seek new production bases. Several major firms are scouting your country for factory sites, promising thousands of jobs.',
            choices: [
                {
                    label: 'Special Economic Zones',
                    desc: 'Offer tax holidays and deregulated zones to attract the factories quickly.',
                    effects: {
                        pillars: { income: 4, institutions: -2 },
                        sectors: { manufacturing: 5, services: -2 },
                        infra: {},
                        inst: { regulatory: -3 },
                        trade: { fdiInflow: 3, exports: 2 },
                        satisfaction: 5,
                        modifiers: { fdiMult: 1.2 }
                    }
                },
                {
                    label: 'Negotiate Strong Terms',
                    desc: 'Require local hiring quotas, technology transfer, and environmental standards.',
                    effects: {
                        pillars: { income: 2, innovation: 3, environment: 1 },
                        sectors: { manufacturing: 2 },
                        infra: {},
                        inst: { regulatory: 3 },
                        trade: { fdiInflow: 1 },
                        satisfaction: 2,
                        modifiers: { fdiMult: 1.05 }
                    }
                }
            ],
            weight: 5,
            condition: (state) => state.infra.transport > 30
        },
        {
            id: 'fdi_megadeal',
            icon: '\u{1F4BC}',
            tag: 'ECONOMIC',
            title: 'FDI Megadeal',
            desc: 'A Fortune 500 company is proposing a $2 billion investment to build a regional headquarters and technology campus in your country. The deal could transform your economy but comes with significant demands.',
            choices: [
                {
                    label: 'Accept Their Terms',
                    desc: 'Grant the requested tax exemptions and land concessions to secure the deal.',
                    effects: {
                        pillars: { income: 5, innovation: 4, institutions: -3 },
                        sectors: { services: 3, digital: 3 },
                        infra: { digital: 3 },
                        inst: { regulatory: -2 },
                        trade: { fdiInflow: 5 },
                        satisfaction: 3,
                        modifiers: { fdiMult: 1.25, gdpGrowth: 0.015 }
                    }
                },
                {
                    label: 'Counter-Propose',
                    desc: 'Push for better terms including local supplier requirements and profit sharing.',
                    effects: {
                        pillars: { income: 2, innovation: 2, institutions: 2 },
                        sectors: { services: 1, digital: 1 },
                        infra: {},
                        inst: { regulatory: 3 },
                        trade: { fdiInflow: 2 },
                        satisfaction: 1,
                        modifiers: { fdiMult: 1.08 }
                    }
                }
            ],
            weight: 4,
            condition: (state) => state.infra.digital > 25 && state.inst.ruleOfLaw > 30
        },
        {
            id: 'remittance_wave',
            icon: '\u{1F4E8}',
            tag: 'ECONOMIC',
            title: 'Remittance Wave',
            desc: 'Diaspora remittances have surged 40% this year, now exceeding foreign aid inflows. The influx of hard currency is boosting household consumption but may be discouraging local entrepreneurship.',
            choices: [
                {
                    label: 'Remittance Investment Scheme',
                    desc: 'Create matching-fund programs to channel remittances into productive local businesses.',
                    effects: {
                        pillars: { income: 3, innovation: 2 },
                        sectors: { services: 2 },
                        infra: {},
                        inst: {},
                        trade: {},
                        satisfaction: 3,
                        modifiers: { gdpGrowth: 0.01, budgetMult: 0.95 }
                    }
                },
                {
                    label: 'Let the Market Decide',
                    desc: 'Allow remittance flows to boost consumption and let the private sector adapt.',
                    effects: {
                        pillars: { income: 2, socialProtection: 2 },
                        sectors: { services: 3 },
                        infra: {},
                        inst: {},
                        trade: {},
                        satisfaction: 5,
                        modifiers: { gdpGrowth: 0.005 }
                    }
                }
            ],
            weight: 6,
            condition: null
        },
        {
            id: 'debt_distress',
            icon: '\u{1F4C4}',
            tag: 'ECONOMIC',
            title: 'Sovereign Debt Distress',
            desc: 'International credit agencies have downgraded your country\'s debt rating. Borrowing costs are rising sharply and some creditors are demanding early repayment. The fiscal situation is becoming unsustainable.',
            choices: [
                {
                    label: 'IMF Restructuring',
                    desc: 'Accept an IMF bailout package with strict conditionality and austerity measures.',
                    effects: {
                        pillars: { institutions: 4, socialProtection: -5, income: -2 },
                        sectors: { publicSector: -3 },
                        infra: {},
                        inst: { regulatory: 3, stability: 2 },
                        trade: {},
                        satisfaction: -10,
                        modifiers: { budgetMult: 0.8 }
                    }
                },
                {
                    label: 'Negotiate Bilaterally',
                    desc: 'Seek debt relief directly from creditors while avoiding external conditionality.',
                    effects: {
                        pillars: { institutions: 1, income: -1 },
                        sectors: {},
                        infra: {},
                        inst: { stability: -2 },
                        trade: { fdiInflow: -2 },
                        satisfaction: -3,
                        modifiers: { budgetMult: 0.9 }
                    }
                }
            ],
            weight: 4,
            condition: (state) => state.debtToGdp > 60
        },

        // ===================================================================
        // POLITICAL (7 events)
        // ===================================================================
        {
            id: 'national_elections',
            icon: '\u{1F5F3}️',
            tag: 'POLITICAL',
            title: 'National Elections',
            desc: 'National elections are approaching and the campaign season is heating up. Opposition candidates are criticizing the current development strategy and promising radical change to voters.',
            choices: [
                {
                    label: 'Popular Spending Spree',
                    desc: 'Announce a wave of popular welfare programs and public works to win votes.',
                    effects: {
                        pillars: { socialProtection: 3 },
                        sectors: { publicSector: 2 },
                        infra: { urban: 2 },
                        inst: { stability: -2 },
                        trade: {},
                        satisfaction: 10,
                        modifiers: { budgetMult: 0.82 }
                    }
                },
                {
                    label: 'Stay the Course',
                    desc: 'Run on your development record and risk electoral backlash.',
                    effects: {
                        pillars: { institutions: 3 },
                        sectors: {},
                        infra: {},
                        inst: { stability: 3, ruleOfLaw: 2 },
                        trade: {},
                        satisfaction: -3,
                        modifiers: {}
                    }
                }
            ],
            weight: 6,
            condition: (state) => state.turn % 5 === 0 || state.turn % 5 === 4
        },
        {
            id: 'anti_corruption_scandal',
            icon: '\u{1F4F0}',
            tag: 'POLITICAL',
            title: 'Anti-Corruption Scandal',
            desc: 'Investigative journalists have exposed a massive corruption ring involving senior government officials and major infrastructure contractors. Millions in public funds were siphoned off. Citizens are furious.',
            choices: [
                {
                    label: 'Full Investigation',
                    desc: 'Launch a transparent public inquiry and prosecute all involved, regardless of political cost.',
                    effects: {
                        pillars: { institutions: 6 },
                        sectors: {},
                        infra: {},
                        inst: { corruption: -8, ruleOfLaw: 5, stability: -3 },
                        trade: {},
                        satisfaction: 5,
                        modifiers: { fdiMult: 1.1 }
                    }
                },
                {
                    label: 'Quiet Reshuffle',
                    desc: 'Remove the most visible offenders and implement reforms behind the scenes.',
                    effects: {
                        pillars: { institutions: 2 },
                        sectors: {},
                        infra: {},
                        inst: { corruption: -3, stability: 2 },
                        trade: {},
                        satisfaction: -4,
                        modifiers: {}
                    }
                }
            ],
            weight: 6,
            condition: (state) => state.inst.corruption > 40
        },
        {
            id: 'regional_autonomy_demand',
            icon: '\u{1F3F4}',
            tag: 'POLITICAL',
            title: 'Regional Autonomy Demand',
            desc: 'A wealthy and resource-rich region is demanding greater fiscal autonomy, threatening to withhold tax revenues. The movement has popular support locally but could fracture the national budget system.',
            choices: [
                {
                    label: 'Grant Devolution',
                    desc: 'Transfer significant fiscal powers to regional governments to maintain unity.',
                    effects: {
                        pillars: { institutions: 3 },
                        sectors: {},
                        infra: {},
                        inst: { stability: 3, bureaucracy: -3 },
                        trade: {},
                        satisfaction: 4,
                        modifiers: { budgetMult: 0.88 }
                    }
                },
                {
                    label: 'Assert Central Authority',
                    desc: 'Reject demands firmly and reinforce central government control over revenues.',
                    effects: {
                        pillars: { institutions: -2 },
                        sectors: {},
                        infra: {},
                        inst: { stability: -4, bureaucracy: 2 },
                        trade: {},
                        satisfaction: -6,
                        modifiers: { budgetMult: 1.05 }
                    }
                }
            ],
            weight: 5,
            condition: (state) => state.turn > 8
        },
        {
            id: 'military_tensions',
            icon: '\u{2694}️',
            tag: 'POLITICAL',
            title: 'Military Tensions',
            desc: 'Tensions with a neighboring country have escalated after a border incident. Military hawks are calling for increased defense spending, while diplomats urge restraint. International investors are watching nervously.',
            choices: [
                {
                    label: 'Military Buildup',
                    desc: 'Increase defense spending and deploy troops to the border as a show of strength.',
                    effects: {
                        pillars: { institutions: -2, socialProtection: -3 },
                        sectors: { publicSector: 3 },
                        infra: {},
                        inst: { stability: -3 },
                        trade: { fdiInflow: -2 },
                        satisfaction: -4,
                        modifiers: { budgetMult: 0.82, fdiMult: 0.85 }
                    }
                },
                {
                    label: 'Diplomatic Solution',
                    desc: 'Pursue multilateral mediation and offer bilateral trade talks to de-escalate.',
                    effects: {
                        pillars: { institutions: 3 },
                        sectors: {},
                        infra: {},
                        inst: { stability: 3 },
                        trade: { openness: 3 },
                        satisfaction: 2,
                        modifiers: { fdiMult: 1.05 }
                    }
                }
            ],
            weight: 4,
            condition: null
        },
        {
            id: 'policy_scandal',
            icon: '\u{1F6A8}',
            tag: 'POLITICAL',
            title: 'Policy Scandal',
            desc: 'A flagship government program has been revealed as deeply flawed: funds were misallocated, outcomes fabricated, and vulnerable populations harmed. The media is demanding accountability.',
            choices: [
                {
                    label: 'Public Accountability',
                    desc: 'Admit the failure openly, compensate affected communities, and redesign the program.',
                    effects: {
                        pillars: { institutions: 4, socialProtection: 2 },
                        sectors: {},
                        infra: {},
                        inst: { ruleOfLaw: 3, corruption: -3 },
                        trade: {},
                        satisfaction: -2,
                        modifiers: { budgetMult: 0.92 }
                    }
                },
                {
                    label: 'Damage Control',
                    desc: 'Spin the narrative, replace a few officials, and quietly redirect remaining funds.',
                    effects: {
                        pillars: { institutions: -2 },
                        sectors: {},
                        infra: {},
                        inst: { corruption: 3 },
                        trade: {},
                        satisfaction: -5,
                        modifiers: {}
                    }
                }
            ],
            weight: 5,
            condition: (state) => state.inst.corruption > 30
        },
        {
            id: 'coalition_collapse',
            icon: '\u{1F91D}',
            tag: 'POLITICAL',
            title: 'Coalition Collapse',
            desc: 'The governing coalition has fractured over disagreements about economic reform. Key allies are defecting and legislative gridlock threatens to halt the entire development agenda.',
            choices: [
                {
                    label: 'Concessions to Allies',
                    desc: 'Offer cabinet positions and policy compromises to bring defectors back.',
                    effects: {
                        pillars: { institutions: -2 },
                        sectors: {},
                        infra: {},
                        inst: { stability: 3, bureaucracy: -3 },
                        trade: {},
                        satisfaction: -3,
                        modifiers: { budgetMult: 0.95 }
                    }
                },
                {
                    label: 'Snap Elections',
                    desc: 'Call early elections and appeal directly to the people for a fresh mandate.',
                    effects: {
                        pillars: { institutions: 3 },
                        sectors: {},
                        infra: {},
                        inst: { stability: -5 },
                        trade: { fdiInflow: -1 },
                        satisfaction: 2,
                        modifiers: {}
                    }
                }
            ],
            weight: 4,
            condition: (state) => state.politicalCapital < 50
        },
        {
            id: 'judicial_reform_movement',
            icon: '\u{2696}️',
            tag: 'POLITICAL',
            title: 'Judicial Reform Movement',
            desc: 'Civil society organizations and the legal community are demanding sweeping reforms to the judiciary. Courts are backlogged, judges are underpaid, and public trust in the legal system is at historic lows.',
            choices: [
                {
                    label: 'Comprehensive Reform',
                    desc: 'Fund a multi-year judicial modernization program with international assistance.',
                    effects: {
                        pillars: { institutions: 5 },
                        sectors: {},
                        infra: {},
                        inst: { ruleOfLaw: 6, corruption: -4, bureaucracy: 3 },
                        trade: {},
                        satisfaction: 3,
                        modifiers: { budgetMult: 0.88, fdiMult: 1.1 }
                    }
                },
                {
                    label: 'Incremental Steps',
                    desc: 'Hire more judges and digitize case management without structural changes.',
                    effects: {
                        pillars: { institutions: 2 },
                        sectors: {},
                        infra: {},
                        inst: { ruleOfLaw: 2, bureaucracy: 1 },
                        trade: {},
                        satisfaction: 0,
                        modifiers: { budgetMult: 0.95 }
                    }
                }
            ],
            weight: 5,
            condition: (state) => state.inst.ruleOfLaw < 50
        },

        // ===================================================================
        // CLIMATE (7 events)
        // ===================================================================
        {
            id: 'severe_drought',
            icon: '\u{2600}️',
            tag: 'CLIMATE',
            title: 'Severe Drought',
            desc: 'The worst drought in decades is devastating agricultural regions. Crop yields have fallen 40%, food prices are soaring, and rural communities face famine. International agencies are offering emergency aid.',
            choices: [
                {
                    label: 'Emergency Food Imports',
                    desc: 'Spend heavily on food imports and distribution to prevent starvation.',
                    effects: {
                        pillars: { health: 2, socialProtection: 2, environment: -1 },
                        sectors: { agriculture: -4 },
                        infra: {},
                        inst: {},
                        trade: { imports: 3 },
                        satisfaction: -3,
                        modifiers: { budgetMult: 0.82 }
                    }
                },
                {
                    label: 'Irrigation Investment',
                    desc: 'Use the crisis to fast-track drought-resistant agriculture and water infrastructure.',
                    effects: {
                        pillars: { environment: 3, infrastructure: 3 },
                        sectors: { agriculture: -2 },
                        infra: { water: 5 },
                        inst: {},
                        trade: {},
                        satisfaction: -6,
                        modifiers: { budgetMult: 0.78 }
                    }
                }
            ],
            weight: 6,
            condition: (state) => state.pillars.environment < 50
        },
        {
            id: 'major_flooding',
            icon: '\u{1F30A}',
            tag: 'CLIMATE',
            title: 'Major Flooding',
            desc: 'Unprecedented rainfall has caused catastrophic flooding across coastal and river regions. Roads and bridges are washed out, tens of thousands are displaced, and economic losses are mounting by the hour.',
            choices: [
                {
                    label: 'Emergency Relief',
                    desc: 'Deploy the military for rescue operations and set up emergency shelters.',
                    effects: {
                        pillars: { infrastructure: -4, socialProtection: 2 },
                        sectors: {},
                        infra: { transport: -5, urban: -3 },
                        inst: {},
                        trade: {},
                        satisfaction: -4,
                        modifiers: { budgetMult: 0.85, gdpGrowth: -0.01 }
                    }
                },
                {
                    label: 'Build Back Better',
                    desc: 'Accept short-term pain to rebuild with flood-resistant infrastructure and zoning.',
                    effects: {
                        pillars: { infrastructure: 2, environment: 3 },
                        sectors: {},
                        infra: { transport: -2, water: 3 },
                        inst: {},
                        trade: {},
                        satisfaction: -8,
                        modifiers: { budgetMult: 0.75, gdpGrowth: -0.015 }
                    }
                }
            ],
            weight: 7,
            condition: (state) => state.pillars.environment < 45
        },
        {
            id: 'cyclone',
            icon: '\u{1F300}',
            tag: 'CLIMATE',
            title: 'Cyclone',
            desc: 'A Category 4 cyclone has made landfall, devastating coastal communities. Wind damage to buildings is extensive, power lines are down across three regions, and the port is badly damaged.',
            choices: [
                {
                    label: 'International Appeal',
                    desc: 'Request international disaster assistance and focus on immediate humanitarian needs.',
                    effects: {
                        pillars: { infrastructure: -5, health: -2 },
                        sectors: {},
                        infra: { energy: -4, transport: -3 },
                        inst: {},
                        trade: { exports: -2 },
                        satisfaction: -5,
                        modifiers: { budgetMult: 1.05, gdpGrowth: -0.02 }
                    }
                },
                {
                    label: 'Self-Reliant Recovery',
                    desc: 'Mobilize domestic resources for reconstruction to build national resilience capacity.',
                    effects: {
                        pillars: { infrastructure: -2, institutions: 2 },
                        sectors: {},
                        infra: { energy: -2, transport: -1 },
                        inst: { stability: 2 },
                        trade: {},
                        satisfaction: -7,
                        modifiers: { budgetMult: 0.7, gdpGrowth: -0.02 }
                    }
                }
            ],
            weight: 4,
            condition: null
        },
        {
            id: 'heat_wave',
            icon: '\u{1F321}️',
            tag: 'CLIMATE',
            title: 'Heat Wave',
            desc: 'Temperatures have exceeded 45 degrees Celsius for three consecutive weeks. Hospitals are overwhelmed with heat-related illness, agricultural workers cannot labor outdoors, and the power grid is straining under air conditioning demand.',
            choices: [
                {
                    label: 'Emergency Cooling Centers',
                    desc: 'Open public cooling centers and distribute water while extending power plant operations.',
                    effects: {
                        pillars: { health: 2, socialProtection: 2, environment: -2 },
                        sectors: { agriculture: -2 },
                        infra: { energy: -2 },
                        inst: {},
                        trade: {},
                        satisfaction: -3,
                        modifiers: { budgetMult: 0.9, gdpGrowth: -0.005 }
                    }
                },
                {
                    label: 'Climate Adaptation Plan',
                    desc: 'Launch an urban greening and building retrofit program for long-term heat resilience.',
                    effects: {
                        pillars: { environment: 4, infrastructure: 2 },
                        sectors: {},
                        infra: { urban: 3 },
                        inst: {},
                        trade: {},
                        satisfaction: -5,
                        modifiers: { budgetMult: 0.82 }
                    }
                }
            ],
            weight: 5,
            condition: (state) => state.pillars.environment < 40
        },
        {
            id: 'water_crisis',
            icon: '\u{1F6B0}',
            tag: 'CLIMATE',
            title: 'Water Crisis',
            desc: 'Aquifer depletion and aging pipe networks have created a severe water shortage in urban areas. Residents queue for hours at community taps. Waterborne diseases are on the rise in informal settlements.',
            choices: [
                {
                    label: 'Desalination Plants',
                    desc: 'Build energy-intensive desalination infrastructure for a permanent water supply.',
                    effects: {
                        pillars: { infrastructure: 4, environment: -2, health: 2 },
                        sectors: {},
                        infra: { water: 6, energy: -2 },
                        inst: {},
                        trade: {},
                        satisfaction: 2,
                        modifiers: { budgetMult: 0.78 }
                    }
                },
                {
                    label: 'Conservation & Repair',
                    desc: 'Fix leaking pipes, implement water rationing, and promote conservation.',
                    effects: {
                        pillars: { infrastructure: 2, environment: 2, health: 1 },
                        sectors: {},
                        infra: { water: 4 },
                        inst: {},
                        trade: {},
                        satisfaction: -4,
                        modifiers: { budgetMult: 0.9 }
                    }
                }
            ],
            weight: 6,
            condition: (state) => state.infra.water < 45
        },
        {
            id: 'deforestation_crisis',
            icon: '\u{1FAB5}',
            tag: 'CLIMATE',
            title: 'Deforestation Crisis',
            desc: 'Satellite imagery reveals that the country has lost 12% of its forest cover in the past five years. Illegal logging operations are rampant, biodiversity is crashing, and downstream flooding is worsening.',
            choices: [
                {
                    label: 'Enforcement Crackdown',
                    desc: 'Deploy rangers, impose harsh penalties, and ban log exports to halt deforestation.',
                    effects: {
                        pillars: { environment: 6, income: -2 },
                        sectors: { extractives: -3 },
                        infra: {},
                        inst: { ruleOfLaw: 2 },
                        trade: { exports: -1 },
                        satisfaction: -3,
                        modifiers: {}
                    }
                },
                {
                    label: 'Community Forestry',
                    desc: 'Give local communities forest management rights and sustainable harvesting licenses.',
                    effects: {
                        pillars: { environment: 3, socialProtection: 2 },
                        sectors: { agriculture: 1 },
                        infra: {},
                        inst: {},
                        trade: {},
                        satisfaction: 2,
                        modifiers: { budgetMult: 0.95 }
                    }
                }
            ],
            weight: 5,
            condition: (state) => state.pillars.environment < 35
        },
        {
            id: 'coastal_erosion',
            icon: '\u{1F3D6}️',
            tag: 'CLIMATE',
            title: 'Coastal Erosion Emergency',
            desc: 'Rising sea levels and storm surges are rapidly eroding the coastline. Entire fishing villages are being swallowed by the sea, and a major port city is projected to lose 15% of its land area within a decade.',
            choices: [
                {
                    label: 'Sea Wall Construction',
                    desc: 'Build massive sea defenses to protect existing coastal infrastructure and communities.',
                    effects: {
                        pillars: { infrastructure: 3, environment: -1 },
                        sectors: {},
                        infra: { urban: 2 },
                        inst: {},
                        trade: {},
                        satisfaction: 2,
                        modifiers: { budgetMult: 0.78, gdpGrowth: -0.005 }
                    }
                },
                {
                    label: 'Managed Retreat',
                    desc: 'Relocate vulnerable communities inland and establish new economic zones away from the coast.',
                    effects: {
                        pillars: { environment: 4, socialProtection: 2, infrastructure: -2 },
                        sectors: {},
                        infra: { urban: -2 },
                        inst: {},
                        trade: {},
                        satisfaction: -7,
                        modifiers: { budgetMult: 0.85 }
                    }
                }
            ],
            weight: 4,
            condition: (state) => state.turn > 10
        },

        // ===================================================================
        // TECHNOLOGY (7 events)
        // ===================================================================
        {
            id: 'ai_adoption_wave',
            icon: '\u{1F916}',
            tag: 'TECHNOLOGY',
            title: 'AI Adoption Wave',
            desc: 'Artificial intelligence tools are transforming industries worldwide. Your country can leapfrog traditional development stages, but widespread automation threatens jobs in call centers, data entry, and basic manufacturing.',
            choices: [
                {
                    label: 'Embrace AI Fully',
                    desc: 'Invest in AI training, data centers, and a national AI strategy to ride the wave.',
                    effects: {
                        pillars: { innovation: 6, education: 2, income: 2 },
                        sectors: { digital: 4, services: -2, manufacturing: -2 },
                        infra: { digital: 3 },
                        inst: {},
                        trade: {},
                        satisfaction: -3,
                        modifiers: { gdpGrowth: 0.015 }
                    }
                },
                {
                    label: 'Cautious Adoption',
                    desc: 'Regulate AI deployment to protect jobs while investing in worker retraining programs.',
                    effects: {
                        pillars: { innovation: 2, education: 3, socialProtection: 2 },
                        sectors: { digital: 2 },
                        infra: {},
                        inst: { regulatory: 2 },
                        trade: {},
                        satisfaction: 3,
                        modifiers: { gdpGrowth: 0.005 }
                    }
                }
            ],
            weight: 6,
            condition: (state) => state.turn > 5
        },
        {
            id: 'mobile_banking_boom',
            icon: '\u{1F4F1}',
            tag: 'TECHNOLOGY',
            title: 'Mobile Banking Boom',
            desc: 'Mobile money adoption is exploding, with unbanked populations finally gaining access to financial services. Transaction volumes have tripled and fintech startups are attracting global attention.',
            choices: [
                {
                    label: 'Light-Touch Regulation',
                    desc: 'Let the market innovate freely with minimal regulatory oversight.',
                    effects: {
                        pillars: { innovation: 4, income: 3, institutions: -1 },
                        sectors: { digital: 3, services: 2 },
                        infra: { digital: 2 },
                        inst: { regulatory: -2 },
                        trade: { fdiInflow: 2 },
                        satisfaction: 5,
                        modifiers: { fdiMult: 1.15 }
                    }
                },
                {
                    label: 'Consumer Protection First',
                    desc: 'Implement strong consumer protection, anti-fraud, and data privacy regulations.',
                    effects: {
                        pillars: { innovation: 2, institutions: 3 },
                        sectors: { digital: 2 },
                        infra: {},
                        inst: { regulatory: 4 },
                        trade: { fdiInflow: 1 },
                        satisfaction: 3,
                        modifiers: { fdiMult: 1.05 }
                    }
                }
            ],
            weight: 7,
            condition: (state) => state.infra.digital > 20
        },
        {
            id: 'renewable_breakthrough',
            icon: '\u{2600}️',
            tag: 'TECHNOLOGY',
            title: 'Renewable Cost Breakthrough',
            desc: 'Solar panel costs have dropped 60% in a single year due to manufacturing advances. Your country has abundant sunshine and the opportunity to leapfrog fossil fuel dependency entirely.',
            choices: [
                {
                    label: 'National Solar Program',
                    desc: 'Launch a massive government-funded solar installation program across all regions.',
                    effects: {
                        pillars: { environment: 5, infrastructure: 4, innovation: 3 },
                        sectors: { extractives: -3 },
                        infra: { energy: 6 },
                        inst: {},
                        trade: { imports: -1 },
                        satisfaction: 4,
                        modifiers: { budgetMult: 0.8 }
                    }
                },
                {
                    label: 'Private Sector Incentives',
                    desc: 'Offer feed-in tariffs and tax breaks to attract private renewable energy investment.',
                    effects: {
                        pillars: { environment: 3, infrastructure: 2, innovation: 2 },
                        sectors: {},
                        infra: { energy: 3 },
                        inst: { regulatory: 2 },
                        trade: { fdiInflow: 2 },
                        satisfaction: 2,
                        modifiers: { fdiMult: 1.1 }
                    }
                }
            ],
            weight: 6,
            condition: null
        },
        {
            id: 'cybersecurity_threat',
            icon: '\u{1F6E1}️',
            tag: 'TECHNOLOGY',
            title: 'Cybersecurity Threat',
            desc: 'A sophisticated cyberattack has crippled the national banking system and several government databases. Personal data of millions of citizens is compromised, and digital payment systems are offline.',
            choices: [
                {
                    label: 'Cyber Defense Agency',
                    desc: 'Create a national cybersecurity agency and mandate security standards for all digital infrastructure.',
                    effects: {
                        pillars: { innovation: 2, institutions: 3 },
                        sectors: {},
                        infra: { digital: -2 },
                        inst: { regulatory: 3, ruleOfLaw: 2 },
                        trade: {},
                        satisfaction: -3,
                        modifiers: { budgetMult: 0.9 }
                    }
                },
                {
                    label: 'Quick Patch',
                    desc: 'Restore systems rapidly and hire private contractors for immediate security upgrades.',
                    effects: {
                        pillars: { innovation: -1 },
                        sectors: {},
                        infra: { digital: -1 },
                        inst: {},
                        trade: {},
                        satisfaction: -5,
                        modifiers: { budgetMult: 0.95 }
                    }
                }
            ],
            weight: 5,
            condition: (state) => state.infra.digital > 30
        },
        {
            id: 'digital_platform_disruption',
            icon: '\u{1F4BB}',
            tag: 'TECHNOLOGY',
            title: 'Digital Platform Disruption',
            desc: 'A global ride-hailing and delivery platform is entering your market, promising convenience but threatening traditional taxi drivers, shopkeepers, and labor protections.',
            choices: [
                {
                    label: 'Welcome the Platform',
                    desc: 'Allow unrestricted market entry to boost convenience and attract tech investment.',
                    effects: {
                        pillars: { innovation: 3, income: 2, socialProtection: -3 },
                        sectors: { digital: 3, services: 2 },
                        infra: {},
                        inst: {},
                        trade: { fdiInflow: 1 },
                        satisfaction: 2,
                        modifiers: { gdpGrowth: 0.008 }
                    }
                },
                {
                    label: 'Regulate & Localize',
                    desc: 'Require local data storage, labor protections, and promote a domestic competitor.',
                    effects: {
                        pillars: { innovation: 1, institutions: 2, socialProtection: 2 },
                        sectors: { digital: 1 },
                        infra: {},
                        inst: { regulatory: 3 },
                        trade: {},
                        satisfaction: 1,
                        modifiers: {}
                    }
                }
            ],
            weight: 5,
            condition: null
        },
        {
            id: 'satellite_internet',
            icon: '\u{1F4E1}',
            tag: 'TECHNOLOGY',
            title: 'Satellite Internet Rollout',
            desc: 'A global satellite internet provider is offering to cover your entire country with broadband access. Rural areas that have never had connectivity could leapfrog decades of infrastructure development.',
            choices: [
                {
                    label: 'Full Partnership',
                    desc: 'Subsidize terminals for rural households and schools, accepting foreign digital dependency.',
                    effects: {
                        pillars: { education: 4, innovation: 3, infrastructure: 3 },
                        sectors: { digital: 4 },
                        infra: { digital: 6 },
                        inst: {},
                        trade: { imports: 1 },
                        satisfaction: 6,
                        modifiers: { budgetMult: 0.88 }
                    }
                },
                {
                    label: 'Build Domestic Fiber',
                    desc: 'Use the competitive pressure to accelerate domestic fiber-optic network construction.',
                    effects: {
                        pillars: { innovation: 2, infrastructure: 4 },
                        sectors: { digital: 2 },
                        infra: { digital: 4 },
                        inst: {},
                        trade: {},
                        satisfaction: 1,
                        modifiers: { budgetMult: 0.82 }
                    }
                }
            ],
            weight: 5,
            condition: (state) => state.infra.digital < 50
        },
        {
            id: 'edtech_revolution',
            icon: '\u{1F393}',
            tag: 'TECHNOLOGY',
            title: 'EdTech Revolution',
            desc: 'A new wave of educational technology platforms is offering free or low-cost courses adapted to local languages and curricula. Early pilots show dramatically improved learning outcomes in rural schools.',
            choices: [
                {
                    label: 'National EdTech Program',
                    desc: 'Distribute tablets and integrate digital learning into the national curriculum.',
                    effects: {
                        pillars: { education: 5, innovation: 2 },
                        sectors: { digital: 1 },
                        infra: { digital: 1 },
                        inst: {},
                        trade: {},
                        satisfaction: 5,
                        modifiers: { budgetMult: 0.88 }
                    }
                },
                {
                    label: 'Teacher Training Focus',
                    desc: 'Invest in training teachers to use technology rather than replacing them with screens.',
                    effects: {
                        pillars: { education: 4, socialProtection: 1 },
                        sectors: {},
                        infra: {},
                        inst: {},
                        trade: {},
                        satisfaction: 3,
                        modifiers: { budgetMult: 0.92 }
                    }
                }
            ],
            weight: 5,
            condition: (state) => state.pillars.education < 60
        },

        // ===================================================================
        // SOCIAL (6 events)
        // ===================================================================
        {
            id: 'brain_drain',
            icon: '\u{1F9E0}',
            tag: 'SOCIAL',
            title: 'Brain Drain Crisis',
            desc: 'Doctors, engineers, and software developers are emigrating in record numbers, lured by salaries ten times higher abroad. Hospitals are short-staffed, tech firms cannot fill positions, and the education investment is flowing overseas.',
            choices: [
                {
                    label: 'Retention Incentives',
                    desc: 'Offer salary supplements, housing, and career pathways to keep skilled workers home.',
                    effects: {
                        pillars: { education: -2, health: -1, income: 2 },
                        sectors: {},
                        infra: {},
                        inst: {},
                        trade: {},
                        satisfaction: 2,
                        modifiers: { budgetMult: 0.85 }
                    }
                },
                {
                    label: 'Diaspora Engagement',
                    desc: 'Accept the outflow and create programs to attract diaspora knowledge and investment back.',
                    effects: {
                        pillars: { innovation: 2, education: -3 },
                        sectors: {},
                        infra: {},
                        inst: {},
                        trade: { fdiInflow: 1 },
                        satisfaction: -3,
                        modifiers: { fdiMult: 1.08 }
                    }
                }
            ],
            weight: 6,
            condition: (state) => state.pillars.education > 40 && state.pillars.income < 30
        },
        {
            id: 'youth_unemployment',
            icon: '\u{1F464}',
            tag: 'SOCIAL',
            title: 'Youth Unemployment Surge',
            desc: 'Youth unemployment has hit 45%, with university graduates unable to find work matching their qualifications. Frustration is turning to protests and some are drawn to criminal networks or extremist groups.',
            choices: [
                {
                    label: 'Public Works Program',
                    desc: 'Create a massive government jobs program for infrastructure and community development.',
                    effects: {
                        pillars: { socialProtection: 4, infrastructure: 2 },
                        sectors: { publicSector: 3 },
                        infra: { transport: 1, urban: 1 },
                        inst: {},
                        trade: {},
                        satisfaction: 5,
                        modifiers: { budgetMult: 0.82 }
                    }
                },
                {
                    label: 'Entrepreneurship Push',
                    desc: 'Fund startup incubators, microloans, and vocational training for youth.',
                    effects: {
                        pillars: { innovation: 3, education: 2 },
                        sectors: { services: 2, digital: 1 },
                        infra: {},
                        inst: {},
                        trade: {},
                        satisfaction: 1,
                        modifiers: { budgetMult: 0.9, gdpGrowth: 0.005 }
                    }
                }
            ],
            weight: 7,
            condition: (state) => state.demo.youthShare > 0.25
        },
        {
            id: 'urbanization_surge',
            icon: '\u{1F3D9}️',
            tag: 'SOCIAL',
            title: 'Urbanization Surge',
            desc: 'Rural-to-urban migration has accelerated far beyond projections. Cities are overwhelmed: informal settlements are expanding, sanitation systems are failing, and commute times have doubled in two years.',
            choices: [
                {
                    label: 'Smart City Investment',
                    desc: 'Invest massively in urban infrastructure, transit, and affordable housing.',
                    effects: {
                        pillars: { infrastructure: 4, health: 2, environment: -2 },
                        sectors: { services: 2 },
                        infra: { urban: 5, transport: 3 },
                        inst: {},
                        trade: {},
                        satisfaction: 2,
                        modifiers: { budgetMult: 0.78, gdpGrowth: 0.01 }
                    }
                },
                {
                    label: 'Rural Development',
                    desc: 'Invest in rural areas to slow migration by making countryside life more attractive.',
                    effects: {
                        pillars: { socialProtection: 3, infrastructure: 1 },
                        sectors: { agriculture: 2 },
                        infra: { water: 2 },
                        inst: {},
                        trade: {},
                        satisfaction: -1,
                        modifiers: { budgetMult: 0.88 }
                    }
                }
            ],
            weight: 6,
            condition: (state) => state.demo.urbanization > 40
        },
        {
            id: 'public_health_emergency',
            icon: '\u{1F9EA}',
            tag: 'SOCIAL',
            title: 'Public Health Emergency',
            desc: 'A viral outbreak is spreading rapidly through densely populated areas. Hospitals are overwhelmed, schools are closing, and the economy is grinding to a halt as workers fall ill. International health organizations are offering assistance.',
            choices: [
                {
                    label: 'Strict Containment',
                    desc: 'Impose quarantines, contact tracing, and temporary lockdowns to contain the outbreak.',
                    effects: {
                        pillars: { health: 4, income: -4, socialProtection: 2 },
                        sectors: { services: -3, manufacturing: -2 },
                        infra: {},
                        inst: {},
                        trade: { exports: -2 },
                        satisfaction: -8,
                        modifiers: { gdpGrowth: -0.025 }
                    }
                },
                {
                    label: 'Healthcare Surge',
                    desc: 'Keep the economy open while massively expanding hospital capacity and vaccination.',
                    effects: {
                        pillars: { health: 2, income: -1 },
                        sectors: {},
                        infra: {},
                        inst: {},
                        trade: {},
                        satisfaction: -3,
                        modifiers: { budgetMult: 0.82, gdpGrowth: -0.01 }
                    }
                }
            ],
            weight: 4,
            condition: (state) => state.pillars.health < 50
        },
        {
            id: 'education_reform_movement',
            icon: '\u{1F4DA}',
            tag: 'SOCIAL',
            title: 'Education Reform Movement',
            desc: 'Teachers and parents are demanding a complete overhaul of the education system. International test scores rank the country near the bottom, and employers complain graduates lack practical skills.',
            choices: [
                {
                    label: 'Systemic Overhaul',
                    desc: 'Reform curricula, retrain teachers, and build new schools with modern standards.',
                    effects: {
                        pillars: { education: 6, innovation: 2 },
                        sectors: {},
                        infra: {},
                        inst: { bureaucracy: 2 },
                        trade: {},
                        satisfaction: 4,
                        modifiers: { budgetMult: 0.78 }
                    }
                },
                {
                    label: 'Vocational Focus',
                    desc: 'Redirect resources toward vocational and technical training for immediate job readiness.',
                    effects: {
                        pillars: { education: 3, income: 2 },
                        sectors: { manufacturing: 1, services: 1 },
                        infra: {},
                        inst: {},
                        trade: {},
                        satisfaction: 2,
                        modifiers: { budgetMult: 0.88 }
                    }
                }
            ],
            weight: 6,
            condition: (state) => state.pillars.education < 45
        },
        {
            id: 'labor_unrest',
            icon: '\u{270A}',
            tag: 'SOCIAL',
            title: 'Nationwide Labor Unrest',
            desc: 'Workers across mining, manufacturing, and public services have launched coordinated strikes demanding higher wages, better conditions, and union recognition. The economy is losing millions daily.',
            choices: [
                {
                    label: 'Negotiate & Reform',
                    desc: 'Enter negotiations, raise minimum wages, and strengthen labor protections.',
                    effects: {
                        pillars: { socialProtection: 4, income: 1, institutions: 2 },
                        sectors: {},
                        infra: {},
                        inst: { ruleOfLaw: 2 },
                        trade: { fdiInflow: -1 },
                        satisfaction: 5,
                        modifiers: { budgetMult: 0.9, gdpGrowth: -0.005 }
                    }
                },
                {
                    label: 'Break the Strikes',
                    desc: 'Declare the strikes illegal, deploy police, and maintain investor confidence.',
                    effects: {
                        pillars: { institutions: -3, socialProtection: -3 },
                        sectors: {},
                        infra: {},
                        inst: { stability: -4 },
                        trade: { fdiInflow: 1 },
                        satisfaction: -10,
                        modifiers: { gdpGrowth: 0.005 }
                    }
                }
            ],
            weight: 5,
            condition: (state) => state.satisfaction < 40
        },

        // ===================================================================
        // OPPORTUNITY (7 events)
        // ===================================================================
        {
            id: 'green_climate_fund',
            icon: '\u{1F30D}',
            tag: 'OPPORTUNITY',
            title: 'Green Climate Fund Grant',
            desc: 'Your country has been approved for a $500 million grant from the Green Climate Fund for climate adaptation and mitigation projects. The grant comes with requirements for transparency and measurable outcomes.',
            choices: [
                {
                    label: 'Renewable Energy Focus',
                    desc: 'Direct funds toward solar, wind, and geothermal energy projects.',
                    effects: {
                        pillars: { environment: 5, infrastructure: 3, innovation: 2 },
                        sectors: {},
                        infra: { energy: 5 },
                        inst: {},
                        trade: {},
                        satisfaction: 4,
                        modifiers: { budgetMult: 1.15 }
                    }
                },
                {
                    label: 'Climate-Smart Agriculture',
                    desc: 'Fund drought-resistant crops, irrigation, and sustainable farming practices.',
                    effects: {
                        pillars: { environment: 3, health: 2, socialProtection: 3 },
                        sectors: { agriculture: 2 },
                        infra: { water: 3 },
                        inst: {},
                        trade: {},
                        satisfaction: 5,
                        modifiers: { budgetMult: 1.12 }
                    }
                }
            ],
            weight: 4,
            condition: (state) => state.pillars.environment < 50
        },
        {
            id: 'world_bank_partnership',
            icon: '\u{1F3E6}',
            tag: 'OPPORTUNITY',
            title: 'World Bank Partnership',
            desc: 'The World Bank has offered a comprehensive development partnership including concessional loans, technical assistance, and capacity building. The package could accelerate development by a decade.',
            choices: [
                {
                    label: 'Infrastructure Package',
                    desc: 'Focus the partnership on roads, ports, energy, and digital connectivity.',
                    effects: {
                        pillars: { infrastructure: 5, institutions: 2 },
                        sectors: {},
                        infra: { transport: 4, energy: 3, digital: 2 },
                        inst: { regulatory: 2 },
                        trade: {},
                        satisfaction: 3,
                        modifiers: { budgetMult: 1.2, gdpGrowth: 0.01 }
                    }
                },
                {
                    label: 'Human Capital Package',
                    desc: 'Prioritize education, healthcare, and social protection systems.',
                    effects: {
                        pillars: { education: 4, health: 4, socialProtection: 3 },
                        sectors: {},
                        infra: {},
                        inst: { bureaucracy: 2 },
                        trade: {},
                        satisfaction: 5,
                        modifiers: { budgetMult: 1.18 }
                    }
                }
            ],
            weight: 3,
            condition: (state) => state.inst.corruption < 60 && state.turn > 5
        },
        {
            id: 'diaspora_investment',
            icon: '\u{2708}️',
            tag: 'OPPORTUNITY',
            title: 'Diaspora Investment Wave',
            desc: 'A new generation of successful diaspora professionals is looking to invest back home. A diaspora investment forum has generated $800 million in pledges across technology, real estate, and agriculture.',
            choices: [
                {
                    label: 'Diaspora Bonds',
                    desc: 'Issue special diaspora bonds with favorable terms to channel investment into national development.',
                    effects: {
                        pillars: { income: 3, innovation: 2 },
                        sectors: { digital: 2, services: 1 },
                        infra: {},
                        inst: {},
                        trade: { fdiInflow: 3 },
                        satisfaction: 4,
                        modifiers: { fdiMult: 1.2 }
                    }
                },
                {
                    label: 'Housing & Land',
                    desc: 'Create a diaspora housing program and offer land for agricultural and commercial development.',
                    effects: {
                        pillars: { income: 2, socialProtection: 2 },
                        sectors: { services: 2 },
                        infra: { urban: 2 },
                        inst: {},
                        trade: { fdiInflow: 2 },
                        satisfaction: 5,
                        modifiers: { fdiMult: 1.1 }
                    }
                }
            ],
            weight: 5,
            condition: null
        },
        {
            id: 'sports_tournament',
            icon: '\u{26BD}',
            tag: 'OPPORTUNITY',
            title: 'Sports Tournament Hosting',
            desc: 'Your country has been selected to host a major continental sports tournament. The event will bring global attention and tourism but requires billions in stadium and infrastructure investment.',
            choices: [
                {
                    label: 'Go All-In',
                    desc: 'Build world-class stadiums and infrastructure to showcase the nation on the global stage.',
                    effects: {
                        pillars: { infrastructure: 4, income: 2 },
                        sectors: { services: 3 },
                        infra: { transport: 4, urban: 3 },
                        inst: {},
                        trade: { fdiInflow: 2 },
                        satisfaction: 8,
                        modifiers: { budgetMult: 0.7, gdpGrowth: 0.01 }
                    }
                },
                {
                    label: 'Pragmatic Hosting',
                    desc: 'Upgrade existing facilities and focus on lasting infrastructure that serves citizens after the event.',
                    effects: {
                        pillars: { infrastructure: 2, socialProtection: 1 },
                        sectors: { services: 1 },
                        infra: { transport: 2, urban: 1 },
                        inst: {},
                        trade: { fdiInflow: 1 },
                        satisfaction: 4,
                        modifiers: { budgetMult: 0.85 }
                    }
                }
            ],
            weight: 3,
            condition: (state) => state.turn > 8 && state.infra.transport > 25
        },
        {
            id: 'major_discovery',
            icon: '\u{1F48E}',
            tag: 'OPPORTUNITY',
            title: 'Major Mineral Discovery',
            desc: 'Geologists have confirmed a massive deposit of lithium and rare earth minerals essential for electric vehicles and electronics. Mining companies from around the world are bidding for extraction rights.',
            choices: [
                {
                    label: 'International Auction',
                    desc: 'Auction extraction rights to the highest bidder for maximum immediate revenue.',
                    effects: {
                        pillars: { income: 5, environment: -4, institutions: -2 },
                        sectors: { extractives: 5 },
                        infra: {},
                        inst: { corruption: 3 },
                        trade: { exports: 4, fdiInflow: 4 },
                        satisfaction: 4,
                        modifiers: { gdpGrowth: 0.02, budgetMult: 1.2 }
                    }
                },
                {
                    label: 'State Mining Company',
                    desc: 'Develop the resource through a state-owned enterprise to retain long-term value domestically.',
                    effects: {
                        pillars: { income: 2, innovation: 2, environment: -2 },
                        sectors: { extractives: 3, publicSector: 2 },
                        infra: {},
                        inst: {},
                        trade: { exports: 2 },
                        satisfaction: 1,
                        modifiers: { budgetMult: 0.85, gdpGrowth: 0.01 }
                    }
                }
            ],
            weight: 3,
            condition: null
        },
        {
            id: 'trade_bloc_invitation',
            icon: '\u{1F91D}',
            tag: 'OPPORTUNITY',
            title: 'Trade Bloc Invitation',
            desc: 'A major regional trade bloc has extended an invitation for your country to join as a full member. Membership would eliminate tariffs on hundreds of products but require aligning domestic regulations.',
            choices: [
                {
                    label: 'Full Membership',
                    desc: 'Join the bloc fully, accepting regulatory alignment to gain maximum market access.',
                    effects: {
                        pillars: { income: 3, institutions: 3 },
                        sectors: { manufacturing: 2, agriculture: -2 },
                        infra: {},
                        inst: { regulatory: 4 },
                        trade: { openness: 8, exports: 3, imports: 3 },
                        satisfaction: 2,
                        modifiers: { gdpGrowth: 0.01, fdiMult: 1.15 }
                    }
                },
                {
                    label: 'Associate Status',
                    desc: 'Negotiate partial membership to protect sensitive domestic industries.',
                    effects: {
                        pillars: { income: 1 },
                        sectors: {},
                        infra: {},
                        inst: { regulatory: 1 },
                        trade: { openness: 3, exports: 1 },
                        satisfaction: 0,
                        modifiers: { gdpGrowth: 0.005 }
                    }
                }
            ],
            weight: 4,
            condition: (state) => state.trade.openness > 25
        },
        {
            id: 'un_development_summit',
            icon: '\u{1F3DB}️',
            tag: 'OPPORTUNITY',
            title: 'UN Development Summit',
            desc: 'Your country has been chosen to host a major UN Sustainable Development Summit. The event will bring heads of state, media attention, and potential development partnerships worth billions.',
            choices: [
                {
                    label: 'Showcase Strategy',
                    desc: 'Use the summit to launch a global investment promotion campaign and sign bilateral deals.',
                    effects: {
                        pillars: { institutions: 2, income: 2 },
                        sectors: {},
                        infra: {},
                        inst: { stability: 2 },
                        trade: { fdiInflow: 3, openness: 2 },
                        satisfaction: 5,
                        modifiers: { fdiMult: 1.2, budgetMult: 0.92 }
                    }
                },
                {
                    label: 'Secure Partnerships',
                    desc: 'Focus on signing long-term technical assistance and capacity-building agreements.',
                    effects: {
                        pillars: { institutions: 4, education: 2 },
                        sectors: {},
                        infra: {},
                        inst: { bureaucracy: 3 },
                        trade: { fdiInflow: 1 },
                        satisfaction: 2,
                        modifiers: { budgetMult: 1.08 }
                    }
                }
            ],
            weight: 3,
            condition: (state) => state.turn > 5
        },

        // ===================================================================
        // GLOBAL (5 events)
        // ===================================================================
        {
            id: 'supply_chain_realignment',
            icon: '\u{1F4E6}',
            tag: 'GLOBAL',
            title: 'Supply Chain Realignment',
            desc: 'Geopolitical tensions are causing global corporations to diversify supply chains away from traditional manufacturing hubs. Your country is on the shortlist of potential "friend-shoring" destinations.',
            choices: [
                {
                    label: 'Aggressive Pitch',
                    desc: 'Offer generous incentives and fast-track approvals to capture as many factories as possible.',
                    effects: {
                        pillars: { income: 4, innovation: 2, environment: -2 },
                        sectors: { manufacturing: 4, services: 1 },
                        infra: {},
                        inst: { regulatory: -2 },
                        trade: { exports: 3, fdiInflow: 4 },
                        satisfaction: 4,
                        modifiers: { fdiMult: 1.25, gdpGrowth: 0.015 }
                    }
                },
                {
                    label: 'Selective Targeting',
                    desc: 'Target only high-value, clean industries that align with the national development strategy.',
                    effects: {
                        pillars: { income: 2, innovation: 3, environment: 1 },
                        sectors: { manufacturing: 2, digital: 1 },
                        infra: {},
                        inst: { regulatory: 2 },
                        trade: { exports: 1, fdiInflow: 2 },
                        satisfaction: 1,
                        modifiers: { fdiMult: 1.1, gdpGrowth: 0.008 }
                    }
                }
            ],
            weight: 5,
            condition: (state) => state.infra.transport > 30 && state.inst.ruleOfLaw > 30
        },
        {
            id: 'global_pandemic',
            icon: '\u{1F9A0}',
            tag: 'GLOBAL',
            title: 'Global Pandemic',
            desc: 'A new highly transmissible virus has been declared a pandemic by the WHO. Borders are closing, supply chains are disrupted, and your healthcare system faces an unprecedented challenge.',
            choices: [
                {
                    label: 'Hard Lockdown',
                    desc: 'Implement strict lockdowns and border closures to protect lives at any economic cost.',
                    effects: {
                        pillars: { health: 3, income: -6, socialProtection: 2 },
                        sectors: { services: -4, manufacturing: -3 },
                        infra: {},
                        inst: {},
                        trade: { exports: -4, imports: -3, fdiInflow: -3 },
                        satisfaction: -10,
                        modifiers: { gdpGrowth: -0.04 }
                    }
                },
                {
                    label: 'Balanced Response',
                    desc: 'Keep essential sectors open while expanding testing and hospital capacity.',
                    effects: {
                        pillars: { health: -2, income: -2 },
                        sectors: { services: -2 },
                        infra: {},
                        inst: {},
                        trade: { exports: -2, fdiInflow: -1 },
                        satisfaction: -4,
                        modifiers: { gdpGrowth: -0.02, budgetMult: 0.85 }
                    }
                }
            ],
            weight: 2,
            condition: null
        },
        {
            id: 'new_trade_bloc',
            icon: '\u{1F310}',
            tag: 'GLOBAL',
            title: 'New Trade Bloc Formation',
            desc: 'A new mega-regional trade agreement is being negotiated among dozens of countries. Joining could open vast new markets but requires lowering tariff barriers that currently protect local industries.',
            choices: [
                {
                    label: 'Join Negotiations',
                    desc: 'Participate actively and push for terms favorable to developing economies.',
                    effects: {
                        pillars: { income: 2, institutions: 2 },
                        sectors: { manufacturing: -1, agriculture: -1, services: 2 },
                        infra: {},
                        inst: { regulatory: 3 },
                        trade: { openness: 6, exports: 2, imports: 2 },
                        satisfaction: 1,
                        modifiers: { gdpGrowth: 0.008 }
                    }
                },
                {
                    label: 'Remain Independent',
                    desc: 'Stay outside and maintain policy flexibility to protect domestic industries.',
                    effects: {
                        pillars: { institutions: 1 },
                        sectors: { agriculture: 1, manufacturing: 1 },
                        infra: {},
                        inst: {},
                        trade: { openness: -2 },
                        satisfaction: 2,
                        modifiers: {}
                    }
                }
            ],
            weight: 4,
            condition: (state) => state.turn > 8
        },
        {
            id: 'sanctions_threat',
            icon: '\u{26A0}️',
            tag: 'GLOBAL',
            title: 'Sanctions Threat',
            desc: 'A major power is threatening economic sanctions over a diplomatic dispute. If imposed, sanctions would cut off access to key financial systems and freeze foreign assets. International firms are quietly preparing exit strategies.',
            choices: [
                {
                    label: 'Diplomatic Compliance',
                    desc: 'Make concessions to avoid sanctions and preserve economic stability.',
                    effects: {
                        pillars: { institutions: -3 },
                        sectors: {},
                        infra: {},
                        inst: { stability: 3 },
                        trade: { fdiInflow: 1 },
                        satisfaction: -6,
                        modifiers: {}
                    }
                },
                {
                    label: 'Diversify Partners',
                    desc: 'Defy the threat and pivot trade and investment relationships to alternative partners.',
                    effects: {
                        pillars: { institutions: 2, income: -2 },
                        sectors: {},
                        infra: {},
                        inst: { stability: -2 },
                        trade: { openness: -3, fdiInflow: -2, exports: -2 },
                        satisfaction: 3,
                        modifiers: { gdpGrowth: -0.01 }
                    }
                }
            ],
            weight: 3,
            condition: (state) => state.trade.openness > 40
        },
        {
            id: 'tech_cold_war',
            icon: '\u{1F5A5}️',
            tag: 'GLOBAL',
            title: 'Tech Cold War',
            desc: 'The world is splitting into rival technology blocs with incompatible standards, supply chains, and digital ecosystems. Your country must decide which tech ecosystem to align with, or attempt costly neutrality.',
            choices: [
                {
                    label: 'Align with Western Bloc',
                    desc: 'Adopt Western tech standards to maintain access to premium markets and capital.',
                    effects: {
                        pillars: { innovation: 3, institutions: 2 },
                        sectors: { digital: 2 },
                        infra: { digital: 2 },
                        inst: { regulatory: 2 },
                        trade: { fdiInflow: 2 },
                        satisfaction: -2,
                        modifiers: { fdiMult: 1.1 }
                    }
                },
                {
                    label: 'Tech Non-Alignment',
                    desc: 'Maintain neutrality and attempt to benefit from both blocs through strategic ambiguity.',
                    effects: {
                        pillars: { innovation: 1, income: 1 },
                        sectors: { digital: 1 },
                        infra: {},
                        inst: {},
                        trade: { openness: 2 },
                        satisfaction: 1,
                        modifiers: {}
                    }
                }
            ],
            weight: 4,
            condition: (state) => state.turn > 12 && state.infra.digital > 25
        }
    ];

    // -----------------------------------------------------------------------
    // Private helpers
    // -----------------------------------------------------------------------

    /**
     * Get the weight multiplier for a given event tag based on the current country.
     */
    function _getCountryWeightMod(tag) {
        if (!_countryId || !COUNTRY_WEIGHT_MODS[_countryId]) return 1;
        return COUNTRY_WEIGHT_MODS[_countryId][tag] || 1;
    }

    /**
     * Weighted random selection from an array of events.
     * Each event's effective weight = base weight * country modifier.
     */
    function _weightedRandom(events) {
        const weights = events.map(e => e.weight * _getCountryWeightMod(e.tag));
        const totalWeight = weights.reduce((sum, w) => sum + w, 0);
        let roll = Math.random() * totalWeight;
        for (let i = 0; i < events.length; i++) {
            roll -= weights[i];
            if (roll <= 0) return events[i];
        }
        // Fallback (should not normally reach here)
        return events[events.length - 1];
    }

    // -----------------------------------------------------------------------
    // Public API
    // -----------------------------------------------------------------------

    /**
     * Initialize the event system for a specific country archetype.
     * Stores the country ID for future weight adjustments.
     */
    function init(countryId) {
        _countryId = countryId;
        _usedEvents = [];
    }

    /**
     * Get a random event appropriate for the current game state.
     *
     * 1. Filter pool by condition functions (if present, must return true).
     * 2. Filter out already-used events.
     * 3. Perform weighted random selection with country modifiers.
     * 4. Track used events; reset pool if exhausted.
     */
    function getRandomEvent(state) {
        // Step 1 & 2: filter by condition and usage
        let available = POOL.filter(e => {
            if (_usedEvents.includes(e.id)) return false;
            if (typeof e.condition === 'function') {
                try {
                    return e.condition(state);
                } catch (err) {
                    // If condition throws, skip this event
                    return false;
                }
            }
            return true;
        });

        // If pool exhausted, reset and try again
        if (available.length === 0) {
            _usedEvents = [];
            available = POOL.filter(e => {
                if (typeof e.condition === 'function') {
                    try {
                        return e.condition(state);
                    } catch (err) {
                        return false;
                    }
                }
                return true;
            });
            // If still nothing (all conditions fail), return any event
            if (available.length === 0) {
                available = POOL.slice();
            }
        }

        // Step 3: weighted random selection
        const selected = _weightedRandom(available);

        // Step 4: track usage
        _usedEvents.push(selected.id);

        return selected;
    }

    /**
     * Determine whether an event should trigger this turn.
     * Returns true 75% of the time.
     */
    function shouldTriggerEvent() {
        return Math.random() < 0.75;
    }

    /**
     * Reset the used events list, making all events available again.
     */
    function reset() {
        _usedEvents = [];
    }

    // -----------------------------------------------------------------------
    // Module export
    // -----------------------------------------------------------------------
    return { init, getRandomEvent, shouldTriggerEvent, reset };
})();
