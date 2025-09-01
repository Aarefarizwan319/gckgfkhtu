// ArcadeVerse Main Application
class ArcadeVerse {
    constructor() {
        this.currentPage = 'home';
        this.currentGame = null;
        this.gameInstance = null;
        this.settings = this.loadSettings();
        this.audioManager = new AudioManager();
        this.themeManager = new ThemeManager();
        this.toastManager = new ToastManager();
        this.modalManager = new ModalManager();
        
        this.init();
    }

    async init() {
        try {
            // Show loading screen
            this.showLoadingScreen();
            
            // Initialize PWA
            await this.initPWA();
            
            // Initialize event listeners
            this.initEventListeners();
            
            // Initialize player profile and enhanced features
            this.initPlayerProfile();
            this.initEnhancedFeatures();
            
            // Initialize games
            await this.initGames();
            
            // Hide loading screen and show app
            this.hideLoadingScreen();
            
            // Check for URL parameters
            this.checkURLParams();
            
            // Show welcome toast
            this.toastManager.show('Welcome to ArcadeVerse! 🎮', 'info');
            
        } catch (error) {
            console.error('Failed to initialize ArcadeVerse:', error);
            this.toastManager.show('Failed to initialize app', 'error');
        }
    }

    showLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        const app = document.getElementById('app');
        
