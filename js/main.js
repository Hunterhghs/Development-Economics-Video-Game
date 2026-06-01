/**
 * main.js — Game bootstrap, turn loop, save/load
 * Convergence: The Development Economics Game
 */
(() => {
    'use strict';

    const SAVE_KEY = 'convergence_save_v1';

    // Track milestone thresholds already triggered to avoid repeat toasts
    let triggeredMilestones = {
        devIndex25: false,
        devIndex50: false,
        devIndex75: false,
        gdpPerCapita5k: false,
        gdpPerCapita10k: false,
        gdpPerCapita20k: false
    };

    let previousDevIndex = null;

    // ── Tutorial ──────────────────────────────────────────────────────

    const TUTORIAL_STEPS = [
        {
            title: 'Welcome to Convergence',
            text: 'You are the Chief Development Strategist. Your mission: transform this emerging economy into a modern developed nation over 50 years.'
        },
        {
            title: 'The Map',
            text: 'Your country\'s regions are shown on the left. Click any region to view its stats. Switch between Development, Economy, and Population views.'
        },
        {
            title: 'Development Pillars',
            text: 'The dashboard tracks your progress across 8 pillars. The radar chart shows your profile. Benchmark bars show distance to developed-world standards.'
        },
        {
            title: 'Making Decisions',
            text: 'Each year, allocate your budget to policies and investments. Every decision has tradeoffs. Some policies unlock in later years as your economy matures.'
        },
        {
            title: 'Events & Shocks',
            text: 'Expect the unexpected. Economic crises, climate disasters, tech breakthroughs, and political shifts will test your strategy. Every event offers choices with real consequences.'
        },
        {
            title: 'Your Goal',
            text: 'Reach developed-world standards across ALL 8 pillars. Getting rich is the easy part — building institutions, universal services, and social fabric is the real challenge. Good luck!'
        }
    ];

    function showTutorial_() {
        const overlay = document.getElementById('tutorial-overlay');
        const titleEl = document.getElementById('tutorial-title');
        const textEl = document.getElementById('tutorial-text');
        const indicator = document.getElementById('tutorial-step-indicator');
        const btnNext = document.getElementById('btn-tutorial-next');
        const btnSkip = document.getElementById('btn-tutorial-skip');

        if (!overlay) return;

        let currentStep = 0;

        function renderStep() {
            const step = TUTORIAL_STEPS[currentStep];
            titleEl.textContent = step.title;
            textEl.textContent = step.text;

            // Build step dots
            indicator.innerHTML = '';
            for (let i = 0; i < TUTORIAL_STEPS.length; i++) {
                const dot = document.createElement('div');
                dot.className = 'step-dot' + (i === currentStep ? ' active' : '');
                indicator.appendChild(dot);
            }

            btnNext.textContent = currentStep === TUTORIAL_STEPS.length - 1 ? 'Start Playing' : 'Next';
        }

        function closeTutorial() {
            overlay.style.opacity = '0';
            setTimeout(() => {
                overlay.style.display = 'none';
                overlay.style.opacity = '';
            }, 300);
            btnNext.removeEventListener('click', onNext);
            btnSkip.removeEventListener('click', closeTutorial);
        }

        function onNext() {
            currentStep++;
            if (currentStep >= TUTORIAL_STEPS.length) {
                closeTutorial();
            } else {
                renderStep();
            }
        }

        btnNext.addEventListener('click', onNext);
        btnSkip.addEventListener('click', closeTutorial);

        overlay.style.display = 'flex';
        renderStep();
    }

    // ── Intro Screen ─────────────────────────────────────────────────

    function setupIntro() {
        // Create floating particles
        const particlesContainer = document.getElementById('intro-particles');
        if (particlesContainer) {
            for (let i = 0; i < 40; i++) {
                const particle = document.createElement('div');
                particle.className = 'particle';
                const size = Math.random() * 6 + 2;
                particle.style.width = size + 'px';
                particle.style.height = size + 'px';
                particle.style.left = Math.random() * 100 + '%';
                particle.style.top = Math.random() * 100 + '%';
                particle.style.opacity = (Math.random() * 0.5 + 0.1).toFixed(2);
                particle.style.animationDelay = (Math.random() * 5).toFixed(2) + 's';
                particle.style.animationDuration = (Math.random() * 10 + 5).toFixed(2) + 's';
                particlesContainer.appendChild(particle);
            }
        }

        // Check for saved game
        const btnLoad = document.getElementById('btn-load-game');
        if (btnLoad) {
            const savedData = localStorage.getItem(SAVE_KEY);
            if (savedData) {
                btnLoad.style.display = 'inline-flex';
            } else {
                btnLoad.style.display = 'none';
            }

            btnLoad.addEventListener('click', () => {
                loadGame();
                startGame(false);
            });
        }

        // Start button -> country select
        const btnStart = document.getElementById('btn-start-game');
        if (btnStart) {
            btnStart.addEventListener('click', () => {
                const introScreen = document.getElementById('intro-screen');
                if (introScreen) {
                    introScreen.style.transition = 'opacity 0.4s ease';
                    introScreen.style.opacity = '0';
                    setTimeout(() => {
                        introScreen.style.display = 'none';
                        introScreen.style.opacity = '';
                        introScreen.style.transition = '';
                    }, 400);
                }

                const countryScreen = document.getElementById('country-select-screen');
                if (countryScreen) {
                    countryScreen.style.display = 'flex';
                    countryScreen.style.opacity = '0';
                    requestAnimationFrame(() => {
                        countryScreen.style.transition = 'opacity 0.4s ease';
                        countryScreen.style.opacity = '1';
                    });
                }

                UI.showCountrySelect((countryId) => {
                    GameEngine.init(countryId);
                    Events.init(countryId);
                    Regions.init(countryId);
                    startGame(true);
                });
            });
        }
    }

    // ── Start Game ───────────────────────────────────────────────────

    function startGame(showTutorial) {
        // Fade out intro and country-select screens
        const introScreen = document.getElementById('intro-screen');
        const countryScreen = document.getElementById('country-select-screen');

        if (introScreen && introScreen.style.display !== 'none') {
            introScreen.style.transition = 'opacity 0.4s ease';
            introScreen.style.opacity = '0';
            setTimeout(() => {
                introScreen.style.display = 'none';
                introScreen.style.opacity = '';
                introScreen.style.transition = '';
            }, 400);
        }

        if (countryScreen && countryScreen.style.display !== 'none') {
            countryScreen.style.transition = 'opacity 0.4s ease';
            countryScreen.style.opacity = '0';
            setTimeout(() => {
                countryScreen.style.display = 'none';
                countryScreen.style.opacity = '';
                countryScreen.style.transition = '';
            }, 400);
        }

        // Show game container after screens fade
        const gameContainer = document.getElementById('game-container');
        if (gameContainer) {
            setTimeout(() => {
                gameContainer.style.display = '';
                gameContainer.classList.remove('hidden');
                gameContainer.style.opacity = '0';
                requestAnimationFrame(() => {
                    gameContainer.style.transition = 'opacity 0.5s ease';
                    gameContainer.style.opacity = '1';
                    setTimeout(() => {
                        gameContainer.style.transition = '';
                    }, 500);
                });
            }, 450);
        }

        // Initialize UI and render
        setTimeout(() => {
            UI.init();
            const state = GameEngine.getState();
            UI.fullUpdate(state);
            previousDevIndex = state.devIndex;
            resetMilestoneTracking(state);

            if (showTutorial) {
                showTutorial_();
            }
        }, 500);
    }

    // ── Turn Loop ────────────────────────────────────────────────────

    function advanceTurn() {
        const state = GameEngine.getState();

        // Check if game is already over
        if (state.turn > state.maxTurns) {
            showGameOver();
            return;
        }

        // Show policy modal — pass countryId for country-specific policy filtering
        UI.showPolicyModal(state.budget, state.turn, state.activePolicies, state.countryId, (selectedPolicies) => {
            // After policies confirmed, check for random event
            if (Events.shouldTriggerEvent()) {
                const event = Events.getRandomEvent(state);
                if (event) {
                    UI.showEvent(event, (eventEffects) => {
                        finalizeTurn(selectedPolicies, eventEffects);
                    });
                } else {
                    finalizeTurn(selectedPolicies, null);
                }
            } else {
                finalizeTurn(selectedPolicies, null);
            }
        });
    }

    function finalizeTurn(policies, eventEffects) {
        const prevState = GameEngine.getState();
        previousDevIndex = prevState.devIndex;

        // Boost regions based on policies enacted
        if (policies && policies.length > 0) {
            const boostPerPolicy = 0.5;
            const totalBoost = policies.length * boostPerPolicy;
            Regions.boostAll(totalBoost);
        }

        // Advance the game engine
        GameEngine.advanceTurn(policies, eventEffects);
        const newState = GameEngine.getState();

        // Toast notifications for each enacted policy
        if (policies && policies.length > 0) {
            policies.forEach((policyId) => {
                const policy = Policies.getById(policyId);
                if (policy) {
                    UI.toast('Policy Enacted', policy.name, 'info');
                }
            });
        }

        // Warning toasts
        if (newState.satisfaction < 25) {
            UI.toast('Warning', 'Public satisfaction is dangerously low!', 'warning');
        }

        if (previousDevIndex !== null && newState.devIndex < previousDevIndex) {
            UI.toast('Warning', 'Development index has declined!', 'warning');
        }

        // Milestone toasts
        checkMilestones(newState);

        // Full UI update
        UI.fullUpdate(newState);

        // Save progress
        saveGame();

        // ── Lose conditions ──
        if (newState.debtToGdp > 1.5) {
            UI.toast('Debt Crisis', 'Unsustainable debt has collapsed the economy. International creditors have seized control.', 'error');
            setTimeout(() => { showGameOver(); }, 1000);
            return;
        }

        if (newState.satisfaction < 10 && newState.inst && newState.inst.stability < 20) {
            UI.toast('Revolution', 'The people have risen up. Your government has been overthrown.', 'error');
            setTimeout(() => { showGameOver(); }, 1000);
            return;
        }

        // End-of-game check
        if (newState.turn > newState.maxTurns) {
            setTimeout(() => { showGameOver(); }, 1000);
        }
    }

    function checkMilestones(state) {
        // Development index milestones
        if (!triggeredMilestones.devIndex25 && state.devIndex >= 25) {
            triggeredMilestones.devIndex25 = true;
            UI.toast('Milestone', 'Development Index has reached 25 — your economy is gaining momentum!', 'success');
        }
        if (!triggeredMilestones.devIndex50 && state.devIndex >= 50) {
            triggeredMilestones.devIndex50 = true;
            UI.toast('Milestone', 'Development Index has reached 50 — you are now an emerging middle-income nation!', 'success');
        }
        if (!triggeredMilestones.devIndex75 && state.devIndex >= 75) {
            triggeredMilestones.devIndex75 = true;
            UI.toast('Milestone', 'Development Index has reached 75 — developed-world status is within reach!', 'success');
        }

        // GDP per capita milestones
        if (!triggeredMilestones.gdpPerCapita5k && state.gdpPerCapita >= 5000) {
            triggeredMilestones.gdpPerCapita5k = true;
            UI.toast('Milestone', 'GDP per capita has crossed $5,000!', 'success');
        }
        if (!triggeredMilestones.gdpPerCapita10k && state.gdpPerCapita >= 10000) {
            triggeredMilestones.gdpPerCapita10k = true;
            UI.toast('Milestone', 'GDP per capita has crossed $10,000!', 'success');
        }
        if (!triggeredMilestones.gdpPerCapita20k && state.gdpPerCapita >= 20000) {
            triggeredMilestones.gdpPerCapita20k = true;
            UI.toast('Milestone', 'GDP per capita has crossed $20,000 — welcome to the high-income club!', 'success');
        }
    }

    function resetMilestoneTracking(state) {
        // When loading a game, mark milestones already passed so they do not re-fire
        triggeredMilestones.devIndex25 = state.devIndex >= 25;
        triggeredMilestones.devIndex50 = state.devIndex >= 50;
        triggeredMilestones.devIndex75 = state.devIndex >= 75;
        triggeredMilestones.gdpPerCapita5k = state.gdpPerCapita >= 5000;
        triggeredMilestones.gdpPerCapita10k = state.gdpPerCapita >= 10000;
        triggeredMilestones.gdpPerCapita20k = state.gdpPerCapita >= 20000;
    }

    // ── Game Over ────────────────────────────────────────────────────

    function showGameOver() {
        const state = GameEngine.getState();
        UI.showGameOver(state);
    }

    // ── Save / Load ──────────────────────────────────────────────────

    function saveGame() {
        try {
            const state = GameEngine.getState();
            const regions = Regions.getAll();
            const saveData = {
                version: 1,
                timestamp: Date.now(),
                state: state,
                regions: regions,
                milestones: triggeredMilestones
            };
            localStorage.setItem(SAVE_KEY, JSON.stringify(saveData));
        } catch (e) {
            console.error('Failed to save game:', e);
            UI.toast('Save Error', 'Could not save game progress.', 'error');
        }
    }

    function loadGame() {
        try {
            const raw = localStorage.getItem(SAVE_KEY);
            if (!raw) {
                UI.toast('Load Error', 'No saved game found.', 'error');
                return false;
            }

            const saveData = JSON.parse(raw);
            const state = saveData.state;

            // Restore engine state
            GameEngine.init(state.countryId);
            GameEngine.setState(state);

            // Restore events and regions
            Events.init(state.countryId);
            Regions.init(state.countryId);

            // Restore milestone tracking
            if (saveData.milestones) {
                triggeredMilestones = saveData.milestones;
            } else {
                resetMilestoneTracking(state);
            }

            previousDevIndex = state.devIndex;
            return true;
        } catch (e) {
            console.error('Failed to load game:', e);
            UI.toast('Load Error', 'Saved game data is corrupted.', 'error');
            return false;
        }
    }

    // ── Controls ─────────────────────────────────────────────────────

    function bindControls() {
        // Next turn button
        const btnNextTurn = document.getElementById('btn-next-turn');
        if (btnNextTurn) {
            btnNextTurn.addEventListener('click', advanceTurn);
        }

        // Close region detail
        const btnCloseRegion = document.getElementById('btn-close-region');
        if (btnCloseRegion) {
            btnCloseRegion.addEventListener('click', () => {
                UI.hideRegionDetail();
            });
        }

        // Play again
        const btnPlayAgain = document.getElementById('btn-play-again');
        if (btnPlayAgain) {
            btnPlayAgain.addEventListener('click', () => {
                // Clear save
                localStorage.removeItem(SAVE_KEY);

                // Reset milestones
                triggeredMilestones = {
                    devIndex25: false,
                    devIndex50: false,
                    devIndex75: false,
                    gdpPerCapita5k: false,
                    gdpPerCapita10k: false,
                    gdpPerCapita20k: false
                };
                previousDevIndex = null;

                // Hide game over and game container
                const gameoverScreen = document.getElementById('gameover-screen');
                if (gameoverScreen) {
                    gameoverScreen.style.display = 'none';
                    gameoverScreen.classList.add('hidden');
                }

                const gameContainer = document.getElementById('game-container');
                if (gameContainer) {
                    gameContainer.style.display = 'none';
                    gameContainer.classList.add('hidden');
                }

                // Show intro screen
                const introScreen = document.getElementById('intro-screen');
                if (introScreen) {
                    introScreen.style.display = 'flex';
                    introScreen.classList.remove('hidden');
                    introScreen.style.opacity = '0';
                    requestAnimationFrame(() => {
                        introScreen.style.transition = 'opacity 0.4s ease';
                        introScreen.style.opacity = '1';
                        setTimeout(() => {
                            introScreen.style.transition = '';
                        }, 400);
                    });
                }

                // Hide load button since save is cleared
                const btnLoad = document.getElementById('btn-load-game');
                if (btnLoad) {
                    btnLoad.style.display = 'none';
                }
            });
        }
    }

    // ── Bootstrap ────────────────────────────────────────────────────

    document.addEventListener('DOMContentLoaded', () => {
        setupIntro();
        bindControls();
    });

})();
