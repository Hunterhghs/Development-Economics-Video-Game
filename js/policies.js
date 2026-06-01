/**
 * policies.js — Policy definitions and access methods
 * Convergence: The Development Economics Game
 */
const Policies = (() => {

    // ── Categories ──────────────────────────────────────────────────────
    const CATEGORIES = [
        { id: 'all',            name: 'All',                 icon: '\u{1F4CB}' },
        { id: 'infrastructure', name: 'Infrastructure',      icon: '\u{1F3D7}' },
        { id: 'education',      name: 'Education',           icon: '\u{1F393}' },
        { id: 'health',         name: 'Healthcare',          icon: '\u{1F3E5}' },
        { id: 'governance',     name: 'Governance',          icon: '⚖️' },
        { id: 'trade',          name: 'Trade & Industry',    icon: '\u{1F6A2}' },
        { id: 'digital',        name: 'Digital & Innovation', icon: '\u{1F4A1}' },
        { id: 'social',         name: 'Social Protection',   icon: '\u{1F6E1}️' },
        { id: 'environment',    name: 'Environment',         icon: '\u{1F331}' }
    ];

    // ── Policy Definitions (62 policies) ────────────────────────────────
    const ALL_POLICIES = [

        // ────────────────────────────────────────────────────────────────
        //  INFRASTRUCTURE  (9 policies)
        // ────────────────────────────────────────────────────────────────
        {
            id: 'road-network-expansion',
            name: 'Road Network Expansion',
            desc: 'Build and pave arterial roads connecting major population centers to reduce transit times and logistics costs.',
            category: 'infrastructure',
            cost: 5,
            effects: {
                pillars: { infrastructure: 6, income: 2 },
                sectors: { agriculture: -1, services: 1 },
                infra: { transport: 10 },
                inst: {},
                trade: { openness: 2 },
                satisfaction: 5,
                modifiers: { gdpGrowth: 0.3 }
            },
            unlockTurn: 1
        },
        {
            id: 'national-rail-system',
            name: 'National Rail System',
            desc: 'Construct a passenger and freight rail network linking industrial zones, ports, and the capital region.',
            category: 'infrastructure',
            cost: 8,
            effects: {
                pillars: { infrastructure: 8, income: 3 },
                sectors: { manufacturing: 2, services: 1, agriculture: -1 },
                infra: { transport: 14 },
                inst: {},
                trade: { exports: 1.5 },
                satisfaction: 6,
                modifiers: { gdpGrowth: 0.5 }
            },
            unlockTurn: 5
        },
        {
            id: 'port-modernization',
            name: 'Port Modernization',
            desc: 'Upgrade container handling, dredge shipping channels, and install modern cranes to triple port throughput.',
            category: 'infrastructure',
            cost: 6,
            effects: {
                pillars: { infrastructure: 5, income: 3 },
                sectors: { manufacturing: 1, services: 1 },
                infra: { transport: 8 },
                inst: {},
                trade: { openness: 5, exports: 2, imports: 1.5 },
                satisfaction: 3,
                modifiers: { gdpGrowth: 0.4 }
            },
            unlockTurn: 3
        },
        {
            id: 'smart-grid',
            name: 'Smart Grid Deployment',
            desc: 'Deploy intelligent power distribution with real-time load balancing to cut blackouts by 80% nationwide.',
            category: 'infrastructure',
            cost: 7,
            effects: {
                pillars: { infrastructure: 7, innovation: 3 },
                sectors: { manufacturing: 1, digital: 1 },
                infra: { energy: 14 },
                inst: {},
                trade: {},
                satisfaction: 5,
                modifiers: { gdpGrowth: 0.3 }
            },
            unlockTurn: 8
        },
        {
            id: 'fiber-optic-backbone',
            name: 'Fiber Optic Backbone',
            desc: 'Lay a national fiber optic trunk connecting all provincial capitals and major towns to high-speed internet.',
            category: 'infrastructure',
            cost: 5,
            effects: {
                pillars: { infrastructure: 5, innovation: 4 },
                sectors: { digital: 3, services: 1 },
                infra: { digital: 12 },
                inst: {},
                trade: { fdiInflow: 0.5 },
                satisfaction: 4,
                modifiers: { gdpGrowth: 0.2 }
            },
            unlockTurn: 4
        },
        {
            id: 'water-treatment-plants',
            name: 'Water Treatment Plants',
            desc: 'Construct modern water treatment and distribution facilities to provide clean drinking water to 90% of the population.',
            category: 'infrastructure',
            cost: 4,
            effects: {
                pillars: { infrastructure: 4, health: 5 },
                sectors: {},
                infra: { water: 12 },
                inst: {},
                trade: {},
                satisfaction: 7,
                modifiers: {}
            },
            unlockTurn: 1
        },
        {
            id: 'airport-hub',
            name: 'International Airport Hub',
            desc: 'Build a world-class international airport with modern terminals and cargo facilities to serve as a regional transit hub.',
            category: 'infrastructure',
            cost: 7,
            effects: {
                pillars: { infrastructure: 6, income: 2 },
                sectors: { services: 2 },
                infra: { transport: 10 },
                inst: {},
                trade: { openness: 4, fdiInflow: 1, exports: 0.5 },
                satisfaction: 4,
                modifiers: { fdiMult: 0.05, gdpGrowth: 0.3 }
            },
            unlockTurn: 6
        },
        {
            id: 'urban-transit-system',
            name: 'Urban Mass Transit',
            desc: 'Build bus rapid transit and light rail in the two largest cities to reduce congestion and pollution.',
            category: 'infrastructure',
            cost: 6,
            effects: {
                pillars: { infrastructure: 5, environment: 3 },
                sectors: { services: 1 },
                infra: { urban: 12, transport: 5 },
                inst: {},
                trade: {},
                satisfaction: 6,
                modifiers: { gdpGrowth: 0.2 }
            },
            unlockTurn: 7
        },
        {
            id: 'rural-electrification',
            name: 'Rural Electrification Drive',
            desc: 'Extend the power grid and deploy solar microgrids to connect every village to reliable electricity.',
            category: 'infrastructure',
            cost: 4,
            effects: {
                pillars: { infrastructure: 5, income: 2, socialProtection: 2 },
                sectors: { agriculture: 1 },
                infra: { energy: 10 },
                inst: {},
                trade: {},
                satisfaction: 7,
                modifiers: { gdpGrowth: 0.2 }
            },
            unlockTurn: 2
        },

        // ────────────────────────────────────────────────────────────────
        //  EDUCATION  (8 policies)
        // ────────────────────────────────────────────────────────────────
        {
            id: 'primary-school-campaign',
            name: 'Primary School Campaign',
            desc: 'Launch a nationwide drive to build schools, hire teachers, and eliminate primary enrollment gaps within five years.',
            category: 'education',
            cost: 3,
            effects: {
                pillars: { education: 6, socialProtection: 2 },
                sectors: { publicSector: 1 },
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 6,
                modifiers: {}
            },
            unlockTurn: 1
        },
        {
            id: 'vocational-training-centers',
            name: 'Vocational Training Centers',
            desc: 'Establish hands-on technical and vocational schools aligned with industry needs to reduce youth unemployment.',
            category: 'education',
            cost: 2.5,
            effects: {
                pillars: { education: 4, income: 2 },
                sectors: { manufacturing: 2, services: 1 },
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 5,
                modifiers: { gdpGrowth: 0.15 }
            },
            unlockTurn: 3
        },
        {
            id: 'university-expansion',
            name: 'University Expansion',
            desc: 'Expand public universities with new campuses, faculties, and research labs to double tertiary enrollment.',
            category: 'education',
            cost: 5,
            effects: {
                pillars: { education: 7, innovation: 4 },
                sectors: { services: 1, digital: 1, publicSector: 1 },
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 4,
                modifiers: { gdpGrowth: 0.2 }
            },
            unlockTurn: 6
        },
        {
            id: 'stem-initiative',
            name: 'National STEM Initiative',
            desc: 'Overhaul the science and math curriculum, equip labs, and train specialized teachers across all secondary schools.',
            category: 'education',
            cost: 3,
            effects: {
                pillars: { education: 5, innovation: 5 },
                sectors: { digital: 2 },
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 3,
                modifiers: { gdpGrowth: 0.15 }
            },
            unlockTurn: 5
        },
        {
            id: 'teacher-training',
            name: 'Teacher Training Program',
            desc: 'Fund a comprehensive in-service training program to upgrade teaching quality and introduce modern pedagogical methods.',
            category: 'education',
            cost: 1.5,
            effects: {
                pillars: { education: 4 },
                sectors: { publicSector: 1 },
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 3,
                modifiers: {}
            },
            unlockTurn: 1
        },
        {
            id: 'digital-literacy-program',
            name: 'Digital Literacy Program',
            desc: 'Provide tablets, internet access, and coding curriculum to schools nationwide to prepare students for the digital economy.',
            category: 'education',
            cost: 2.5,
            effects: {
                pillars: { education: 3, innovation: 3 },
                sectors: { digital: 2 },
                infra: { digital: 4 },
                inst: {},
                trade: {},
                satisfaction: 4,
                modifiers: {}
            },
            unlockTurn: 4
        },
        {
            id: 'scholarship-abroad',
            name: 'International Scholarship Fund',
            desc: 'Send top graduates to leading global universities with a mandatory return-of-service commitment.',
            category: 'education',
            cost: 2,
            effects: {
                pillars: { education: 3, innovation: 3, institutions: 1 },
                sectors: { digital: 1, services: 1 },
                infra: {},
                inst: { bureaucracy: 2 },
                trade: {},
                satisfaction: 3,
                modifiers: {}
            },
            unlockTurn: 3
        },
        {
            id: 'research-grants',
            name: 'National Research Grants',
            desc: 'Create a competitive grant system for university and private-sector research aligned with national development priorities.',
            category: 'education',
            cost: 2,
            effects: {
                pillars: { education: 2, innovation: 6 },
                sectors: { digital: 1 },
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 2,
                modifiers: { gdpGrowth: 0.1 }
            },
            unlockTurn: 10
        },

        // ────────────────────────────────────────────────────────────────
        //  HEALTHCARE  (7 policies)
        // ────────────────────────────────────────────────────────────────
        {
            id: 'primary-health-clinics',
            name: 'Primary Health Clinics',
            desc: 'Build community health clinics in every district to provide basic care, vaccinations, and maternal health services.',
            category: 'health',
            cost: 3,
            effects: {
                pillars: { health: 7, socialProtection: 2 },
                sectors: { publicSector: 1 },
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 7,
                modifiers: {}
            },
            unlockTurn: 1
        },
        {
            id: 'hospital-network',
            name: 'Regional Hospital Network',
            desc: 'Construct modern regional hospitals with surgical, diagnostic, and emergency capabilities in underserved provinces.',
            category: 'health',
            cost: 6,
            effects: {
                pillars: { health: 8, infrastructure: 2 },
                sectors: { publicSector: 1, services: 1 },
                infra: { urban: 3 },
                inst: {},
                trade: {},
                satisfaction: 6,
                modifiers: {}
            },
            unlockTurn: 4
        },
        {
            id: 'telemedicine',
            name: 'Telemedicine Platform',
            desc: 'Deploy a nationwide telemedicine network connecting rural patients with specialist doctors via video consultations.',
            category: 'health',
            cost: 2,
            effects: {
                pillars: { health: 4, innovation: 2 },
                sectors: { digital: 1 },
                infra: { digital: 3 },
                inst: {},
                trade: {},
                satisfaction: 4,
                modifiers: {}
            },
            unlockTurn: 6
        },
        {
            id: 'disease-prevention',
            name: 'Disease Prevention Campaign',
            desc: 'Launch mass vaccination drives and public health education programs targeting the top five preventable diseases.',
            category: 'health',
            cost: 2,
            effects: {
                pillars: { health: 5 },
                sectors: {},
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 5,
                modifiers: {}
            },
            unlockTurn: 1
        },
        {
            id: 'maternal-health',
            name: 'Maternal & Child Health',
            desc: 'Fund prenatal care, skilled birth attendants, and child nutrition programs to halve maternal and infant mortality.',
            category: 'health',
            cost: 2.5,
            effects: {
                pillars: { health: 5, socialProtection: 3 },
                sectors: {},
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 6,
                modifiers: {}
            },
            unlockTurn: 2
        },
        {
            id: 'pharmaceutical-industry',
            name: 'Domestic Pharmaceutical Industry',
            desc: 'Subsidize local drug manufacturing and quality certification to reduce dependence on imported medicines.',
            category: 'health',
            cost: 4,
            effects: {
                pillars: { health: 4, innovation: 3, income: 2 },
                sectors: { manufacturing: 2 },
                infra: {},
                inst: { regulatory: 2 },
                trade: { imports: -0.5 },
                satisfaction: 3,
                modifiers: { gdpGrowth: 0.15 }
            },
            unlockTurn: 10
        },
        {
            id: 'mental-health-services',
            name: 'Mental Health Services',
            desc: 'Integrate mental health counseling into the primary care system and launch public awareness campaigns.',
            category: 'health',
            cost: 1.5,
            effects: {
                pillars: { health: 3, socialProtection: 2 },
                sectors: {},
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 4,
                modifiers: {}
            },
            unlockTurn: 8
        },

        // ────────────────────────────────────────────────────────────────
        //  GOVERNANCE  (9 policies)
        // ────────────────────────────────────────────────────────────────
        {
            id: 'anti-corruption-agency',
            name: 'Anti-Corruption Agency',
            desc: 'Establish an independent anti-corruption body with prosecutorial powers and asset-declaration mandates for officials.',
            category: 'governance',
            cost: 1.5,
            effects: {
                pillars: { institutions: 6 },
                sectors: {},
                infra: {},
                inst: { corruption: -10, ruleOfLaw: 5 },
                trade: { fdiInflow: 0.5 },
                satisfaction: 5,
                modifiers: { fdiMult: 0.05 }
            },
            unlockTurn: 1
        },
        {
            id: 'judicial-reform',
            name: 'Judicial Reform',
            desc: 'Modernize courts with case management systems, train judges, and ensure judicial independence through constitutional amendments.',
            category: 'governance',
            cost: 2,
            effects: {
                pillars: { institutions: 5 },
                sectors: {},
                infra: {},
                inst: { ruleOfLaw: 8, corruption: -3 },
                trade: { fdiInflow: 0.3 },
                satisfaction: 4,
                modifiers: { fdiMult: 0.03 }
            },
            unlockTurn: 2
        },
        {
            id: 'civil-service-modernization',
            name: 'Civil Service Modernization',
            desc: 'Introduce merit-based hiring, performance reviews, and competitive salaries to professionalize the public workforce.',
            category: 'governance',
            cost: 2,
            effects: {
                pillars: { institutions: 5 },
                sectors: { publicSector: 1 },
                infra: {},
                inst: { bureaucracy: 8, corruption: -4 },
                trade: {},
                satisfaction: 3,
                modifiers: { budgetMult: 0.05 }
            },
            unlockTurn: 2
        },
        {
            id: 'land-registry-digitization',
            name: 'Land Registry Digitization',
            desc: 'Digitize all land titles and property records to reduce disputes, enable collateral lending, and attract investment.',
            category: 'governance',
            cost: 1.5,
            effects: {
                pillars: { institutions: 3, income: 2 },
                sectors: { agriculture: 1 },
                infra: { digital: 3 },
                inst: { ruleOfLaw: 3, bureaucracy: 4, corruption: -2 },
                trade: { fdiInflow: 0.3 },
                satisfaction: 3,
                modifiers: {}
            },
            unlockTurn: 3
        },
        {
            id: 'regulatory-sandbox',
            name: 'Regulatory Sandbox',
            desc: 'Create a controlled environment for testing innovative business models with temporary regulatory exemptions.',
            category: 'governance',
            cost: 0.5,
            effects: {
                pillars: { institutions: 2, innovation: 4 },
                sectors: { digital: 2 },
                infra: {},
                inst: { regulatory: 6 },
                trade: { fdiInflow: 0.5 },
                satisfaction: 2,
                modifiers: { fdiMult: 0.03 }
            },
            unlockTurn: 5
        },
        {
            id: 'decentralization',
            name: 'Decentralization Reform',
            desc: 'Transfer fiscal and administrative powers to provincial governments to improve local service delivery.',
            category: 'governance',
            cost: 2,
            effects: {
                pillars: { institutions: 4, socialProtection: 2 },
                sectors: { publicSector: 1 },
                infra: {},
                inst: { bureaucracy: 4, stability: 3 },
                trade: {},
                satisfaction: 5,
                modifiers: {}
            },
            unlockTurn: 4
        },
        {
            id: 'transparency-portal',
            name: 'Budget Transparency Portal',
            desc: 'Publish all government spending data online in real time to enable citizen oversight and reduce waste.',
            category: 'governance',
            cost: 0.5,
            effects: {
                pillars: { institutions: 3 },
                sectors: {},
                infra: { digital: 2 },
                inst: { corruption: -5, bureaucracy: 3 },
                trade: {},
                satisfaction: 4,
                modifiers: { budgetMult: 0.03 }
            },
            unlockTurn: 2
        },
        {
            id: 'police-reform',
            name: 'Police & Security Reform',
            desc: 'Retrain police forces with community policing methods and establish independent oversight boards.',
            category: 'governance',
            cost: 2.5,
            effects: {
                pillars: { institutions: 4 },
                sectors: {},
                infra: {},
                inst: { ruleOfLaw: 5, stability: 5, corruption: -3 },
                trade: {},
                satisfaction: 5,
                modifiers: {}
            },
            unlockTurn: 3
        },
        {
            id: 'sovereign-wealth-fund',
            name: 'Sovereign Wealth Fund',
            desc: 'Establish a sovereign wealth fund from resource revenues to stabilize the economy and invest in future generations.',
            category: 'governance',
            cost: 5,
            effects: {
                pillars: { institutions: 5, income: 3 },
                sectors: {},
                infra: {},
                inst: { stability: 6, corruption: -2 },
                trade: {},
                satisfaction: 3,
                modifiers: { budgetMult: 0.08, gdpGrowth: 0.2 }
            },
            unlockTurn: 10
        },

        // ────────────────────────────────────────────────────────────────
        //  TRADE & INDUSTRY  (8 policies)
        // ────────────────────────────────────────────────────────────────
        {
            id: 'free-trade-zone',
            name: 'Free Trade Zone',
            desc: 'Designate duty-free manufacturing zones near ports with streamlined customs to attract export-oriented firms.',
            category: 'trade',
            cost: 4,
            effects: {
                pillars: { income: 4, infrastructure: 2 },
                sectors: { manufacturing: 3, services: 1 },
                infra: {},
                inst: { regulatory: 3 },
                trade: { openness: 8, exports: 3, fdiInflow: 1.5 },
                satisfaction: 3,
                modifiers: { gdpGrowth: 0.4, fdiMult: 0.08 }
            },
            unlockTurn: 3
        },
        {
            id: 'export-promotion',
            name: 'Export Promotion Agency',
            desc: 'Create a one-stop agency to help domestic firms access foreign markets with trade intelligence and branding support.',
            category: 'trade',
            cost: 1.5,
            effects: {
                pillars: { income: 3 },
                sectors: { manufacturing: 1, agriculture: 1 },
                infra: {},
                inst: {},
                trade: { openness: 4, exports: 2 },
                satisfaction: 3,
                modifiers: { gdpGrowth: 0.2 }
            },
            unlockTurn: 2
        },
        {
            id: 'port-logistics',
            name: 'Port Logistics Upgrade',
            desc: 'Implement single-window customs clearance and automated container tracking to cut cargo dwell time by 60%.',
            category: 'trade',
            cost: 2.5,
            effects: {
                pillars: { income: 2, infrastructure: 2 },
                sectors: { services: 1 },
                infra: { transport: 4, digital: 2 },
                inst: { bureaucracy: 3 },
                trade: { openness: 5, exports: 1.5, imports: 1 },
                satisfaction: 2,
                modifiers: { gdpGrowth: 0.15 }
            },
            unlockTurn: 4
        },
        {
            id: 'trade-agreements',
            name: 'Regional Trade Agreements',
            desc: 'Negotiate bilateral and multilateral trade deals with neighboring nations to reduce tariffs and expand market access.',
            category: 'trade',
            cost: 1,
            effects: {
                pillars: { income: 3 },
                sectors: { agriculture: 1, manufacturing: 1 },
                infra: {},
                inst: {},
                trade: { openness: 10, exports: 2, imports: 2 },
                satisfaction: 2,
                modifiers: { gdpGrowth: 0.3 }
            },
            unlockTurn: 5
        },
        {
            id: 'import-substitution',
            name: 'Import Substitution Program',
            desc: 'Provide subsidies and tariff protection to develop domestic industries that can replace key imported goods.',
            category: 'trade',
            cost: 3.5,
            effects: {
                pillars: { income: 3, innovation: 1 },
                sectors: { manufacturing: 4 },
                infra: {},
                inst: {},
                trade: { openness: -3, imports: -2 },
                satisfaction: 3,
                modifiers: { gdpGrowth: 0.2 }
            },
            unlockTurn: 4
        },
        {
            id: 'sez-industrial-parks',
            name: 'Special Economic Zones',
            desc: 'Develop fully serviced industrial parks with tax incentives, reliable power, and fast permitting for manufacturers.',
            category: 'trade',
            cost: 6,
            effects: {
                pillars: { income: 5, infrastructure: 3 },
                sectors: { manufacturing: 4, services: 1 },
                infra: { energy: 4, transport: 3 },
                inst: { regulatory: 3 },
                trade: { fdiInflow: 2, exports: 2.5 },
                satisfaction: 4,
                modifiers: { gdpGrowth: 0.5, fdiMult: 0.1 }
            },
            unlockTurn: 6
        },
        {
            id: 'agricultural-modernization',
            name: 'Agricultural Modernization',
            desc: 'Distribute improved seeds, irrigation technology, and extension services to boost farm yields and export crops.',
            category: 'trade',
            cost: 3,
            effects: {
                pillars: { income: 3 },
                sectors: { agriculture: 3, manufacturing: 1 },
                infra: { water: 4 },
                inst: {},
                trade: { exports: 1.5 },
                satisfaction: 5,
                modifiers: { gdpGrowth: 0.2 }
            },
            unlockTurn: 1
        },
        {
            id: 'tourism-development',
            name: 'Tourism Development Strategy',
            desc: 'Invest in tourist infrastructure, visa simplification, and international marketing to grow the hospitality sector.',
            category: 'trade',
            cost: 2.5,
            effects: {
                pillars: { income: 3, environment: 1 },
                sectors: { services: 3 },
                infra: { urban: 3 },
                inst: {},
                trade: { openness: 3, exports: 1 },
                satisfaction: 4,
                modifiers: { gdpGrowth: 0.2 }
            },
            unlockTurn: 4
        },

        // ────────────────────────────────────────────────────────────────
        //  DIGITAL & INNOVATION  (9 policies)
        // ────────────────────────────────────────────────────────────────
        {
            id: 'tech-hub',
            name: 'National Tech Hub',
            desc: 'Build a flagship technology park with co-working spaces, venture funding, and partnerships with global tech firms.',
            category: 'digital',
            cost: 4,
            effects: {
                pillars: { innovation: 7, income: 2 },
                sectors: { digital: 4, services: 1 },
                infra: { digital: 5 },
                inst: {},
                trade: { fdiInflow: 1 },
                satisfaction: 3,
                modifiers: { gdpGrowth: 0.3, fdiMult: 0.05 }
            },
            unlockTurn: 5
        },
        {
            id: 'mobile-money-framework',
            name: 'Mobile Money Framework',
            desc: 'Regulate and promote mobile money platforms to bring financial services to the unbanked rural population.',
            category: 'digital',
            cost: 1,
            effects: {
                pillars: { innovation: 3, socialProtection: 3, income: 2 },
                sectors: { digital: 2, services: 1 },
                infra: { digital: 3 },
                inst: { regulatory: 3 },
                trade: {},
                satisfaction: 6,
                modifiers: { gdpGrowth: 0.15 }
            },
            unlockTurn: 2
        },
        {
            id: 'digital-id',
            name: 'National Digital ID',
            desc: 'Issue biometric digital identity cards to all citizens to streamline service delivery and reduce fraud.',
            category: 'digital',
            cost: 2.5,
            effects: {
                pillars: { innovation: 3, institutions: 3, socialProtection: 2 },
                sectors: { digital: 1 },
                infra: { digital: 5 },
                inst: { bureaucracy: 5, corruption: -3 },
                trade: {},
                satisfaction: 4,
                modifiers: { budgetMult: 0.03 }
            },
            unlockTurn: 4
        },
        {
            id: 'ai-research-center',
            name: 'AI Research Center',
            desc: 'Establish a national artificial intelligence research institute to develop applied AI for agriculture, health, and governance.',
            category: 'digital',
            cost: 4,
            effects: {
                pillars: { innovation: 10, education: 2 },
                sectors: { digital: 3 },
                infra: { digital: 4 },
                inst: {},
                trade: { fdiInflow: 0.5 },
                satisfaction: 2,
                modifiers: { gdpGrowth: 0.3 }
            },
            unlockTurn: 15
        },
        {
            id: 'e-government-portal',
            name: 'E-Government Portal',
            desc: 'Digitize all major government services into a unified online portal to reduce wait times and bribery.',
            category: 'digital',
            cost: 2,
            effects: {
                pillars: { innovation: 3, institutions: 4 },
                sectors: { digital: 1 },
                infra: { digital: 5 },
                inst: { bureaucracy: 8, corruption: -4 },
                trade: {},
                satisfaction: 5,
                modifiers: { budgetMult: 0.04 }
            },
            unlockTurn: 4
        },
        {
            id: 'startup-incubator',
            name: 'Startup Incubator Network',
            desc: 'Fund a network of incubators and accelerators in major cities offering mentorship, seed funding, and market access.',
            category: 'digital',
            cost: 1.5,
            effects: {
                pillars: { innovation: 5, income: 2 },
                sectors: { digital: 2, services: 1 },
                infra: {},
                inst: {},
                trade: { fdiInflow: 0.3 },
                satisfaction: 3,
                modifiers: { gdpGrowth: 0.2 }
            },
            unlockTurn: 3
        },
        {
            id: 'data-center',
            name: 'Sovereign Data Center',
            desc: 'Build a Tier-3 data center with cloud hosting services to keep national data onshore and attract tech companies.',
            category: 'digital',
            cost: 5,
            effects: {
                pillars: { innovation: 5, infrastructure: 3 },
                sectors: { digital: 3 },
                infra: { digital: 10, energy: 2 },
                inst: {},
                trade: { fdiInflow: 0.8 },
                satisfaction: 2,
                modifiers: { gdpGrowth: 0.2, fdiMult: 0.05 }
            },
            unlockTurn: 8
        },
        {
            id: 'cybersecurity-framework',
            name: 'Cybersecurity Framework',
            desc: 'Establish a national cybersecurity agency, CERT response team, and mandatory security standards for critical infrastructure.',
            category: 'digital',
            cost: 1.5,
            effects: {
                pillars: { innovation: 3, institutions: 2 },
                sectors: { digital: 1 },
                infra: { digital: 4 },
                inst: { regulatory: 4, stability: 2 },
                trade: { fdiInflow: 0.3 },
                satisfaction: 2,
                modifiers: {}
            },
            unlockTurn: 7
        },
        {
            id: 'fintech-regulation',
            name: 'Fintech Regulation Framework',
            desc: 'Create clear regulatory frameworks for digital banking, cryptocurrency, and peer-to-peer lending platforms.',
            category: 'digital',
            cost: 1,
            effects: {
                pillars: { innovation: 4, institutions: 2 },
                sectors: { digital: 2, services: 1 },
                infra: {},
                inst: { regulatory: 5 },
                trade: { fdiInflow: 0.5 },
                satisfaction: 2,
                modifiers: { fdiMult: 0.03 }
            },
            unlockTurn: 6
        },

        // ────────────────────────────────────────────────────────────────
        //  SOCIAL PROTECTION  (7 policies)
        // ────────────────────────────────────────────────────────────────
        {
            id: 'social-safety-net',
            name: 'Social Safety Net',
            desc: 'Provide conditional cash transfers to the poorest 20% of households tied to children attending school and health checkups.',
            category: 'social',
            cost: 3,
            effects: {
                pillars: { socialProtection: 7, health: 2, education: 2 },
                sectors: {},
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 8,
                modifiers: {}
            },
            unlockTurn: 1
        },
        {
            id: 'pension-system',
            name: 'National Pension System',
            desc: 'Create a contributory pension system with government co-matching for formal workers and a social pension for the elderly poor.',
            category: 'social',
            cost: 4,
            effects: {
                pillars: { socialProtection: 6, institutions: 2 },
                sectors: { services: 1 },
                infra: {},
                inst: { bureaucracy: 2 },
                trade: {},
                satisfaction: 5,
                modifiers: {}
            },
            unlockTurn: 5
        },
        {
            id: 'unemployment-insurance',
            name: 'Unemployment Insurance',
            desc: 'Establish a funded unemployment insurance scheme to support workers during economic transitions and downturns.',
            category: 'social',
            cost: 2.5,
            effects: {
                pillars: { socialProtection: 5, institutions: 1 },
                sectors: {},
                infra: {},
                inst: { stability: 3 },
                trade: {},
                satisfaction: 5,
                modifiers: {}
            },
            unlockTurn: 8
        },
        {
            id: 'affordable-housing',
            name: 'Affordable Housing Program',
            desc: 'Partner with private developers to build 50,000 affordable housing units in cities with subsidized mortgages.',
            category: 'social',
            cost: 5,
            effects: {
                pillars: { socialProtection: 5, infrastructure: 2 },
                sectors: { manufacturing: 1, services: 1 },
                infra: { urban: 8 },
                inst: {},
                trade: {},
                satisfaction: 7,
                modifiers: { gdpGrowth: 0.15 }
            },
            unlockTurn: 4
        },
        {
            id: 'school-feeding',
            name: 'School Feeding Program',
            desc: 'Provide free nutritious meals to all primary school students to improve attendance, nutrition, and learning outcomes.',
            category: 'social',
            cost: 1.5,
            effects: {
                pillars: { socialProtection: 3, education: 3, health: 2 },
                sectors: { agriculture: 1 },
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 6,
                modifiers: {}
            },
            unlockTurn: 1
        },
        {
            id: 'disability-inclusion',
            name: 'Disability Inclusion Act',
            desc: 'Pass and enforce comprehensive disability rights legislation with accessibility mandates and employment quotas.',
            category: 'social',
            cost: 1,
            effects: {
                pillars: { socialProtection: 4, institutions: 2 },
                sectors: {},
                infra: {},
                inst: { ruleOfLaw: 2 },
                trade: {},
                satisfaction: 4,
                modifiers: {}
            },
            unlockTurn: 3
        },
        {
            id: 'microfinance-expansion',
            name: 'Microfinance Expansion',
            desc: 'Scale community lending programs and women-focused microfinance institutions to boost small enterprise creation.',
            category: 'social',
            cost: 1.5,
            effects: {
                pillars: { socialProtection: 3, income: 3 },
                sectors: { services: 1, agriculture: 1 },
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 5,
                modifiers: { gdpGrowth: 0.1 }
            },
            unlockTurn: 2
        },

        // ────────────────────────────────────────────────────────────────
        //  ENVIRONMENT  (8 policies)
        // ────────────────────────────────────────────────────────────────
        {
            id: 'renewable-energy-mandate',
            name: 'Renewable Energy Mandate',
            desc: 'Require 30% of electricity generation from solar, wind, and hydro within ten years with feed-in tariff guarantees.',
            category: 'environment',
            cost: 5,
            effects: {
                pillars: { environment: 8, infrastructure: 2 },
                sectors: { manufacturing: 1 },
                infra: { energy: 10 },
                inst: { regulatory: 2 },
                trade: { fdiInflow: 0.5 },
                satisfaction: 4,
                modifiers: { gdpGrowth: 0.2 }
            },
            unlockTurn: 3
        },
        {
            id: 'carbon-pricing',
            name: 'Carbon Pricing Mechanism',
            desc: 'Implement a cap-and-trade system for industrial emitters with revenues earmarked for green infrastructure.',
            category: 'environment',
            cost: 1,
            effects: {
                pillars: { environment: 6, institutions: 2 },
                sectors: { extractives: -1 },
                infra: {},
                inst: { regulatory: 4 },
                trade: {},
                satisfaction: -2,
                modifiers: { budgetMult: 0.04 }
            },
            unlockTurn: 8
        },
        {
            id: 'forest-conservation',
            name: 'Forest Conservation Program',
            desc: 'Establish protected forest reserves and pay landowners for ecosystem services to halt deforestation.',
            category: 'environment',
            cost: 2,
            effects: {
                pillars: { environment: 6 },
                sectors: { agriculture: -1 },
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 3,
                modifiers: {}
            },
            unlockTurn: 2
        },
        {
            id: 'clean-water-act',
            name: 'Clean Water Act',
            desc: 'Enact strict water pollution standards for industry and agriculture with monitoring and enforcement mechanisms.',
            category: 'environment',
            cost: 1.5,
            effects: {
                pillars: { environment: 5, health: 3 },
                sectors: {},
                infra: { water: 6 },
                inst: { regulatory: 3, ruleOfLaw: 1 },
                trade: {},
                satisfaction: 4,
                modifiers: {}
            },
            unlockTurn: 3
        },
        {
            id: 'waste-management',
            name: 'National Waste Management',
            desc: 'Build recycling plants and sanitary landfills while banning single-use plastics in major cities.',
            category: 'environment',
            cost: 2.5,
            effects: {
                pillars: { environment: 5, health: 2 },
                sectors: { manufacturing: 1 },
                infra: { urban: 5 },
                inst: {},
                trade: {},
                satisfaction: 4,
                modifiers: {}
            },
            unlockTurn: 2
        },
        {
            id: 'climate-adaptation-fund',
            name: 'Climate Adaptation Fund',
            desc: 'Create a national fund for flood defenses, drought-resistant crops, and climate-resilient infrastructure.',
            category: 'environment',
            cost: 3,
            effects: {
                pillars: { environment: 5, infrastructure: 2 },
                sectors: { agriculture: 1 },
                infra: { water: 4, transport: 2 },
                inst: {},
                trade: {},
                satisfaction: 3,
                modifiers: {}
            },
            unlockTurn: 5
        },
        {
            id: 'green-building-code',
            name: 'Green Building Code',
            desc: 'Mandate energy efficiency standards for all new construction and provide retrofitting subsidies for existing buildings.',
            category: 'environment',
            cost: 1.5,
            effects: {
                pillars: { environment: 4, infrastructure: 1 },
                sectors: { manufacturing: 1 },
                infra: { urban: 4, energy: 3 },
                inst: { regulatory: 2 },
                trade: {},
                satisfaction: 2,
                modifiers: {}
            },
            unlockTurn: 6
        },
        {
            id: 'electric-vehicle-incentives',
            name: 'Electric Vehicle Incentives',
            desc: 'Subsidize EV purchases, install charging networks, and convert government fleets to electric vehicles.',
            category: 'environment',
            cost: 3,
            effects: {
                pillars: { environment: 5, innovation: 3 },
                sectors: { digital: 1 },
                infra: { transport: 3, energy: 2 },
                inst: {},
                trade: { imports: 0.5 },
                satisfaction: 3,
                modifiers: { gdpGrowth: 0.1 }
            },
            unlockTurn: 12
        },

        // ────────────────────────────────────────────────────────────────
        //  LATE-GAME & CROSS-CUTTING  (6 policies)
        // ────────────────────────────────────────────────────────────────
        {
            id: 'universal-healthcare',
            name: 'Universal Health Coverage',
            desc: 'Implement single-payer universal health coverage guaranteeing free primary and emergency care for all citizens.',
            category: 'health',
            cost: 7,
            effects: {
                pillars: { health: 10, socialProtection: 5 },
                sectors: { publicSector: 2 },
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 8,
                modifiers: {}
            },
            unlockTurn: 15
        },
        {
            id: 'high-speed-rail',
            name: 'High-Speed Rail Corridor',
            desc: 'Build a premium high-speed rail line connecting the three largest cities at 300km/h to transform intercity travel.',
            category: 'infrastructure',
            cost: 8,
            effects: {
                pillars: { infrastructure: 10, income: 3, innovation: 2 },
                sectors: { services: 2, manufacturing: 1 },
                infra: { transport: 15, urban: 3 },
                inst: {},
                trade: {},
                satisfaction: 7,
                modifiers: { gdpGrowth: 0.5 }
            },
            unlockTurn: 18
        },
        {
            id: 'space-program',
            name: 'National Space Agency',
            desc: 'Launch a satellite program for communications, Earth observation, and establishing a prestigious national space capability.',
            category: 'digital',
            cost: 6,
            effects: {
                pillars: { innovation: 8, infrastructure: 2 },
                sectors: { digital: 2 },
                infra: { digital: 6 },
                inst: {},
                trade: {},
                satisfaction: 4,
                modifiers: { gdpGrowth: 0.15 }
            },
            unlockTurn: 20
        },
        {
            id: 'public-private-partnerships',
            name: 'PPP Framework Law',
            desc: 'Pass comprehensive public-private partnership legislation to attract private capital for infrastructure projects.',
            category: 'governance',
            cost: 0.5,
            effects: {
                pillars: { institutions: 3, infrastructure: 2 },
                sectors: {},
                infra: {},
                inst: { regulatory: 4 },
                trade: { fdiInflow: 1 },
                satisfaction: 2,
                modifiers: { fdiMult: 0.05, budgetMult: 0.03 }
            },
            unlockTurn: 4
        },
        {
            id: 'green-hydrogen',
            name: 'Green Hydrogen Initiative',
            desc: 'Invest in green hydrogen production capacity using renewable energy to become a clean fuel exporter.',
            category: 'environment',
            cost: 6,
            effects: {
                pillars: { environment: 7, innovation: 5, income: 3 },
                sectors: { manufacturing: 2, extractives: -1 },
                infra: { energy: 8 },
                inst: {},
                trade: { exports: 2, fdiInflow: 1 },
                satisfaction: 3,
                modifiers: { gdpGrowth: 0.3 }
            },
            unlockTurn: 20
        },
        {
            id: 'universal-basic-income',
            name: 'Universal Basic Income Pilot',
            desc: 'Launch a UBI pilot in three provinces providing monthly cash grants to every adult citizen unconditionally.',
            category: 'social',
            cost: 6,
            effects: {
                pillars: { socialProtection: 8, income: 2 },
                sectors: { services: 1 },
                infra: {},
                inst: {},
                trade: {},
                satisfaction: 8,
                modifiers: {}
            },
            unlockTurn: 25
        },
        {
            id: 'biotech-hub',
            name: 'Biotechnology Research Hub',
            desc: 'Build a world-class biotech research campus focused on tropical medicine, agricultural genomics, and biomanufacturing.',
            category: 'digital',
            cost: 5,
            effects: {
                pillars: { innovation: 8, health: 3, education: 2 },
                sectors: { digital: 2, manufacturing: 1 },
                infra: {},
                inst: {},
                trade: { exports: 1, fdiInflow: 0.5 },
                satisfaction: 2,
                modifiers: { gdpGrowth: 0.25 }
            },
            unlockTurn: 18
        },
        {
            id: 'creative-economy',
            name: 'Creative Economy Fund',
            desc: 'Invest in film, music, fashion, and cultural industries with studios, festivals, and international distribution deals.',
            category: 'trade',
            cost: 2,
            effects: {
                pillars: { income: 2, innovation: 2 },
                sectors: { services: 2 },
                infra: {},
                inst: {},
                trade: { exports: 0.5, openness: 2 },
                satisfaction: 5,
                modifiers: { gdpGrowth: 0.1 }
            },
            unlockTurn: 7
        },
        {
            id: 'nuclear-energy',
            name: 'Nuclear Energy Program',
            desc: 'Commission a modern small modular reactor to provide reliable baseload power and reduce fossil fuel dependence.',
            category: 'environment',
            cost: 8,
            effects: {
                pillars: { environment: 6, infrastructure: 5, innovation: 4 },
                sectors: { manufacturing: 1 },
                infra: { energy: 18 },
                inst: {},
                trade: {},
                satisfaction: -1,
                modifiers: { gdpGrowth: 0.4 }
            },
            unlockTurn: 22
        },
        {
            id: 'statistical-capacity',
            name: 'National Statistics Upgrade',
            desc: 'Modernize the census bureau with digital data collection, geospatial mapping, and real-time economic indicators.',
            category: 'governance',
            cost: 1,
            effects: {
                pillars: { institutions: 3, innovation: 1 },
                sectors: {},
                infra: { digital: 2 },
                inst: { bureaucracy: 4 },
                trade: {},
                satisfaction: 1,
                modifiers: { budgetMult: 0.02 }
            },
            unlockTurn: 2
        },
        {
            id: 'media-freedom',
            name: 'Press Freedom Act',
            desc: 'Enshrine press freedom protections, fund independent journalism, and establish a media self-regulatory body.',
            category: 'governance',
            cost: 0.5,
            effects: {
                pillars: { institutions: 4 },
                sectors: {},
                infra: {},
                inst: { corruption: -4, stability: 2, ruleOfLaw: 2 },
                trade: {},
                satisfaction: 4,
                modifiers: {}
            },
            unlockTurn: 3
        }
    ];

    // ── Lookup index for O(1) access by id ──────────────────────────────
    const _byId = {};
    for (let i = 0; i < ALL_POLICIES.length; i++) {
        _byId[ALL_POLICIES[i].id] = ALL_POLICIES[i];
    }

    // ── Public API ──────────────────────────────────────────────────────

    /** Returns the list of policy categories. */
    function getCategories() {
        return CATEGORIES;
    }

    /**
     * Returns all policies available for the current turn that are not
     * already active.  The countryId parameter is accepted for future
     * country-specific filtering but currently has no effect.
     */
    function getAvailable(turn, activePolicies, countryId) {
        const active = activePolicies || [];
        return ALL_POLICIES.filter(function (p) {
            return p.unlockTurn <= turn && !active.includes(p.id);
        });
    }

    /**
     * Returns available policies filtered to a single category.
     * Passing category 'all' returns every available policy.
     */
    function getByCategory(cat, turn, activePolicies, countryId) {
        const available = getAvailable(turn, activePolicies, countryId);
        if (cat === 'all') return available;
        return available.filter(function (p) {
            return p.category === cat;
        });
    }

    /** Returns a single policy by its id, or undefined if not found. */
    function getById(id) {
        return _byId[id];
    }

    // ── Expose ──────────────────────────────────────────────────────────
    return { getCategories, getAvailable, getByCategory, getById };
})();