        if (loadingScreen) loadingScreen.style.display = 'flex';
        if (app) app.classList.add('hidden');
    }

    hideLoadingScreen() {
        const loadingScreen = document.getElementById('loading-screen');
        const app = document.getElementById('app');
        
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
        
        if (app) app.classList.remove('hidden');
    }

    async initPWA() {
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.register('/js/service-worker.js');
                console.log('Service Worker registered:', registration);
                
                // Check for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            this.showUpdateNotification();
                        }
                    });
                });
                
            } catch (error) {
                console.error('Service Worker registration failed:', error);
            }
        }

        // Install prompt
        let deferredPrompt;
        window.addEventListener('beforeinstallprompt', (e) => {
            e.preventDefault();
            deferredPrompt = e;
            this.showInstallPrompt();
        });
    }

    showUpdateNotification() {
        this.toastManager.show('New version available! Refresh to update.', 'info');
    }

    showInstallPrompt() {
        const modal = this.modalManager.create({
            title: 'Install ArcadeVerse',
            content: `
                <p>Install ArcadeVerse as a PWA for the best experience!</p>
                <p>You'll get:</p>
                <ul>
                    <li>📱 App-like experience</li>
                    <li>💾 Offline support</li>
                    <li>🚀 Faster loading</li>
                    <li>📲 Home screen icon</li>
                </ul>
            `,
            buttons: [
                {
                    text: 'Install',
                    class: 'btn-primary',
                    action: () => {
                        if (window.deferredPrompt) {
                            window.deferredPrompt.prompt();
                            window.deferredPrompt.userChoice.then((choiceResult) => {
                                if (choiceResult.outcome === 'accepted') {
                                    this.toastManager.show('ArcadeVerse installed successfully! 🎉', 'success');
                                }
                                window.deferredPrompt = null;
                            });
                        }
                        this.modalManager.close();
                    }
                },
                {
                    text: 'Maybe Later',
                    class: 'btn-secondary',
                    action: () => this.modalManager.close()
                }
            ]
        });
    }

    initEventListeners() {
        // Navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.dataset.page;
                
                // Haptic feedback for navigation
                this.triggerHapticFeedback('short');
                
                this.navigateToPage(page);
            });
        });

        // Mobile menu toggle
        const menuToggle = document.querySelector('.menu-toggle');
        const navigation = document.querySelector('.navigation');
        
        if (menuToggle && navigation) {
            menuToggle.addEventListener('click', () => {
                menuToggle.classList.toggle('active');
                navigation.classList.toggle('active');
            });
        }

        // Header controls
        const themeToggle = document.querySelector('.theme-toggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => {
                this.themeManager.toggleTheme();
            });
        }

        const audioToggle = document.querySelector('.audio-toggle');
        if (audioToggle) {
            audioToggle.addEventListener('click', () => {
                this.audioManager.toggleAudio();
            });
        }

        const fullscreenToggle = document.querySelector('.fullscreen-toggle');
        if (fullscreenToggle) {
            fullscreenToggle.addEventListener('click', () => {
                this.toggleFullscreen();
            });
        }

        // Featured games
        document.querySelectorAll('.game-preview').forEach(preview => {
            preview.addEventListener('click', () => {
                const game = preview.dataset.game;
                
                // Haptic feedback for game selection
                this.triggerHapticFeedback('short');
                
                this.startGame(game);
            });
        });

        // Settings
        this.initSettingsEventListeners();

        // Game controls
        this.initGameControls();

        // Keyboard shortcuts
        this.initKeyboardShortcuts();

        // Window events
        window.addEventListener('resize', () => this.handleResize());
        window.addEventListener('beforeunload', () => this.handleBeforeUnload());
    }

    initSettingsEventListeners() {
        // Volume controls
        const bgmVolume = document.getElementById('bgm-volume');
        const sfxVolume = document.getElementById('sfx-volume');
        
        if (bgmVolume) {
            bgmVolume.addEventListener('input', (e) => {
                const value = e.target.value;
                this.settings.bgmVolume = parseInt(value);
                this.audioManager.setBGMVolume(value / 100);
                this.saveSettings();
                
                const volumeValue = bgmVolume.nextElementSibling;
                if (volumeValue) volumeValue.textContent = value + '%';
            });
        }

        if (sfxVolume) {
            sfxVolume.addEventListener('input', (e) => {
                const value = e.target.value;
                this.settings.sfxVolume = parseInt(value);
                this.audioManager.setSFXVolume(value / 100);
                this.saveSettings();
                
                const volumeValue = sfxVolume.nextElementSibling;
                if (volumeValue) volumeValue.textContent = value + '%';
            });
        }

        // Player Profile
        const playerNickname = document.getElementById('player-nickname');
        if (playerNickname) {
            playerNickname.addEventListener('input', (e) => {
                this.settings.playerNickname = e.target.value;
                this.saveSettings();
                this.updatePlayerProfile();
            });
        }

        // Avatar selection
        document.querySelectorAll('.avatar-option').forEach(option => {
            option.addEventListener('click', () => {
                document.querySelectorAll('.avatar-option').forEach(opt => opt.classList.remove('selected'));
                option.classList.add('selected');
                this.settings.playerAvatar = option.dataset.avatar;
                this.saveSettings();
                this.updatePlayerProfile();
            });
        });

        // Enhanced features
        const hapticFeedback = document.getElementById('haptic-feedback');
        if (hapticFeedback) {
            hapticFeedback.addEventListener('change', (e) => {
                this.settings.hapticFeedback = e.target.checked;
                this.saveSettings();
            });
        }

        const dynamicBackgrounds = document.getElementById('dynamic-backgrounds');
        if (dynamicBackgrounds) {
            dynamicBackgrounds.addEventListener('change', (e) => {
                this.settings.dynamicBackgrounds = e.target.checked;
                this.saveSettings();
                this.toggleDynamicBackgrounds();
            });
        }

        // Motion reduction
        const motionReduction = document.getElementById('motion-reduction');
        if (motionReduction) {
            motionReduction.addEventListener('change', (e) => {
                this.settings.motionReduction = e.target.checked;
                this.saveSettings();
                this.applyMotionReduction();
            });
        }

        // Clear scores
        const clearScores = document.getElementById('clear-scores');
        if (clearScores) {
            clearScores.addEventListener('click', () => {
                this.showClearScoresConfirmation();
            });
        }

        // Export data
        const exportData = document.getElementById('export-data');
        if (exportData) {
            exportData.addEventListener('click', () => {
                this.exportGameData();
            });
        }
    }

    initGameControls() {
        const pauseBtn = document.getElementById('pause-btn');
        const resetBtn = document.getElementById('reset-btn');
        const fullscreenBtn = document.getElementById('fullscreen-btn');

        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                if (this.gameInstance) {
                    if (this.gameInstance.isPaused()) {
                        this.gameInstance.resume();
                        pauseBtn.textContent = '⏸️ Pause';
                    } else {
                        this.gameInstance.pause();
                        pauseBtn.textContent = '▶️ Resume';
                    }
                }
            });
        }

        if (resetBtn) {
            resetBtn.addEventListener('click', () => {
                if (this.gameInstance) {
                    this.gameInstance.reset();
                }
            });
        }

        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('click', () => {
                this.toggleGameFullscreen();
            });
        }
    }

    initKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Escape key - close modals, exit fullscreen
            if (e.key === 'Escape') {
                if (this.modalManager.isOpen()) {
                    this.modalManager.close();
                } else if (document.fullscreenElement) {
                    document.exitFullscreen();
                }
            }

            // Space key - pause/resume game
            if (e.key === ' ' && this.gameInstance) {
                e.preventDefault();
                const pauseBtn = document.getElementById('pause-btn');
                if (pauseBtn) pauseBtn.click();
            }

            // R key - reset game
            if (e.key === 'r' && this.gameInstance) {
                e.preventDefault();
                const resetBtn = document.getElementById('reset-btn');
                if (resetBtn) resetBtn.click();
            }

            // F key - toggle fullscreen
            if (e.key === 'f') {
                e.preventDefault();
                this.toggleFullscreen();
            }

            // M key - toggle audio
            if (e.key === 'm') {
                e.preventDefault();
                this.audioManager.toggleAudio();
            }

            // T key - toggle theme
            if (e.key === 't') {
                e.preventDefault();
                this.themeManager.toggleTheme();
            }
        });
    }

    async initGames() {
        try {
            // Initialize games registry
            if (window.GamesRegistry) {
                await window.GamesRegistry.init();
                this.populateGamesGrid();
            }
        } catch (error) {
            console.error('Failed to initialize games:', error);
        }
    }

    populateGamesGrid() {
        const gamesGrid = document.getElementById('games-grid');
        if (!gamesGrid || !window.GamesRegistry) return;

        const games = window.GamesRegistry.getAllGames();
        gamesGrid.innerHTML = '';

        games.forEach(game => {
            const gameCard = this.createGameCard(game);
            gamesGrid.appendChild(gameCard);
        });

        // Search and filter functionality
        this.initSearchAndFilter();
    }

    createGameCard(game) {
        const card = document.createElement('div');
        card.className = 'card game-card';
        card.dataset.game = game.id;
        card.dataset.category = game.category;

        card.innerHTML = `
            <div class="card-header">
                <div class="game-icon">${game.icon}</div>
                <h3 class="card-title">${game.name}</h3>
                <span class="badge badge-${game.category}">${game.category}</span>
            </div>
            <div class="card-body">
                <p>${game.description}</p>
                <div class="game-stats">
                    <span>High Score: ${this.getHighScore(game.id)}</span>
                    <span>Games Played: ${this.getGamesPlayed(game.id)}</span>
                </div>
            </div>
            <div class="card-footer">
                <button class="btn btn-primary" onclick="app.startGame('${game.id}')">
                    Play Now
                </button>
            </div>
        `;

        return card;
    }

    initSearchAndFilter() {
        const searchInput = document.getElementById('game-search');
        const filterSelect = document.getElementById('game-filter');

        if (searchInput) {
            searchInput.addEventListener('input', () => {
                this.filterGames();
            });
        }

        if (filterSelect) {
            filterSelect.addEventListener('change', () => {
                this.filterGames();
            });
        }
    }

    filterGames() {
        const searchTerm = document.getElementById('game-search')?.value.toLowerCase() || '';
        const filterCategory = document.getElementById('game-filter')?.value || 'all';
        const gameCards = document.querySelectorAll('.game-card');

        gameCards.forEach(card => {
            const gameName = card.querySelector('.card-title').textContent.toLowerCase();
            const gameCategory = card.dataset.category;
            
            const matchesSearch = gameName.includes(searchTerm);
            const matchesFilter = filterCategory === 'all' || gameCategory === filterCategory;
            
            card.style.display = matchesSearch && matchesFilter ? 'block' : 'none';
        });
    }

    navigateToPage(page) {
        // Hide all pages
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        
        // Show target page
        const targetPage = document.getElementById(`${page}-page`);
        if (targetPage) {
            targetPage.classList.add('active');
        }

        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        
        const activeLink = document.querySelector(`[data-page="${page}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        // Update current page
        this.currentPage = page;

        // Close mobile menu
        const menuToggle = document.querySelector('.menu-toggle');
        const navigation = document.querySelector('.navigation');
        if (menuToggle && navigation) {
            menuToggle.classList.remove('active');
            navigation.classList.remove('active');
        }

        // Update URL
        history.pushState({ page }, '', `#${page}`);
    }

    async startGame(gameId) {
        try {
            if (!window.GamesRegistry) {
                throw new Error('Games registry not available');
            }

            const game = window.GamesRegistry.getGame(gameId);
            if (!game) {
                throw new Error(`Game ${gameId} not found`);
            }

            this.currentGame = gameId;
            this.navigateToPage('game-player');

            // Update game title and instructions
            document.getElementById('game-title').textContent = game.name;
            document.getElementById('game-instructions').innerHTML = game.instructions;

            // Initialize game
            this.gameInstance = await game.init();
            
            // Start game
            await this.gameInstance.start();

            // Play game start sound
            this.audioManager.playSFX('game-start');

            // Update game stats
            this.updateGameStats();

        } catch (error) {
            console.error('Failed to start game:', error);
            this.toastManager.show('Failed to start game', 'error');
        }
    }

    exitGame() {
        if (this.gameInstance) {
            this.gameInstance.teardown();
            this.gameInstance = null;
        }

        this.currentGame = null;
        this.navigateToPage('games');
    }

    updateGameStats() {
        if (!this.currentGame) return;

        const scoreElement = document.getElementById('game-score');
        const levelElement = document.getElementById('game-level');

        if (this.gameInstance && scoreElement) {
            scoreElement.textContent = `Score: ${this.gameInstance.getScore() || 0}`;
        }

        if (this.gameInstance && levelElement) {
            levelElement.textContent = `Level: ${this.gameInstance.getLevel() || 1}`;
        }
    }

    toggleFullscreen() {
        if (!document.fullscreenElement) {
            document.documentElement.requestFullscreen().catch(err => {
                console.error('Error attempting to enable fullscreen:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }

    toggleGameFullscreen() {
        const gameContainer = document.querySelector('.game-container');
        if (!gameContainer) return;

        if (!document.fullscreenElement) {
            gameContainer.requestFullscreen().catch(err => {
                console.error('Error attempting to enable fullscreen:', err);
            });
        } else {
            document.exitFullscreen();
        }
    }

    showClearScoresConfirmation() {
        const modal = this.modalManager.create({
            title: 'Clear All Scores',
            content: `
                <p>Are you sure you want to clear all game scores?</p>
                <p><strong>This action cannot be undone!</strong></p>
            `,
            buttons: [
                {
                    text: 'Clear All Scores',
                    class: 'btn-danger',
                    action: () => {
                        this.clearAllScores();
                        this.modalManager.close();
                    }
                },
                {
                    text: 'Cancel',
                    class: 'btn-secondary',
                    action: () => this.modalManager.close()
                }
            ]
        });
    }

    clearAllScores() {
        try {
            localStorage.removeItem('arcadeverse_scores');
            localStorage.removeItem('arcadeverse_games_played');
            this.toastManager.show('All scores cleared successfully', 'success');
        } catch (error) {
            console.error('Failed to clear scores:', error);
            this.toastManager.show('Failed to clear scores', 'error');
        }
    }

    exportGameData() {
        try {
            const data = {
                scores: this.getAllScores(),
                gamesPlayed: this.getAllGamesPlayed(),
                settings: this.settings,
                exportDate: new Date().toISOString()
            };

            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = 'arcadeverse-data.json';
            a.click();
            
            URL.revokeObjectURL(url);
            this.toastManager.show('Game data exported successfully', 'success');
            
        } catch (error) {
            console.error('Failed to export data:', error);
            this.toastManager.show('Failed to export data', 'error');
        }
    }

    getHighScore(gameId) {
        try {
            const scores = JSON.parse(localStorage.getItem('arcadeverse_scores') || '{}');
            return scores[gameId] || 0;
        } catch (error) {
            return 0;
        }
    }

    getGamesPlayed(gameId) {
        try {
            const gamesPlayed = JSON.parse(localStorage.getItem('arcadeverse_games_played') || '{}');
            return gamesPlayed[gameId] || 0;
        } catch (error) {
            return 0;
        }
    }

    getAllScores() {
        try {
            return JSON.parse(localStorage.getItem('arcadeverse_scores') || '{}');
        } catch (error) {
            return {};
        }
    }

    getAllGamesPlayed() {
        try {
            return JSON.parse(localStorage.getItem('arcadeverse_games_played') || '{}');
        } catch (error) {
            return {};
        }
    }

    saveScore(gameId, score) {
        try {
            const scores = this.getAllScores();
            const currentHigh = scores[gameId] || 0;
            
            if (score > currentHigh) {
                scores[gameId] = score;
                localStorage.setItem('arcadeverse_scores', JSON.stringify(scores));
                this.toastManager.show(`New high score: ${score}! 🎉`, 'success');
                return true;
            }
            
            return false;
        } catch (error) {
            console.error('Failed to save score:', error);
            return false;
        }
    }

    incrementGamesPlayed(gameId) {
        try {
            const gamesPlayed = this.getAllGamesPlayed();
            gamesPlayed[gameId] = (gamesPlayed[gameId] || 0) + 1;
            localStorage.setItem('arcadeverse_games_played', JSON.stringify(gamesPlayed));
        } catch (error) {
            console.error('Failed to increment games played:', error);
        }
    }

    loadSettings() {
        try {
            const saved = localStorage.getItem('arcadeverse_settings');
            return saved ? JSON.parse(saved) : this.getDefaultSettings();
        } catch (error) {
            console.error('Failed to load settings:', error);
            return this.getDefaultSettings();
        }
    }

    getDefaultSettings() {
        return {
            theme: 'dark',
            bgmVolume: 50,
            sfxVolume: 80,
            playerAvatar: '🎮',
            playerNickname: 'Player',
            hapticFeedback: true,
            dynamicBackgrounds: true,
            motionReduction: false
        };
    }

    saveSettings() {
        try {
            localStorage.setItem('arcadeverse_settings', JSON.stringify(this.settings));
        } catch (error) {
            console.error('Failed to save settings:', error);
        }
    }

    applyMotionReduction() {
        if (this.settings.motionReduction) {
            document.documentElement.style.setProperty('--transition-fast', '0.01ms');
            document.documentElement.style.setProperty('--transition-normal', '0.01ms');
            document.documentElement.style.setProperty('--transition-slow', '0.01ms');
            document.body.classList.add('no-motion');
        } else {
            document.documentElement.style.setProperty('--transition-fast', '0.15s ease');
            document.documentElement.style.setProperty('--transition-normal', '0.3s ease');
            document.documentElement.style.setProperty('--transition-slow', '0.5s ease');
            document.body.classList.remove('no-motion');
        }
    }

    initPlayerProfile() {
        // Set initial avatar and nickname
        this.updatePlayerProfile();
        
        // Load saved values into UI
        const nicknameInput = document.getElementById('player-nickname');
        if (nicknameInput) {
            nicknameInput.value = this.settings.playerNickname;
        }
        
        // Set initial avatar selection
        const avatarOptions = document.querySelectorAll('.avatar-option');
        avatarOptions.forEach(option => {
            if (option.dataset.avatar === this.settings.playerAvatar) {
                option.classList.add('selected');
            } else {
                option.classList.remove('selected');
            }
        });
    }

    updatePlayerProfile() {
        // Update display elements with player info
        const playerElements = document.querySelectorAll('.player-avatar, .player-nickname');
        playerElements.forEach(element => {
            if (element.classList.contains('player-avatar')) {
                element.textContent = this.settings.playerAvatar;
            } else if (element.classList.contains('player-nickname')) {
                element.textContent = this.settings.playerNickname;
            }
        });
    }

    initEnhancedFeatures() {
        // Initialize dynamic backgrounds
        this.initDynamicBackgrounds();
        
        // Apply current settings
        this.toggleDynamicBackgrounds();
        this.applyMotionReduction();
    }

    initDynamicBackgrounds() {
        const starfield = document.getElementById('starfield');
        if (starfield) {
            // Create stars
            for (let i = 0; i < 100; i++) {
                const star = document.createElement('div');
                star.className = 'star';
                star.style.left = Math.random() * 100 + '%';
                star.style.top = Math.random() * 100 + '%';
                star.style.animationDelay = Math.random() * 3 + 's';
                starfield.appendChild(star);
            }
        }
    }

    toggleDynamicBackgrounds() {
        const dynamicBg = document.getElementById('dynamic-bg');
        if (dynamicBg) {
            if (this.settings.dynamicBackgrounds && !this.settings.motionReduction) {
                dynamicBg.style.display = 'block';
            } else {
                dynamicBg.style.display = 'none';
            }
        }
    }

    // Haptic feedback method for games to use
    triggerHapticFeedback(pattern = 'short') {
        if (!this.settings.hapticFeedback || !navigator.vibrate) return;
        
        const patterns = {
            short: [50],
            medium: [100],
            long: [200],
            double: [100, 50, 100],
            success: [100, 50, 100, 50, 200],
            error: [200, 100, 200]
        };
        
        navigator.vibrate(patterns[pattern] || patterns.short);
    }

    // Update game statistics display
    updateGameStats() {
        // Update score and level display in game player
        const scoreElement = document.getElementById('game-score');
        const levelElement = document.getElementById('game-level');
        
        if (this.gameInstance && scoreElement) {
            scoreElement.textContent = `Score: ${this.gameInstance.getScore()}`;
        }
        
        if (this.gameInstance && levelElement) {
            levelElement.textContent = `Level: ${this.gameInstance.getLevel()}`;
        }
    }

    checkURLParams() {
        const urlParams = new URLSearchParams(window.location.search);
        const gameParam = urlParams.get('game');
        
        if (gameParam) {
            this.startGame(gameParam);
        }
    }

    handleResize() {
        // Handle responsive behavior
        if (this.gameInstance && this.gameInstance.handleResize) {
            this.gameInstance.handleResize();
        }
    }

    handleBeforeUnload() {
        if (this.gameInstance) {
            this.gameInstance.pause();
        }
    }
}

// Audio Manager
class AudioManager {
    constructor() {
        this.bgm = document.getElementById('bgm');
        this.sfxClick = document.getElementById('sfx-click');
        this.sfxGameOver = document.getElementById('sfx-game-over');
        
        this.bgmVolume = 0.5;
        this.sfxVolume = 0.8;
        this.isMuted = false;
        
        this.init();
    }

    init() {
        if (this.bgm) {
            this.bgm.volume = this.bgmVolume;
            this.bgm.addEventListener('ended', () => {
                this.bgm.currentTime = 0;
                this.bgm.play();
            });
        }
    }

    playBGM() {
        if (this.bgm && !this.isMuted) {
            this.bgm.play().catch(error => {
                console.log('BGM autoplay prevented:', error);
            });
        }
    }

    stopBGM() {
        if (this.bgm) {
            this.bgm.pause();
            this.bgm.currentTime = 0;
        }
    }

    playSFX(type) {
        if (this.isMuted) return;

        let sfx;
        switch (type) {
            case 'click':
                sfx = this.sfxClick;
                break;
            case 'game-over':
                sfx = this.sfxGameOver;
                break;
            default:
                return;
        }

        if (sfx) {
            sfx.volume = this.sfxVolume;
            sfx.currentTime = 0;
            sfx.play().catch(error => {
                console.log('SFX play prevented:', error);
            });
        }
    }

    setBGMVolume(volume) {
        this.bgmVolume = volume;
        if (this.bgm) {
            this.bgm.volume = volume;
        }
    }

    setSFXVolume(volume) {
        this.sfxVolume = volume;
    }

    toggleAudio() {
        this.isMuted = !this.isMuted;
        
        if (this.isMuted) {
            this.stopBGM();
        } else {
            this.playBGM();
        }
        
        this.updateAudioToggleButton();
    }

    updateAudioToggleButton() {
        const audioToggle = document.querySelector('.audio-toggle');
        if (audioToggle) {
            const audioOn = audioToggle.querySelector('.audio-on');
            const audioOff = audioToggle.querySelector('.audio-off');
            
            if (this.isMuted) {
                audioOn.style.display = 'none';
                audioOff.style.display = 'inline';
            } else {
                audioOn.style.display = 'inline';
                audioOff.style.display = 'none';
            }
        }
    }
}

// Theme Manager
class ThemeManager {
    constructor() {
        this.currentTheme = 'light';
        this.init();
    }

    init() {
        // Check for saved theme
        const savedTheme = localStorage.getItem('arcadeverse_theme');
        if (savedTheme) {
            this.setTheme(savedTheme);
        } else {
            // Default to dark theme for better visual appeal
            this.setTheme('dark');
        }

        // Listen for system theme changes
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (!localStorage.getItem('arcadeverse_theme')) {
                this.setTheme(e.matches ? 'dark' : 'light');
            }
        });
    }

    setTheme(theme) {
        this.currentTheme = theme;
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('arcadeverse_theme', theme);
        this.updateThemeToggleButton();
    }

    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }

    updateThemeToggleButton() {
        const themeToggle = document.querySelector('.theme-toggle');
        if (themeToggle) {
            const lightIcon = themeToggle.querySelector('.light-icon');
            const darkIcon = themeToggle.querySelector('.dark-icon');
            
            if (this.currentTheme === 'dark') {
                lightIcon.style.display = 'inline';
                darkIcon.style.display = 'none';
            } else {
                lightIcon.style.display = 'none';
                darkIcon.style.display = 'inline';
            }
        }
    }
}

// Toast Manager
class ToastManager {
    constructor() {
        this.container = document.getElementById('toast-container');
        this.toasts = [];
    }

    show(message, type = 'info', title = null, duration = 5000) {
        const toast = this.createToast(message, type, title);
        this.container.appendChild(toast);
        this.toasts.push(toast);

        // Auto-remove after duration
        setTimeout(() => {
            this.removeToast(toast);
        }, duration);

        return toast;
    }

    createToast(message, type, title) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = this.getTypeIcon(type);
        const displayTitle = title || this.getTypeTitle(type);
        
        toast.innerHTML = `
            <span class="toast-icon">${icon}</span>
            <div class="toast-content">
                <div class="toast-title">${displayTitle}</div>
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close" aria-label="Close toast">×</button>
        `;

        // Close button
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => this.removeToast(toast));

        return toast;
    }

    removeToast(toast) {
        if (toast.parentNode) {
            toast.classList.add('removing');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
                const index = this.toasts.indexOf(toast);
                if (index > -1) {
                    this.toasts.splice(index, 1);
                }
            }, 300);
        }
    }

    getTypeIcon(type) {
        switch (type) {
            case 'success': return '✅';
            case 'error': return '❌';
            case 'warning': return '⚠️';
            case 'info': return 'ℹ️';
            default: return 'ℹ️';
        }
    }

    getTypeTitle(type) {
        switch (type) {
            case 'success': return 'Success';
            case 'error': return 'Error';
            case 'warning': return 'Warning';
            case 'info': return 'Info';
            default: return 'Info';
        }
    }
}

