/**
 * regions.js — Region system with SVG map rendering
 * Defines 5 regions for each of the 6 country archetypes.
 * Renders interactive SVG maps with multiple view modes.
 */
const Regions = (() => {
    let currentCountryId = null;
    let selectedRegionId = null;

    // =========================================================================
    //  REGION DATA — 5 regions per archetype, 800x600 viewBox
    // =========================================================================

    const REGION_DATA = {};

    // ---- COASTAL-HUB: Peninsula with harbor / lagoon ----
    REGION_DATA['coastal-hub'] = [
        {
            id: 'ch-port',
            name: 'Port District',
            description: 'A bustling deepwater port that handles 70% of the nation\'s trade volume. Container terminals and logistics hubs line the waterfront.',
            color: '#00b4d8',
            specialization: 'Trade & Logistics',
            gdpShare: 0.30,
            popShare: 0.25,
            devLevel: 62,
            path: 'M 50,300 L 50,150 L 200,100 L 300,140 L 300,300 L 200,340 Z',
            labelPos: { x: 170, y: 220 }
        },
        {
            id: 'ch-financial',
            name: 'Financial Center',
            description: 'Glass towers house banks, fintech startups, and international investment offices. The beating heart of the economy.',
            color: '#f5c542',
            specialization: 'Finance & Services',
            gdpShare: 0.28,
            popShare: 0.15,
            devLevel: 75,
            path: 'M 300,140 L 450,80 L 520,120 L 520,280 L 300,300 Z',
            labelPos: { x: 400, y: 200 }
        },
        {
            id: 'ch-industrial',
            name: 'Industrial Zone',
            description: 'Factories and processing plants dominate the landscape. Assembly lines produce goods for export and domestic consumption.',
            color: '#8b5cf6',
            specialization: 'Manufacturing',
            gdpShare: 0.22,
            popShare: 0.20,
            devLevel: 48,
            path: 'M 520,120 L 680,60 L 750,120 L 750,320 L 520,280 Z',
            labelPos: { x: 630, y: 190 }
        },
        {
            id: 'ch-suburbs',
            name: 'Suburbs',
            description: 'Rapidly expanding residential areas struggle with infrastructure gaps. A growing middle class drives housing demand.',
            color: '#3b82f6',
            specialization: 'Residential',
            gdpShare: 0.12,
            popShare: 0.28,
            devLevel: 35,
            path: 'M 50,300 L 200,340 L 300,300 L 520,280 L 520,450 L 300,480 L 50,440 Z',
            labelPos: { x: 280, y: 390 }
        },
        {
            id: 'ch-hinterland',
            name: 'Hinterland',
            description: 'Rural outskirts supply food and raw materials. Subsistence farming coexists with commercial agriculture.',
            color: '#00c77b',
            specialization: 'Agriculture',
            gdpShare: 0.08,
            popShare: 0.12,
            devLevel: 20,
            path: 'M 520,280 L 750,320 L 750,520 L 520,540 L 300,480 L 520,450 Z',
            labelPos: { x: 600, y: 430 }
        }
    ];

    // ---- RESOURCE-RICH: Large interior landmass ----
    REGION_DATA['resource-rich'] = [
        {
            id: 'rr-oil',
            name: 'Oil Fields',
            description: 'Vast petroleum reserves drive national revenue. Extraction sites and refineries dot the arid landscape.',
            color: '#f59e0b',
            specialization: 'Extractives',
            gdpShare: 0.40,
            popShare: 0.10,
            devLevel: 55,
            path: 'M 50,50 L 350,50 L 380,200 L 300,280 L 50,250 Z',
            labelPos: { x: 200, y: 160 }
        },
        {
            id: 'rr-capital',
            name: 'Capital City',
            description: 'The political and administrative center. Government buildings, embassies, and a growing service sector define this cosmopolitan hub.',
            color: '#f5c542',
            specialization: 'Government & Services',
            gdpShare: 0.25,
            popShare: 0.30,
            devLevel: 70,
            path: 'M 350,50 L 550,50 L 580,180 L 520,300 L 380,280 L 380,200 Z',
            labelPos: { x: 460, y: 170 }
        },
        {
            id: 'rr-mining',
            name: 'Mining Belt',
            description: 'Rich deposits of copper, cobalt, and rare earth minerals. Mining operations compete with environmental concerns.',
            color: '#8b5cf6',
            specialization: 'Mining',
            gdpShare: 0.18,
            popShare: 0.12,
            devLevel: 40,
            path: 'M 550,50 L 750,80 L 750,300 L 580,300 L 580,180 Z',
            labelPos: { x: 660, y: 190 }
        },
        {
            id: 'rr-agri-south',
            name: 'Agricultural South',
            description: 'Fertile plains support grain production and livestock. Smallholder farmers form the backbone of food security.',
            color: '#00c77b',
            specialization: 'Agriculture',
            gdpShare: 0.10,
            popShare: 0.30,
            devLevel: 25,
            path: 'M 50,250 L 300,280 L 380,280 L 520,300 L 520,520 L 50,520 Z',
            labelPos: { x: 280, y: 410 }
        },
        {
            id: 'rr-northern',
            name: 'Northern Frontier',
            description: 'Sparsely populated borderlands with untapped potential. Pastoral communities and frontier settlements.',
            color: '#ef4444',
            specialization: 'Pastoral & Trade',
            gdpShare: 0.07,
            popShare: 0.18,
            devLevel: 15,
            path: 'M 520,300 L 580,300 L 750,300 L 750,520 L 520,520 Z',
            labelPos: { x: 630, y: 420 }
        }
    ];

    // ---- AGRICULTURAL: River valley with flat terrain ----
    REGION_DATA['agricultural'] = [
        {
            id: 'ag-delta',
            name: 'River Delta',
            description: 'Lush alluvial plains fed by the great river. Rice paddies and aquaculture thrive in the fertile wetlands.',
            color: '#00c77b',
            specialization: 'Rice & Aquaculture',
            gdpShare: 0.25,
            popShare: 0.30,
            devLevel: 35,
            path: 'M 50,350 L 250,280 L 450,300 L 500,400 L 400,520 L 50,520 Z',
            labelPos: { x: 250, y: 420 }
        },
        {
            id: 'ag-highlands',
            name: 'Central Highlands',
            description: 'Elevated terrain with temperate climate. Tea and coffee plantations generate valuable export revenue.',
            color: '#8b5cf6',
            specialization: 'Cash Crops',
            gdpShare: 0.18,
            popShare: 0.18,
            devLevel: 30,
            path: 'M 250,100 L 500,80 L 520,200 L 450,300 L 250,280 Z',
            labelPos: { x: 380, y: 190 }
        },
        {
            id: 'ag-western',
            name: 'Western Plains',
            description: 'Expansive flatlands ideal for large-scale grain and cotton production. Mechanization is slowly transforming old methods.',
            color: '#f59e0b',
            specialization: 'Grain & Cotton',
            gdpShare: 0.15,
            popShare: 0.22,
            devLevel: 22,
            path: 'M 50,100 L 250,100 L 250,280 L 50,350 Z',
            labelPos: { x: 140, y: 220 }
        },
        {
            id: 'ag-eastern',
            name: 'Eastern Hills',
            description: 'Rolling hillsides with mixed farming and livestock. Remote but with growing connectivity aspirations.',
            color: '#00b4d8',
            specialization: 'Mixed Farming',
            gdpShare: 0.12,
            popShare: 0.15,
            devLevel: 18,
            path: 'M 500,80 L 750,100 L 750,400 L 500,400 L 520,200 Z',
            labelPos: { x: 630, y: 250 }
        },
        {
            id: 'ag-capital',
            name: 'Capital Region',
            description: 'The nation\'s urban core with markets, government offices, and emerging services. A modest but growing city.',
            color: '#f5c542',
            specialization: 'Government & Trade',
            gdpShare: 0.30,
            popShare: 0.15,
            devLevel: 50,
            path: 'M 450,300 L 500,400 L 750,400 L 750,520 L 400,520 Z',
            labelPos: { x: 570, y: 450 }
        }
    ];

    // ---- POST-CONFLICT: Compact territory ----
    REGION_DATA['post-conflict'] = [
        {
            id: 'pc-capital',
            name: 'Capital Zone',
            description: 'The reconstructed capital where peacekeeping forces maintain stability. International aid agencies cluster here.',
            color: '#f5c542',
            specialization: 'Government & Aid',
            gdpShare: 0.35,
            popShare: 0.28,
            devLevel: 38,
            path: 'M 250,180 L 450,150 L 520,280 L 450,380 L 250,360 Z',
            labelPos: { x: 370, y: 270 }
        },
        {
            id: 'pc-northern',
            name: 'Northern Border',
            description: 'Tense borderlands scarred by conflict. Refugee camps and demilitarized zones mark the landscape.',
            color: '#ef4444',
            specialization: 'Security & Resettlement',
            gdpShare: 0.10,
            popShare: 0.18,
            devLevel: 12,
            path: 'M 100,50 L 650,50 L 600,150 L 450,150 L 250,180 L 150,160 Z',
            labelPos: { x: 370, y: 110 }
        },
        {
            id: 'pc-southern',
            name: 'Southern Coast',
            description: 'Access to the sea offers hope for trade revival. A small port handles critical imports of food and supplies.',
            color: '#00b4d8',
            specialization: 'Port & Trade',
            gdpShare: 0.25,
            popShare: 0.22,
            devLevel: 30,
            path: 'M 150,420 L 250,360 L 450,380 L 550,420 L 600,540 L 150,540 Z',
            labelPos: { x: 380, y: 480 }
        },
        {
            id: 'pc-eastern',
            name: 'Eastern Highlands',
            description: 'Mountainous terrain that served as a rebel stronghold. Rich in minerals but devastated by years of fighting.',
            color: '#8b5cf6',
            specialization: 'Mining (Informal)',
            gdpShare: 0.18,
            popShare: 0.18,
            devLevel: 15,
            path: 'M 450,150 L 600,150 L 700,250 L 700,420 L 550,420 L 450,380 L 520,280 Z',
            labelPos: { x: 600, y: 300 }
        },
        {
            id: 'pc-western',
            name: 'Western Valley',
            description: 'A fertile river valley with agricultural potential. Displaced communities are slowly returning to farm the land.',
            color: '#00c77b',
            specialization: 'Agriculture',
            gdpShare: 0.12,
            popShare: 0.14,
            devLevel: 20,
            path: 'M 100,50 L 150,160 L 250,180 L 250,360 L 150,420 L 50,350 L 50,120 Z',
            labelPos: { x: 140, y: 260 }
        }
    ];

    // ---- ISLAND-DIGITAL: Main island + smaller ones ----
    REGION_DATA['island-digital'] = [
        {
            id: 'id-port',
            name: 'Port City',
            description: 'The main urban center on the southern coast. A free-trade zone attracts shipping and commerce.',
            color: '#00b4d8',
            specialization: 'Trade & Commerce',
            gdpShare: 0.25,
            popShare: 0.30,
            devLevel: 55,
            path: 'M 150,350 L 350,320 L 450,380 L 400,480 L 200,500 L 120,440 Z',
            labelPos: { x: 280, y: 410 }
        },
        {
            id: 'id-tech',
            name: 'Tech Park',
            description: 'A special economic zone built around fiber-optic infrastructure. Software firms and data centers cluster here.',
            color: '#8b5cf6',
            specialization: 'Digital & IT',
            gdpShare: 0.30,
            popShare: 0.18,
            devLevel: 72,
            path: 'M 350,150 L 530,120 L 560,250 L 450,320 L 350,320 Z',
            labelPos: { x: 440, y: 230 }
        },
        {
            id: 'id-highland',
            name: 'Highland Interior',
            description: 'Volcanic peaks and cloud forests. Eco-tourism and specialty agriculture generate modest income.',
            color: '#00c77b',
            specialization: 'Eco-Tourism & Agriculture',
            gdpShare: 0.12,
            popShare: 0.20,
            devLevel: 30,
            path: 'M 150,150 L 350,150 L 350,320 L 150,350 Z',
            labelPos: { x: 240, y: 250 }
        },
        {
            id: 'id-western',
            name: 'Western Shore',
            description: 'A separate smaller island to the west. Fishing villages and a small airstrip connect it to the mainland.',
            color: '#f59e0b',
            specialization: 'Fishing & Transport',
            gdpShare: 0.08,
            popShare: 0.12,
            devLevel: 22,
            path: 'M 50,200 L 110,170 L 130,280 L 100,350 L 40,310 Z',
            labelPos: { x: 80, y: 270 }
        },
        {
            id: 'id-eastern',
            name: 'Eastern Resort',
            description: 'A coral-fringed island to the east with luxury resorts. Tourism revenue is high but benefits are unevenly shared.',
            color: '#f5c542',
            specialization: 'Tourism',
            gdpShare: 0.25,
            popShare: 0.20,
            devLevel: 60,
            path: 'M 600,180 L 740,150 L 760,280 L 700,380 L 600,340 Z',
            labelPos: { x: 670, y: 270 }
        }
    ];

    // ---- CONTINENTAL-GIANT: Large continent shape ----
    REGION_DATA['continental-giant'] = [
        {
            id: 'cg-capital',
            name: 'Federal Capital',
            description: 'A planned city at the nation\'s center. Home to the legislature, ministries, and a burgeoning tech scene.',
            color: '#f5c542',
            specialization: 'Government & Tech',
            gdpShare: 0.28,
            popShare: 0.18,
            devLevel: 65,
            path: 'M 280,200 L 480,180 L 520,320 L 400,380 L 280,340 Z',
            labelPos: { x: 390, y: 280 }
        },
        {
            id: 'cg-northern',
            name: 'Northern Savanna',
            description: 'Dry grasslands stretching to the desert fringe. Livestock herding and groundnut production dominate.',
            color: '#f59e0b',
            specialization: 'Pastoral & Agriculture',
            gdpShare: 0.12,
            popShare: 0.25,
            devLevel: 18,
            path: 'M 100,50 L 700,50 L 650,180 L 480,180 L 280,200 L 150,170 Z',
            labelPos: { x: 400, y: 120 }
        },
        {
            id: 'cg-southern',
            name: 'Southern Coast',
            description: 'Tropical coastline with oil terminals and commercial ports. The economic engine but plagued by environmental damage.',
            color: '#00b4d8',
            specialization: 'Oil & Trade',
            gdpShare: 0.30,
            popShare: 0.22,
            devLevel: 50,
            path: 'M 200,440 L 400,380 L 600,420 L 650,540 L 150,540 Z',
            labelPos: { x: 400, y: 480 }
        },
        {
            id: 'cg-eastern',
            name: 'Eastern Highlands',
            description: 'Rugged plateau with tin and coltan mining. Ethnic diversity and cross-border trade characterize the region.',
            color: '#8b5cf6',
            specialization: 'Mining & Trade',
            gdpShare: 0.18,
            popShare: 0.20,
            devLevel: 28,
            path: 'M 480,180 L 650,180 L 750,300 L 700,420 L 600,420 L 520,320 Z',
            labelPos: { x: 620, y: 310 }
        },
        {
            id: 'cg-western',
            name: 'Western Delta',
            description: 'River delta with fertile farmland and fishing. Frequent flooding drives calls for better water management.',
            color: '#00c77b',
            specialization: 'Agriculture & Fishing',
            gdpShare: 0.12,
            popShare: 0.15,
            devLevel: 22,
            path: 'M 50,170 L 150,170 L 280,200 L 280,340 L 400,380 L 200,440 L 50,380 Z',
            labelPos: { x: 170, y: 310 }
        }
    ];

    // =========================================================================
    //  HELPERS
    // =========================================================================

    /** Create an SVG element with attributes. */
    function createSVG(tag, attrs) {
        const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
        if (attrs) {
            Object.keys(attrs).forEach(k => {
                el.setAttribute(k, attrs[k]);
            });
        }
        return el;
    }

    /** Interpolate a dev-level (0-100) to a hue on a red-yellow-green ramp. */
    function devLevelToColor(level) {
        // 0 = deep red (#ef4444), 50 = gold (#f5c542), 100 = bright green (#00c77b)
        const clamped = Math.max(0, Math.min(100, level));
        if (clamped <= 50) {
            const t = clamped / 50;
            const r = Math.round(239 + (245 - 239) * t);
            const g = Math.round(68 + (197 - 68) * t);
            const b = Math.round(68 + (66 - 68) * t);
            return 'rgb(' + r + ',' + g + ',' + b + ')';
        } else {
            const t = (clamped - 50) / 50;
            const r = Math.round(245 + (0 - 245) * t);
            const g = Math.round(197 + (199 - 197) * t);
            const b = Math.round(66 + (123 - 66) * t);
            return 'rgb(' + r + ',' + g + ',' + b + ')';
        }
    }

    /** Get the effective devLevel for a region, accounting for state boosts. */
    function getEffectiveDevLevel(region, state) {
        let level = region.devLevel;
        if (state && state.pillars) {
            // Average pillar bonus slightly boosts displayed devLevel
            const bonus = (state.modifiers && state.modifiers.pillarBonus && state.modifiers.pillarBonus[region.id]) || 0;
            level = Math.min(100, level + bonus);
        }
        return level;
    }

    /** Compute fill color based on view mode. */
    function getRegionFill(region, viewMode, state) {
        const dev = getEffectiveDevLevel(region, state);
        switch (viewMode) {
            case 'development':
                return devLevelToColor(dev);
            case 'economy': {
                // Opacity based on GDP share (higher share = more opaque)
                const alpha = 0.25 + region.gdpShare * 1.5;
                return 'rgba(0, 199, 123, ' + Math.min(1, alpha).toFixed(2) + ')';
            }
            case 'population': {
                const alpha = 0.25 + region.popShare * 1.5;
                return 'rgba(0, 180, 216, ' + Math.min(1, alpha).toFixed(2) + ')';
            }
            default:
                return region.color;
        }
    }

    /** Format a value for a given view mode label. */
    function getViewValue(region, viewMode, state) {
        const dev = getEffectiveDevLevel(region, state);
        switch (viewMode) {
            case 'development':
                return dev.toFixed(0) + '/100';
            case 'economy':
                return (region.gdpShare * 100).toFixed(0) + '% GDP';
            case 'population':
                return (region.popShare * 100).toFixed(0) + '% Pop';
            default:
                return '';
        }
    }

    // =========================================================================
    //  MAP TOOLTIP
    // =========================================================================

    let tooltipEl = null;

    function ensureTooltip() {
        if (tooltipEl) return;
        tooltipEl = document.createElement('div');
        tooltipEl.id = 'map-tooltip';
        tooltipEl.style.cssText =
            'position:fixed;pointer-events:none;z-index:9999;padding:10px 14px;' +
            'border-radius:8px;font-family:Inter,sans-serif;font-size:12px;' +
            'background:rgba(10,14,23,0.95);border:1px solid rgba(255,255,255,0.12);' +
            'color:#e2e8f0;display:none;max-width:220px;box-shadow:0 8px 24px rgba(0,0,0,0.5);' +
            'backdrop-filter:blur(8px);';
        document.body.appendChild(tooltipEl);
    }

    function showMapTooltip(region, viewMode, state, evt) {
        ensureTooltip();
        const dev = getEffectiveDevLevel(region, state);
        tooltipEl.innerHTML =
            '<div style="font-family:Outfit,sans-serif;font-weight:600;font-size:14px;color:#fff;margin-bottom:4px;">' + region.name + '</div>' +
            '<div style="color:#94a3b8;margin-bottom:6px;">' + region.specialization + '</div>' +
            '<div style="display:flex;gap:12px;">' +
                '<span style="color:#00c77b;">Dev ' + dev.toFixed(0) + '</span>' +
                '<span style="color:#f5c542;">' + (region.gdpShare * 100).toFixed(0) + '% GDP</span>' +
                '<span style="color:#00b4d8;">' + (region.popShare * 100).toFixed(0) + '% Pop</span>' +
            '</div>';
        tooltipEl.style.display = 'block';
        positionTooltip(evt);
    }

    function positionTooltip(evt) {
        if (!tooltipEl) return;
        const margin = 14;
        let x = evt.clientX + margin;
        let y = evt.clientY + margin;
        // Keep on screen
        const rect = tooltipEl.getBoundingClientRect();
        if (x + rect.width > window.innerWidth) x = evt.clientX - rect.width - margin;
        if (y + rect.height > window.innerHeight) y = evt.clientY - rect.height - margin;
        tooltipEl.style.left = x + 'px';
        tooltipEl.style.top = y + 'px';
    }

    function hideMapTooltip() {
        if (tooltipEl) tooltipEl.style.display = 'none';
    }

    // =========================================================================
    //  SVG MAP RENDERING
    // =========================================================================

    function renderMap(svgEl, viewMode, state) {
        if (!svgEl) return;
        if (!currentCountryId) return;

        const regions = REGION_DATA[currentCountryId];
        if (!regions) return;

        // Clear existing content
        while (svgEl.firstChild) svgEl.removeChild(svgEl.firstChild);

        // Set viewBox
        svgEl.setAttribute('viewBox', '0 0 800 600');
        svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');

        // -- Defs: filters and gradients --
        const defs = createSVG('defs');

        // Glow filter for selected region
        const glowFilter = createSVG('filter', { id: 'region-glow', x: '-30%', y: '-30%', width: '160%', height: '160%' });
        const feFlood = createSVG('feFlood', { 'flood-color': '#00c77b', 'flood-opacity': '0.6', result: 'flood' });
        const feComposite = createSVG('feComposite', { in: 'flood', in2: 'SourceGraphic', operator: 'in', result: 'mask' });
        const feBlur = createSVG('feGaussianBlur', { in: 'mask', stdDeviation: '6', result: 'blur' });
        const feMerge = createSVG('feMerge');
        feMerge.appendChild(createSVG('feMergeNode', { in: 'blur' }));
        feMerge.appendChild(createSVG('feMergeNode', { in: 'SourceGraphic' }));
        glowFilter.appendChild(feFlood);
        glowFilter.appendChild(feComposite);
        glowFilter.appendChild(feBlur);
        glowFilter.appendChild(feMerge);
        defs.appendChild(glowFilter);

        // Hover glow filter (lighter)
        const hoverFilter = createSVG('filter', { id: 'region-hover', x: '-20%', y: '-20%', width: '140%', height: '140%' });
        const hfFlood = createSVG('feFlood', { 'flood-color': '#ffffff', 'flood-opacity': '0.3', result: 'flood' });
        const hfComposite = createSVG('feComposite', { in: 'flood', in2: 'SourceGraphic', operator: 'in', result: 'mask' });
        const hfBlur = createSVG('feGaussianBlur', { in: 'mask', stdDeviation: '3', result: 'blur' });
        const hfMerge = createSVG('feMerge');
        hfMerge.appendChild(createSVG('feMergeNode', { in: 'blur' }));
        hfMerge.appendChild(createSVG('feMergeNode', { in: 'SourceGraphic' }));
        hoverFilter.appendChild(hfFlood);
        hoverFilter.appendChild(hfComposite);
        hoverFilter.appendChild(hfBlur);
        hoverFilter.appendChild(hfMerge);
        defs.appendChild(hoverFilter);

        svgEl.appendChild(defs);

        // -- Background --
        svgEl.appendChild(createSVG('rect', {
            x: 0, y: 0, width: 800, height: 600,
            fill: '#0a0e17', rx: 4
        }));

        // -- Subtle grid --
        const gridGroup = createSVG('g', { opacity: '0.06' });
        for (let gx = 0; gx <= 800; gx += 50) {
            gridGroup.appendChild(createSVG('line', {
                x1: gx, y1: 0, x2: gx, y2: 600,
                stroke: '#ffffff', 'stroke-width': '0.5'
            }));
        }
        for (let gy = 0; gy <= 600; gy += 50) {
            gridGroup.appendChild(createSVG('line', {
                x1: 0, y1: gy, x2: 800, y2: gy,
                stroke: '#ffffff', 'stroke-width': '0.5'
            }));
        }
        svgEl.appendChild(gridGroup);

        // -- Region shapes --
        const regionsGroup = createSVG('g', { class: 'regions-layer' });

        regions.forEach(region => {
            const isSelected = region.id === selectedRegionId;
            const fill = getRegionFill(region, viewMode, state);

            // Region path
            const pathEl = createSVG('path', {
                d: region.path,
                fill: fill,
                stroke: isSelected ? '#00c77b' : 'rgba(255,255,255,0.15)',
                'stroke-width': isSelected ? '3' : '1.5',
                'stroke-linejoin': 'round',
                cursor: 'pointer',
                'data-region-id': region.id
            });

            if (isSelected) {
                pathEl.setAttribute('filter', 'url(#region-glow)');
            }

            // Hover events
            pathEl.addEventListener('mouseenter', function (e) {
                if (region.id !== selectedRegionId) {
                    this.setAttribute('filter', 'url(#region-hover)');
                    this.setAttribute('stroke', 'rgba(255,255,255,0.5)');
                    this.setAttribute('stroke-width', '2');
                }
                showMapTooltip(region, viewMode, state, e);
            });

            pathEl.addEventListener('mousemove', function (e) {
                positionTooltip(e);
            });

            pathEl.addEventListener('mouseleave', function () {
                if (region.id !== selectedRegionId) {
                    this.removeAttribute('filter');
                    this.setAttribute('stroke', 'rgba(255,255,255,0.15)');
                    this.setAttribute('stroke-width', '1.5');
                }
                hideMapTooltip();
            });

            // Click event
            pathEl.addEventListener('click', function () {
                selectedRegionId = region.id;
                if (typeof UI !== 'undefined' && UI.showRegionDetail) {
                    UI.showRegionDetail(region.id);
                }
                // Re-render to update selection visuals
                renderMap(svgEl, viewMode, state);
            });

            regionsGroup.appendChild(pathEl);
        });

        svgEl.appendChild(regionsGroup);

        // -- Labels --
        const labelsGroup = createSVG('g', { class: 'labels-layer' });

        regions.forEach(region => {
            const lx = region.labelPos.x;
            const ly = region.labelPos.y;
            const isSelected = region.id === selectedRegionId;
            const value = getViewValue(region, viewMode, state);

            // Region name
            const nameEl = createSVG('text', {
                x: lx,
                y: ly - 10,
                'text-anchor': 'middle',
                'font-family': 'Outfit, sans-serif',
                'font-size': isSelected ? '13' : '11',
                'font-weight': isSelected ? '700' : '600',
                fill: '#ffffff',
                'pointer-events': 'none',
                opacity: isSelected ? '1' : '0.9'
            });
            nameEl.textContent = region.name;
            labelsGroup.appendChild(nameEl);

            // Specialization
            const specEl = createSVG('text', {
                x: lx,
                y: ly + 4,
                'text-anchor': 'middle',
                'font-family': 'Inter, sans-serif',
                'font-size': '9',
                'font-weight': '400',
                fill: '#94a3b8',
                'pointer-events': 'none',
                opacity: '0.8'
            });
            specEl.textContent = region.specialization;
            labelsGroup.appendChild(specEl);

            // Value badge
            if (value) {
                const badgeWidth = value.length * 6.5 + 16;
                const badgeX = lx - badgeWidth / 2;
                const badgeY = ly + 10;

                labelsGroup.appendChild(createSVG('rect', {
                    x: badgeX,
                    y: badgeY,
                    width: badgeWidth,
                    height: 18,
                    rx: 9,
                    fill: 'rgba(10,14,23,0.7)',
                    stroke: 'rgba(255,255,255,0.1)',
                    'stroke-width': '0.5',
                    'pointer-events': 'none'
                }));

                const valEl = createSVG('text', {
                    x: lx,
                    y: badgeY + 13,
                    'text-anchor': 'middle',
                    'font-family': 'Inter, sans-serif',
                    'font-size': '10',
                    'font-weight': '600',
                    fill: viewMode === 'development' ? '#00c77b' : viewMode === 'economy' ? '#f5c542' : '#00b4d8',
                    'pointer-events': 'none'
                });
                valEl.textContent = value;
                labelsGroup.appendChild(valEl);
            }
        });

        svgEl.appendChild(labelsGroup);

        // -- Legend --
        const legendGroup = createSVG('g', { class: 'legend-layer' });
        const legendLabels = {
            development: ['Low', 'Medium', 'High'],
            economy: ['Low GDP', 'Mid GDP', 'High GDP'],
            population: ['Sparse', 'Medium', 'Dense']
        };
        const legendColors = {
            development: [devLevelToColor(10), devLevelToColor(50), devLevelToColor(90)],
            economy: ['rgba(0,199,123,0.3)', 'rgba(0,199,123,0.6)', 'rgba(0,199,123,0.95)'],
            population: ['rgba(0,180,216,0.3)', 'rgba(0,180,216,0.6)', 'rgba(0,180,216,0.95)']
        };

        const labels = legendLabels[viewMode] || legendLabels.development;
        const colors = legendColors[viewMode] || legendColors.development;

        const legendX = 640;
        const legendY = 555;

        // Legend background
        legendGroup.appendChild(createSVG('rect', {
            x: legendX - 10,
            y: legendY - 12,
            width: 160,
            height: 26,
            rx: 6,
            fill: 'rgba(10,14,23,0.7)',
            stroke: 'rgba(255,255,255,0.08)',
            'stroke-width': '0.5'
        }));

        labels.forEach((label, i) => {
            const lxi = legendX + i * 52;
            legendGroup.appendChild(createSVG('rect', {
                x: lxi,
                y: legendY - 4,
                width: 10,
                height: 10,
                rx: 2,
                fill: colors[i]
            }));
            const txt = createSVG('text', {
                x: lxi + 14,
                y: legendY + 5,
                'font-family': 'Inter, sans-serif',
                'font-size': '9',
                fill: '#94a3b8',
                'pointer-events': 'none'
            });
            txt.textContent = label;
            legendGroup.appendChild(txt);
        });

        svgEl.appendChild(legendGroup);
    }

    // =========================================================================
    //  PUBLIC API
    // =========================================================================

    /** Initialize the region system for a given country archetype. */
    function init(countryId) {
        if (!REGION_DATA[countryId]) {
            console.warn('Regions.init: unknown countryId "' + countryId + '"');
            return;
        }
        currentCountryId = countryId;
        selectedRegionId = null;
    }

    /** Return all regions for the current (init'd) country. */
    function getAll() {
        if (!currentCountryId || !REGION_DATA[currentCountryId]) return [];
        return REGION_DATA[currentCountryId].map(r => Object.assign({}, r));
    }

    /** Return a single region by id (searches within current country). */
    function getById(id) {
        if (!currentCountryId || !REGION_DATA[currentCountryId]) return null;
        const found = REGION_DATA[currentCountryId].find(r => r.id === id);
        return found ? Object.assign({}, found) : null;
    }

    /** Select a region (visually highlighted on next render). */
    function select(id) {
        selectedRegionId = id;
    }

    /** Deselect any currently selected region. */
    function deselect() {
        selectedRegionId = null;
    }

    /**
     * Boost a specific region's devLevel by the given amount.
     * Clamped to [0, 100].
     */
    function boostRegion(id, amt) {
        if (!currentCountryId || !REGION_DATA[currentCountryId]) return;
        const region = REGION_DATA[currentCountryId].find(r => r.id === id);
        if (region) {
            region.devLevel = Math.max(0, Math.min(100, region.devLevel + amt));
        }
    }

    /**
     * Boost ALL regions of the current country by the given amount.
     * Clamped to [0, 100].
     */
    function boostAll(amt) {
        if (!currentCountryId || !REGION_DATA[currentCountryId]) return;
        REGION_DATA[currentCountryId].forEach(region => {
            region.devLevel = Math.max(0, Math.min(100, region.devLevel + amt));
        });
    }

    // =========================================================================
    //  EXPOSE PUBLIC API
    // =========================================================================

    return {
        init:        init,
        getAll:      getAll,
        getById:     getById,
        renderMap:   renderMap,
        select:      select,
        deselect:    deselect,
        boostRegion: boostRegion,
        boostAll:    boostAll
    };
})();
