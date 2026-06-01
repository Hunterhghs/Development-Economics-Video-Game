/**
 * ui.js — UI controllers for all panels, HUD, modals, and notifications
 * Convergence: The Development Economics Game
 */
const UI = (() => {
    // ===== PRIVATE STATE =====
    let currentMapView = 'development';
    let tooltipEl = null;

    // ===== DISPLAY INFO =====
    const PILLAR_INFO = {
        income:           { icon: '\u{1F4B0}', color: '#00c77b' },
        institutions:     { icon: '⚖️', color: '#3b82f6' },
        education:        { icon: '\u{1F393}', color: '#f5c542' },
        health:           { icon: '\u{1F3E5}', color: '#ef4444' },
        infrastructure:   { icon: '\u{1F3D7}️', color: '#f59e0b' },
        socialProtection: { icon: '\u{1F6E1}️', color: '#8b5cf6' },
        environment:      { icon: '\u{1F331}', color: '#22c55e' },
        innovation:       { icon: '\u{1F4A1}', color: '#00b4d8' }
    };

    const SECTOR_INFO = {
        agriculture:  { icon: '\u{1F33E}', color: '#22c55e' },
        manufacturing:{ icon: '\u{1F3ED}', color: '#f59e0b' },
        services:     { icon: '\u{1F3E2}', color: '#3b82f6' },
        digital:      { icon: '\u{1F4BB}', color: '#8b5cf6' },
        extractives:  { icon: '⛏️', color: '#ef4444' },
        publicSector: { icon: '\u{1F3DB}️', color: '#64748b' }
    };

    // ===== HELPERS =====
    function capitalize(s) {
        if (!s) return '';
        // Handle camelCase by inserting spaces
        const spaced = s.replace(/([a-z])([A-Z])/g, '$1 $2');
        return spaced.charAt(0).toUpperCase() + spaced.slice(1);
    }

    function clamp(v, lo, hi) {
        return Math.max(lo, Math.min(hi, v));
    }

    function el(id) {
        return document.getElementById(id);
    }

    // ===== INIT =====
    function init() {
        setupTabs();
        setupMapControls();
        createTooltip();
    }

    // ===== TAB SWITCHING =====
    function setupTabs() {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                btn.classList.add('active');
                const target = el('tab-' + btn.dataset.tab);
                if (target) target.classList.add('active');
            });
        });
    }

    // ===== MAP VIEW CONTROLS =====
    function setupMapControls() {
        document.querySelectorAll('.map-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.map-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                currentMapView = btn.dataset.view;
                const state = GameEngine.getState();
                const svgEl = el('country-map');
                if (svgEl && typeof Regions !== 'undefined') {
                    Regions.renderMap(svgEl, currentMapView, state);
                }
            });
        });
    }

    // ===== HUD =====
    function updateHUD(state) {
        const hudYear = el('hud-year');
        if (hudYear) hudYear.textContent = state.year;

        const hudBudget = el('hud-budget');
        if (hudBudget) hudBudget.textContent = '$' + state.budget.toFixed(1) + 'B';

        const hudDevIndex = el('hud-devindex');
        if (hudDevIndex) hudDevIndex.textContent = state.devIndex.toFixed(0) + '/100';

        const turnNum = el('turn-number');
        if (turnNum) turnNum.textContent = state.turn + '/' + state.maxTurns;

        const slider = el('timeline-slider');
        if (slider) {
            slider.value = state.year;
            slider.max = 2025 + state.maxTurns;
        }
    }

    // ===== PILLAR DASHBOARD =====
    function renderPillarDashboard(state) {
        // Draw charts via Charts module
        if (typeof Charts !== 'undefined') {
            Charts.drawRadarChart('radar-chart', state.pillars);
            Charts.drawBenchmarkBars('benchmark-bars', state.pillars);
        }

        // Render KPI grid
        const grid = el('kpi-grid');
        if (!grid) return;

        const pillarKeys = Object.keys(PILLAR_INFO);
        const snapshots = state.history && state.history.pillarSnapshots ? state.history.pillarSnapshots : [];

        grid.innerHTML = pillarKeys.map((key, idx) => {
            const info = PILLAR_INFO[key];
            const currentVal = state.pillars[key] || 0;

            // Compute change from previous snapshot
            let changeHTML = '';
            if (snapshots.length >= 2) {
                const prev = snapshots[snapshots.length - 2][key] || 0;
                const diff = currentVal - prev;
                if (diff !== 0) {
                    const cls = diff > 0 ? 'positive' : 'negative';
                    const arrow = diff > 0 ? '↑' : '↓';
                    changeHTML = '<span class="kpi-change ' + cls + '">' + arrow + ' ' + Math.abs(diff).toFixed(1) + '</span>';
                } else {
                    changeHTML = '<span class="kpi-change neutral">→ 0</span>';
                }
            }

            // Extract sparkline data from pillar snapshots
            let sparkHTML = '';
            if (snapshots.length > 1) {
                sparkHTML = '<div class="kpi-sparkline"><canvas id="pillar-spark-' + idx + '" width="120" height="28"></canvas></div>';
            }

            return '<div class="kpi-card" style="border-left:3px solid ' + info.color + '">' +
                '<div class="kpi-header">' +
                    '<span class="kpi-icon">' + info.icon + '</span>' +
                    '<span class="kpi-label">' + capitalize(key) + '</span>' +
                '</div>' +
                '<div class="kpi-value-row">' +
                    '<span class="kpi-value" style="color:' + info.color + '">' + currentVal.toFixed(0) + '<small>/100</small></span>' +
                    changeHTML +
                '</div>' +
                sparkHTML +
            '</div>';
        }).join('');

        // Draw sparklines after DOM insertion
        if (snapshots.length > 1 && typeof Charts !== 'undefined') {
            pillarKeys.forEach((key, idx) => {
                const data = snapshots.map(snap => snap[key] || 0);
                Charts.drawSparkline('pillar-spark-' + idx, data, PILLAR_INFO[key].color);
            });
        }
    }

    // ===== ECONOMY TAB =====
    function renderEconomyTab(state) {
        // Draw charts
        if (typeof Charts !== 'undefined') {
            Charts.drawGDPChart('gdp-chart', state.history.gdp || []);
            Charts.drawSectorChart('sector-chart', state.sectors);
        }

        // Render sector list
        const list = el('sector-list');
        if (!list) return;

        const sectorKeys = Object.keys(SECTOR_INFO);

        list.innerHTML = sectorKeys.map(key => {
            const info = SECTOR_INFO[key];
            const val = state.sectors[key] || 0;

            return '<div class="sector-item">' +
                '<div class="sector-icon" style="background:' + info.color + '20;color:' + info.color + '">' + info.icon + '</div>' +
                '<div class="sector-info">' +
                    '<div class="sector-name">' + capitalize(key) + '</div>' +
                    '<div class="sector-bar-container">' +
                        '<div class="sector-bar" style="width:' + clamp(val, 0, 100) + '%;background:' + info.color + '"></div>' +
                    '</div>' +
                '</div>' +
                '<div class="sector-value">' + val.toFixed(1) + '%</div>' +
            '</div>';
        }).join('');
    }

    // ===== REGION LIST =====
    function renderRegionList() {
        const list = el('region-list');
        if (!list || typeof Regions === 'undefined') return;

        const regions = Regions.getAll();
        if (!regions || regions.length === 0) {
            list.innerHTML = '<div class="empty-state">No regions available.</div>';
            return;
        }

        list.innerHTML = regions.map(r => {
            const devPercent = clamp(r.devLevel || 0, 0, 100);
            const gdpSharePercent = ((r.gdpShare || 0) * 100).toFixed(0);
            const color = r.color || '#00c77b';

            return '<div class="region-card" data-region-id="' + r.id + '">' +
                '<div class="region-color-stripe" style="background:' + color + '"></div>' +
                '<div class="region-body">' +
                    '<div class="region-header">' +
                        '<span class="region-name">' + (r.name || r.id) + '</span>' +
                        '<span class="region-dev-badge" style="background:' + color + '30;color:' + color + '">Lv ' + devPercent + '</span>' +
                    '</div>' +
                    '<div class="region-desc">' + (r.description || '') + '</div>' +
                    '<div class="region-stats-row">' +
                        '<span class="region-stat">GDP Share: ' + gdpSharePercent + '%</span>' +
                    '</div>' +
                '</div>' +
            '</div>';
        }).join('');

        // Attach click handlers
        list.querySelectorAll('.region-card').forEach(card => {
            card.addEventListener('click', () => {
                showRegionDetail(card.dataset.regionId);
            });
        });
    }

    // ===== SHOW EVENT MODAL =====
    function showEvent(event, cb) {
        const modal = el('event-modal');
        if (!modal) return;

        const iconEl = el('event-icon');
        if (iconEl) iconEl.textContent = event.icon || '⚡';

        const tagEl = el('event-tag');
        if (tagEl) tagEl.textContent = event.tag || 'EVENT';

        const titleEl = el('event-title');
        if (titleEl) titleEl.textContent = event.title || 'Untitled Event';

        const descEl = el('event-description');
        if (descEl) descEl.textContent = event.desc || event.description || '';

        const choicesContainer = el('event-choices');
        if (!choicesContainer) return;

        choicesContainer.innerHTML = (event.choices || []).map((c, i) => {
            return '<button class="event-choice-btn" data-choice="' + i + '">' +
                '<span class="choice-label">' + (c.label || 'Choice ' + (i + 1)) + '</span>' +
                '<span class="choice-desc">' + (c.desc || c.description || '') + '</span>' +
            '</button>';
        }).join('');

        modal.classList.remove('hidden');

        // Bind choice handlers (fresh each time)
        choicesContainer.querySelectorAll('.event-choice-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.dataset.choice, 10);
                modal.classList.add('hidden');
                if (cb && event.choices[idx]) {
                    cb(event.choices[idx].effects);
                }
            });
        });
    }

    // ===== SHOW POLICY MODAL =====
    function showPolicyModal(budget, turn, active, countryId, cb) {
        const modal = el('policy-modal');
        if (!modal) return;

        let remaining = budget;
        let selected = [];

        const budgetDisplay = el('policy-budget-remaining');
        if (budgetDisplay) budgetDisplay.textContent = '$' + remaining.toFixed(1) + 'B';

        // Render category filter buttons
        const catContainer = el('policy-categories');
        if (catContainer && typeof Policies !== 'undefined') {
            const cats = Policies.getCategories();
            catContainer.innerHTML = cats.map(c => {
                return '<button class="policy-cat-btn' + (c.id === 'all' ? ' active' : '') + '" data-cat="' + c.id + '">' +
                    (c.icon ? c.icon + ' ' : '') + c.name +
                '</button>';
            }).join('');

            let currentCat = 'all';

            catContainer.querySelectorAll('.policy-cat-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    catContainer.querySelectorAll('.policy-cat-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    currentCat = btn.dataset.cat;
                    renderPolicies();
                });
            });

            function renderPolicies() {
                const policies = Policies.getByCategory(currentCat, turn, active, countryId);
                const listEl = el('policy-list');
                if (!listEl) return;

                listEl.innerHTML = policies.map(p => {
                    const isSelected = selected.some(s => s.id === p.id);
                    const canAfford = remaining >= p.cost || isSelected;

                    return '<div class="policy-item' +
                        (isSelected ? ' selected' : '') +
                        (!canAfford ? ' locked' : '') +
                        '" data-id="' + p.id + '">' +
                        '<div class="policy-check">' + (isSelected ? '✓' : '') + '</div>' +
                        '<div class="policy-info">' +
                            '<div class="policy-name">' + p.name + '</div>' +
                            '<div class="policy-desc">' + (p.desc || p.description || '') + '</div>' +
                        '</div>' +
                        '<div class="policy-cost">$' + p.cost.toFixed(1) + 'B</div>' +
                    '</div>';
                }).join('');

                listEl.querySelectorAll('.policy-item:not(.locked)').forEach(item => {
                    item.addEventListener('click', () => {
                        const pid = item.dataset.id;
                        const policy = Policies.getById(pid);
                        if (!policy) return;

                        const idx = selected.findIndex(s => s.id === pid);
                        if (idx >= 0) {
                            // Deselect
                            selected.splice(idx, 1);
                            remaining += policy.cost;
                        } else if (remaining >= policy.cost) {
                            // Select
                            selected.push(policy);
                            remaining -= policy.cost;
                        }

                        if (budgetDisplay) budgetDisplay.textContent = '$' + remaining.toFixed(1) + 'B';
                        renderPolicies();
                    });
                });
            }

            renderPolicies();
        }

        modal.classList.remove('hidden');

        // Confirm button
        const confirmBtn = el('btn-confirm-policies');
        if (confirmBtn) {
            confirmBtn.onclick = () => {
                modal.classList.add('hidden');
                if (cb) cb(selected);
            };
        }

        // Close button
        const closeBtn = el('btn-close-policy');
        if (closeBtn) {
            closeBtn.onclick = () => {
                modal.classList.add('hidden');
                if (cb) cb([]);
            };
        }
    }

    // ===== COUNTRY SELECT =====
    function showCountrySelect(cb) {
        const screen = el('country-select-screen');
        if (!screen) return;

        const cardsContainer = el('country-cards');
        if (!cardsContainer || typeof Countries === 'undefined') return;

        const countries = Countries.getAll();

        cardsContainer.innerHTML = countries.map(c => {
            const starting = Countries.getStartingState(c.id);
            const difficultyStars = '★'.repeat(c.difficulty || 1) + '☆'.repeat(5 - (c.difficulty || 1));

            return '<div class="country-card" data-country-id="' + c.id + '">' +
                '<div class="country-card-icon">' + (c.icon || '\u{1F30D}') + '</div>' +
                '<div class="country-card-body">' +
                    '<h3 class="country-card-name">' + c.name + '</h3>' +
                    '<p class="country-card-desc">' + (c.description || '') + '</p>' +
                    '<div class="country-card-difficulty">' + difficultyStars + '</div>' +
                    '<div class="country-card-stats">' +
                        '<span class="country-stat">GDP: $' + (starting ? starting.gdp.toFixed(0) : '?') + 'B</span>' +
                        '<span class="country-stat">Pop: ' + (starting ? starting.population.toFixed(0) : '?') + 'M</span>' +
                        '<span class="country-stat">Dev: ' + (starting ? starting.devIndex.toFixed(0) : '?') + '/100</span>' +
                    '</div>' +
                '</div>' +
            '</div>';
        }).join('');

        screen.classList.remove('hidden');

        cardsContainer.querySelectorAll('.country-card').forEach(card => {
            card.addEventListener('click', () => {
                screen.classList.add('hidden');
                if (cb) cb(card.dataset.countryId);
            });
        });
    }

    // ===== REGION DETAIL MODAL =====
    function showRegionDetail(regionId) {
        if (typeof Regions === 'undefined') return;

        const region = Regions.getById(regionId);
        if (!region) return;

        // Select region on map
        Regions.select(regionId);
        const svgEl = el('country-map');
        if (svgEl) {
            const state = GameEngine.getState();
            Regions.renderMap(svgEl, currentMapView, state);
        }

        // Get economy data
        let econ = null;
        if (typeof GameEngine !== 'undefined' && GameEngine.getRegionEconomy) {
            econ = GameEngine.getRegionEconomy(regionId);
        }

        const nameEl = el('region-detail-name');
        if (nameEl) nameEl.textContent = region.name || regionId;

        const content = el('region-detail-content');
        if (!content) return;

        const color = region.color || '#00c77b';

        // Stats grid
        let statsHTML = '<div class="region-detail-grid">';
        statsHTML += '<div class="detail-stat"><div class="detail-stat-value">' + (econ && econ.gdp != null ? '$' + econ.gdp + 'B' : '—') + '</div><div class="detail-stat-label">Regional GDP</div></div>';
        statsHTML += '<div class="detail-stat"><div class="detail-stat-value">' + (econ && econ.population != null ? econ.population + 'M' : '—') + '</div><div class="detail-stat-label">Population</div></div>';
        statsHTML += '<div class="detail-stat"><div class="detail-stat-value">' + (region.devLevel != null ? region.devLevel : '—') + '</div><div class="detail-stat-label">Dev Level</div></div>';
        statsHTML += '<div class="detail-stat"><div class="detail-stat-value">' + ((region.gdpShare || 0) * 100).toFixed(0) + '%</div><div class="detail-stat-label">GDP Share</div></div>';
        if (econ && econ.employment != null) {
            statsHTML += '<div class="detail-stat"><div class="detail-stat-value">' + econ.employment.toFixed(0) + '%</div><div class="detail-stat-label">Employment</div></div>';
        }
        if (econ && econ.infrastructure != null) {
            statsHTML += '<div class="detail-stat"><div class="detail-stat-value">' + econ.infrastructure.toFixed(0) + '</div><div class="detail-stat-label">Infra Score</div></div>';
        }
        statsHTML += '</div>';

        // Sector info if available
        let sectorHTML = '';
        if (econ && econ.sectors) {
            sectorHTML = '<div class="region-sector-bars"><h4>Sector Composition</h4>';
            Object.keys(econ.sectors).forEach(sKey => {
                const sInfo = SECTOR_INFO[sKey] || { icon: '\u{1F4CA}', color: '#94a3b8' };
                const sVal = econ.sectors[sKey] || 0;
                sectorHTML += '<div class="d-sector-row">' +
                    '<span class="d-sector-name">' + sInfo.icon + ' ' + capitalize(sKey) + '</span>' +
                    '<div class="d-sector-bar-bg"><div class="d-sector-bar-fill" style="width:' + clamp(sVal, 0, 100) + '%;background:' + sInfo.color + '"></div></div>' +
                    '<span class="d-sector-val">' + sVal.toFixed(0) + '%</span>' +
                '</div>';
            });
            sectorHTML += '</div>';
        }

        content.innerHTML = '<p style="color:var(--text-muted,#94a3b8);margin-bottom:16px">' + (region.description || '') +
            (region.specialization ? ' — Specialization: <strong style="color:' + color + '">' + region.specialization + '</strong>' : '') +
            '</p>' + statsHTML + sectorHTML;

        const modal = el('region-modal');
        if (modal) modal.classList.remove('hidden');
    }

    function hideRegionDetail() {
        const modal = el('region-modal');
        if (modal) modal.classList.add('hidden');

        if (typeof Regions !== 'undefined') {
            Regions.deselect();
            const svgEl = el('country-map');
            if (svgEl) {
                const state = GameEngine.getState();
                Regions.renderMap(svgEl, currentMapView, state);
            }
        }
    }

    // ===== GAME OVER =====
    function showGameOver(state) {
        const screen = el('gameover-screen');
        if (!screen) return;

        let report = null;
        if (typeof Scoring !== 'undefined' && Scoring.getEndGameReport) {
            report = Scoring.getEndGameReport(state);
        }

        // Grade display
        const gradeEl = el('gameover-grade');
        if (gradeEl) {
            if (report && report.grade) {
                gradeEl.textContent = report.grade;
            } else if (typeof Scoring !== 'undefined' && Scoring.getGrade) {
                gradeEl.textContent = Scoring.getGrade(state.devIndex);
            } else {
                gradeEl.textContent = state.devIndex >= 80 ? 'A' : state.devIndex >= 60 ? 'B' : state.devIndex >= 40 ? 'C' : 'D';
            }
        }

        // Stats
        const statsEl = el('gameover-stats');
        if (statsEl) {
            const stats = [
                { l: 'Final GDP', v: '$' + (state.gdp || 0).toFixed(1) + 'B' },
                { l: 'GDP Per Capita', v: '$' + (state.gdpPerCapita || 0).toLocaleString() },
                { l: 'Population', v: (state.population || 0).toFixed(1) + 'M' },
                { l: 'Dev Index', v: (state.devIndex || 0).toFixed(0) + '/100' },
                { l: 'Satisfaction', v: (state.satisfaction || 0).toFixed(0) + '%' },
                { l: 'Political Capital', v: (state.politicalCapital || 0).toFixed(0) + '%' },
                { l: 'Debt to GDP', v: ((state.debtToGdp || 0) * 100).toFixed(1) + '%' },
                { l: 'Years Played', v: (state.turn || 0) + '/' + (state.maxTurns || 50) }
            ];

            statsEl.innerHTML = stats.map(s =>
                '<div class="gameover-stat">' +
                    '<div class="gameover-stat-label">' + s.l + '</div>' +
                    '<div class="gameover-stat-value">' + s.v + '</div>' +
                '</div>'
            ).join('');
        }

        // Pillar breakdown
        const pillarsEl = el('gameover-pillars');
        if (pillarsEl && state.pillars) {
            pillarsEl.innerHTML = '<h3>Pillar Scores</h3><div class="gameover-pillars-grid">' +
                Object.keys(PILLAR_INFO).map(key => {
                    const info = PILLAR_INFO[key];
                    const val = state.pillars[key] || 0;
                    return '<div class="gameover-pillar">' +
                        '<span class="gameover-pillar-icon">' + info.icon + '</span>' +
                        '<span class="gameover-pillar-name">' + capitalize(key) + '</span>' +
                        '<div class="gameover-pillar-bar-bg">' +
                            '<div class="gameover-pillar-bar" style="width:' + clamp(val, 0, 100) + '%;background:' + info.color + '"></div>' +
                        '</div>' +
                        '<span class="gameover-pillar-val" style="color:' + info.color + '">' + val.toFixed(0) + '</span>' +
                    '</div>';
                }).join('') +
            '</div>';
        }

        // Achievements from report
        if (report && report.achievements && report.achievements.length > 0) {
            let achEl = el('gameover-achievements');
            if (!achEl && statsEl && statsEl.parentNode) {
                achEl = document.createElement('div');
                achEl.id = 'gameover-achievements';
                statsEl.parentNode.insertBefore(achEl, statsEl.nextSibling);
            }
            if (achEl) {
                achEl.innerHTML = '<h3>Achievements</h3><div class="gameover-ach-list">' +
                    report.achievements.map(a =>
                        '<div class="gameover-ach">' +
                            '<span class="ach-icon">' + (a.icon || '\u{1F3C6}') + '</span>' +
                            '<span class="ach-text">' + (a.name || a) + '</span>' +
                        '</div>'
                    ).join('') +
                '</div>';
            }
        }

        screen.classList.remove('hidden');
    }

    // ===== TOAST NOTIFICATIONS =====
    function toast(title, msg, type) {
        type = type || 'info';
        const icons = { success: '✅', warning: '⚠️', danger: '\u{1F6A8}', info: 'ℹ️', error: '\u{1F6A8}' };
        const colors = { success: '#00c77b', warning: '#f5c542', danger: '#ef4444', info: '#00b4d8', error: '#ef4444' };

        const container = el('toast-container');
        if (!container) return;

        const toastEl = document.createElement('div');
        toastEl.className = 'toast toast-' + type;
        toastEl.style.borderLeft = '3px solid ' + (colors[type] || colors.info);
        toastEl.innerHTML =
            '<span class="toast-icon">' + (icons[type] || icons.info) + '</span>' +
            '<div class="toast-body">' +
                '<div class="toast-title">' + title + '</div>' +
                '<div class="toast-msg">' + msg + '</div>' +
            '</div>';

        container.appendChild(toastEl);

        // Animate in
        requestAnimationFrame(() => {
            toastEl.classList.add('toast-show');
        });

        // Auto-remove after 4 seconds
        setTimeout(() => {
            toastEl.classList.add('toast-hide');
            setTimeout(() => {
                if (toastEl.parentNode) toastEl.parentNode.removeChild(toastEl);
            }, 300);
        }, 4000);
    }

    // ===== MAP TOOLTIP =====
    function createTooltip() {
        tooltipEl = document.createElement('div');
        tooltipEl.className = 'map-tooltip';
        tooltipEl.style.cssText = 'position:fixed;padding:10px 16px;background:rgba(15,23,42,0.95);' +
            'border:1px solid rgba(148,163,184,0.2);border-radius:8px;color:#f1f5f9;font-size:0.8rem;' +
            'pointer-events:none;z-index:9999;display:none;backdrop-filter:blur(8px);' +
            'font-family:Inter,sans-serif;line-height:1.5;max-width:240px;box-shadow:0 8px 24px rgba(0,0,0,0.4);';
        document.body.appendChild(tooltipEl);

        document.addEventListener('mousemove', e => {
            if (tooltipEl && tooltipEl.style.display !== 'none') {
                // Keep tooltip within viewport
                const x = Math.min(e.clientX + 16, window.innerWidth - 260);
                const y = Math.min(e.clientY + 16, window.innerHeight - 100);
                tooltipEl.style.left = x + 'px';
                tooltipEl.style.top = y + 'px';
            }
        });
    }

    function showMapTooltip(region) {
        if (!tooltipEl || !region) return;

        let econ = null;
        if (typeof GameEngine !== 'undefined' && GameEngine.getRegionEconomy) {
            econ = GameEngine.getRegionEconomy(region.id);
        }

        const color = region.color || '#00c77b';
        tooltipEl.innerHTML =
            '<strong style="color:' + color + '">' + (region.name || region.id) + '</strong><br>' +
            (region.specialization ? '<span style="color:#94a3b8;font-size:0.75rem">' + region.specialization + '</span><br>' : '') +
            '<span style="font-size:0.75rem">' +
                'GDP: ' + (econ && econ.gdp != null ? '$' + econ.gdp + 'B' : '—') +
                ' • Pop: ' + (econ && econ.population != null ? econ.population + 'M' : '—') +
                ' • Dev: ' + (region.devLevel != null ? region.devLevel : '—') +
            '</span>';
        tooltipEl.style.display = 'block';
    }

    function hideMapTooltip() {
        if (tooltipEl) tooltipEl.style.display = 'none';
    }

    // ===== FULL UPDATE =====
    function fullUpdate(state) {
        updateHUD(state);
        renderPillarDashboard(state);
        renderEconomyTab(state);
        renderRegionList();

        // Render the map
        if (typeof Regions !== 'undefined') {
            const svgEl = el('country-map');
            if (svgEl) {
                Regions.renderMap(svgEl, currentMapView, state);
            }
        }
    }

    // ===== PUBLIC API =====
    return {
        init:                   init,
        fullUpdate:             fullUpdate,
        updateHUD:              updateHUD,
        renderPillarDashboard:  renderPillarDashboard,
        renderEconomyTab:       renderEconomyTab,
        renderRegionList:       renderRegionList,
        showEvent:              showEvent,
        showPolicyModal:        showPolicyModal,
        showCountrySelect:      showCountrySelect,
        showRegionDetail:       showRegionDetail,
        hideRegionDetail:       hideRegionDetail,
        showGameOver:           showGameOver,
        toast:                  toast,
        showMapTooltip:         showMapTooltip,
        hideMapTooltip:         hideMapTooltip
    };
})();