// Modal Manager
class ModalManager {
    constructor() {
        this.container = document.getElementById('modal-container');
        this.currentModal = null;
    }

    create(options) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        
        modal.innerHTML = `
            <div class="modal-header">
                <h3 class="modal-title">${options.title}</h3>
                <button class="modal-close" aria-label="Close modal">×</button>
            </div>
            <div class="modal-body">
                ${options.content}
            </div>
            ${options.buttons ? `
                <div class="modal-footer">
                    ${options.buttons.map(btn => `
                        <button class="btn ${btn.class}" onclick="this.closest('.modal').dataset.action='${btn.action.toString()}'; app.modalManager.close()">
                            ${btn.text}
                        </button>
                    `).join('')}
                </div>
            ` : ''}
        `;

        // Close button
        const closeBtn = modal.querySelector('.modal-close');
        closeBtn.addEventListener('click', () => this.close());

        // Close on backdrop click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.close();
            }
        });

        this.currentModal = modal;
        this.container.appendChild(modal);
        this.container.classList.add('active');

        return modal;
    }

    close() {
        if (this.currentModal) {
            this.container.classList.remove('active');
            setTimeout(() => {
                if (this.currentModal.parentNode) {
                    this.currentModal.parentNode.removeChild(this.currentModal);
                }
                this.currentModal = null;
            }, 200);
        }
    }

    isOpen() {
        return this.currentModal !== null;
    }
}

// Global functions for HTML onclick handlers
function navigateToPage(page) {
    if (window.app) {
        window.app.navigateToPage(page);
    }
}

function exitGame() {
    if (window.app) {
        window.app.exitGame();
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new ArcadeVerse();
});

// Handle browser back/forward
window.addEventListener('popstate', (event) => {
    if (event.state && event.state.page && window.app) {
        window.app.navigateToPage(event.state.page);
    }
});
