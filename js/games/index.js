// Games Registry - Manages all game instances
class GamesRegistry {
    constructor() {
        this.games = new Map();
        this.gameInstances = new Map();
    }

    async init() {
        // Register all games
        this.registerGame('snake', {
            id: 'snake',
            name: 'Snake',
            icon: '🐍',
            category: 'arcade',
            description: 'Classic snake game. Eat food to grow longer, but don\'t hit the walls or yourself!',
            instructions: `
                <h4>How to Play:</h4>
                <ul>
                    <li>Use arrow keys or WASD to control the snake</li>
                    <li>Eat the red food to grow and score points</li>
                    <li>Avoid hitting the walls or your own tail</li>
                    <li>Press SPACE to pause/resume</li>
                    <li>Press R to reset the game</li>
                </ul>
                <p><strong>Goal:</strong> Get the highest score possible!</p>
            `
        });

        this.registerGame('flappy', {
            id: 'flappy',
            name: 'Flappy Bird',
            icon: '🐦',
            category: 'arcade',
            description: 'Navigate your bird through pipes by tapping to flap. How far can you fly?',
            instructions: `
                <h4>How to Play:</h4>
                <ul>
                    <li>Click or press SPACE to make the bird flap</li>
                    <li>Navigate through the pipes without hitting them</li>
                    <li>Each pipe passed gives you 1 point</li>
                    <li>Press SPACE to pause/resume</li>
                    <li>Press R to reset the game</li>
                </ul>
                <p><strong>Goal:</strong> Pass through as many pipes as possible!</p>
            `
        });

        this.registerGame('doodle', {
            id: 'doodle',
            name: 'Doodle Jump',
            icon: '🖊️',
            category: 'arcade',
            description: 'Endless jumping adventure! Jump on platforms and avoid monsters to reach new heights.',
            instructions: `
                <h4>How to Play:</h4>
                <ul>
                    <li>Use arrow keys or WASD to move left and right</li>
                    <li>Jump on platforms to climb higher</li>
                    <li>Avoid monsters and falling off the screen</li>
                    <li>Collect power-ups for special abilities</li>
                    <li>Press SPACE to pause/resume</li>
                    <li>Press R to reset the game</li>
                </ul>
                <p><strong>Goal:</strong> Jump as high as possible!</p>
            `
        });

        this.registerGame('breakout', {
            id: 'breakout',
            name: 'Breakout',
            icon: '🧱',
            category: 'arcade',
            description: 'Break all the blocks with your paddle and ball. Don\'t let the ball fall!',
            instructions: `
                <h4>How to Play:</h4>
                <ul>
                    <li>Use arrow keys or mouse to move the paddle</li>
                    <li>Keep the ball in play by hitting it with the paddle</li>
                    <li>Break all blocks to complete the level</li>
                    <li>Some blocks may require multiple hits</li>
                    <li>Press SPACE to pause/resume</li>
                    <li>Press R to reset the game</li>
                </ul>
                <p><strong>Goal:</strong> Break all blocks and complete levels!</p>
            `
        });

        this.registerGame('2048', {
            id: '2048',
            name: '2048',
            icon: '🔢',
            category: 'puzzle',
            description: 'Slide and merge numbers to reach 2048! A challenging puzzle game.',
            instructions: `
                <h4>How to Play:</h4>
                <ul>
                    <li>Use arrow keys or swipe to move tiles</li>
                    <li>When two tiles with the same number touch, they merge into one</li>
                    <li>After each move, a new tile appears</li>
                    <li>Reach 2048 to win, or get stuck to lose</li>
                    <li>Press SPACE to pause/resume</li>
                    <li>Press R to reset the game</li>
                </ul>
                <p><strong>Goal:</strong> Create a tile with the number 2048!</p>
            `
        });

        this.registerGame('memory', {
            id: 'memory',
            name: 'Memory',
            icon: '🧠',
            category: 'puzzle',
            description: 'Test your memory by matching pairs of cards. Find all matches to win!',
            instructions: `
                <h4>How to Play:</h4>
                <ul>
                    <li>Click on cards to reveal them</li>
                    <li>Find two matching cards to make a pair</li>
                    <li>All pairs must be found to complete the game</li>
                    <li>Try to remember card positions</li>
                    <li>Press SPACE to pause/resume</li>
                    <li>Press R to reset the game</li>
                </ul>
                <p><strong>Goal:</strong> Find all matching pairs with the fewest moves!</p>
            `
        });

        this.registerGame('tictactoe', {
            id: 'tictactoe',
            name: 'Tic-Tac-Toe',
            icon: '⭕',
            category: 'puzzle',
            description: 'Classic strategy game. Get three in a row to win against the AI!',
            instructions: `
                <h4>How to Play:</h4>
                <ul>
                    <li>Click on empty squares to place your mark (X or O)</li>
                    <li>Get three of your marks in a row to win</li>
                    <li>Play against the computer AI</li>
                    <li>Try to block the AI from winning</li>
                    <li>Press R to start a new game</li>
                </ul>
                <p><strong>Goal:</strong> Get three in a row before the AI does!</p>
            `
        });

        this.registerGame('whackamole', {
            id: 'whackamole',
            name: 'Whack-a-Mole',
            icon: '🔨',
            category: 'action',
            description: 'Fast-paced action! Whack moles as they pop up. How many can you get?',
            instructions: `
                <h4>How to Play:</h4>
                <ul>
                    <li>Click on moles as they appear to score points</li>
                    <li>Moles appear randomly and disappear quickly</li>
                    <li>Score points for each mole you whack</li>
                    <li>Game gets faster as you progress</li>
                    <li>Press SPACE to pause/resume</li>
                    <li>Press R to reset the game</li>
                </ul>
                <p><strong>Goal:</strong> Whack as many moles as possible!</p>
            `
        });

        this.registerGame('runner', {
            id: 'runner',
            name: 'Runner',
            icon: '🏃',
            category: 'action',
            description: 'Endless runner game! Jump over obstacles and collect coins to survive.',
            instructions: `
                <h4>How to Play:</h4>
                <ul>
                    <li>Press SPACE or click to jump</li>
                    <li>Avoid obstacles by jumping over them</li>
                    <li>Collect coins for bonus points</li>
                    <li>Game speed increases over time</li>
                    <li>Press SPACE to pause/resume</li>
                    <li>Press R to reset the game</li>
                </ul>
                <p><strong>Goal:</strong> Run as far as possible!</p>
            `
        });

        this.registerGame('numberguess', {
            id: 'numberguess',
            name: 'Number Guess',
            icon: '🎯',
            category: 'puzzle',
            description: 'Guess the secret number! Get hints to find the answer in fewer tries.',
            instructions: `
                <h4>How to Play:</h4>
                <ul>
                    <li>Guess a number between 1 and 100</li>
                    <li>Get hints: higher or lower</li>
                    <li>Try to find the number in as few guesses as possible</li>
                    <li>Track your best scores</li>
                    <li>Press R to start a new game</li>
                </ul>
                <p><strong>Goal:</strong> Find the number in the fewest guesses!</p>
            `
        });

        console.log('Games Registry initialized with', this.games.size, 'games');
    }

    registerGame(id, gameInfo) {
        this.games.set(id, {
            ...gameInfo,
            init: () => this.createGameInstance(id)
        });
    }

    async createGameInstance(gameId) {
        if (this.gameInstances.has(gameId)) {
            const instance = this.gameInstances.get(gameId);
            instance.reset();
            return instance;
        }

        let gameInstance;
        
        switch (gameId) {
            case 'snake':
                gameInstance = new SnakeGame();
                break;
            case 'flappy':
                gameInstance = new FlappyGame();
                break;
            case 'doodle':
                gameInstance = new DoodleGame();
                break;
            case 'breakout':
                gameInstance = new BreakoutGame();
                break;
            case '2048':
                gameInstance = new Game2048();
                break;
            case 'memory':
                gameInstance = new MemoryGame();
                break;
            case 'tictactoe':
                gameInstance = new TicTacToeGame();
                break;
            case 'whackamole':
                gameInstance = new WhackAMoleGame();
                break;
            case 'runner':
                gameInstance = new RunnerGame();
                break;
            case 'numberguess':
                gameInstance = new NumberGuessGame();
                break;
            default:
                throw new Error(`Unknown game: ${gameId}`);
        }

        this.gameInstances.set(gameId, gameInstance);
        return gameInstance;
    }

    getGame(id) {
        return this.games.get(id);
    }

    getAllGames() {
        return Array.from(this.games.values());
    }

    getGamesByCategory(category) {
        return Array.from(this.games.values()).filter(game => game.category === category);
    }

    searchGames(query) {
        const searchTerm = query.toLowerCase();
        return Array.from(this.games.values()).filter(game => 
            game.name.toLowerCase().includes(searchTerm) ||
            game.description.toLowerCase().includes(searchTerm)
        );
    }
}

// Base Game Class
class BaseGame {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.isRunning = false;
        this.isPaused = false;
        this.score = 0;
        this.level = 1;
        this.animationId = null;
        this.lastTime = 0;
        
        this.init();
    }

    init() {
        // Override in subclasses
    }

    start() {
        this.isRunning = true;
        this.isPaused = false;
        this.gameLoop();
    }

    pause() {
        this.isPaused = true;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }

    resume() {
        this.isPaused = false;
        this.gameLoop();
    }

    reset() {
        this.score = 0;
        this.level = 1;
        this.isRunning = false;
        this.isPaused = false;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        this.init();
    }

    teardown() {
        this.isRunning = false;
        this.isPaused = false;
        
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        
        // Clear canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    gameLoop(currentTime = 0) {
        if (!this.isRunning || this.isPaused) return;

        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        this.update(deltaTime);
        this.render();

        this.animationId = requestAnimationFrame((time) => this.gameLoop(time));
    }

    update(deltaTime) {
        // Override in subclasses
    }

    render() {
        // Override in subclasses
    }

    getScore() {
        return this.score;
    }

    getLevel() {
        return this.level;
    }

    isPaused() {
        return this.isPaused;
    }

    handleResize() {
        // Override in subclasses if needed
    }

    // Utility methods
    drawText(text, x, y, fontSize = 20, color = '#000', align = 'left') {
        this.ctx.font = `${fontSize}px Arial`;
        this.ctx.fillStyle = color;
        this.ctx.textAlign = align;
        this.ctx.fillText(text, x, y);
    }

    drawRect(x, y, width, height, color = '#000') {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, width, height);
    }

    drawCircle(x, y, radius, color = '#000') {
        this.ctx.beginPath();
        this.ctx.arc(x, y, radius, 0, Math.PI * 2);
        this.ctx.fillStyle = color;
        this.ctx.fill();
    }

    clearCanvas() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }

    // Input handling
    handleKeyDown(event) {
        // Override in subclasses
    }

    handleKeyUp(event) {
        // Override in subclasses
    }

    handleMouseDown(event) {
        // Override in subclasses
    }

    handleMouseUp(event) {
        // Override in subclasses
    }

    handleMouseMove(event) {
        // Override in subclasses
    }

    // Touch handling for mobile
    handleTouchStart(event) {
        // Override in subclasses
    }

    handleTouchEnd(event) {
        // Override in subclasses
    }

    handleTouchMove(event) {
        // Override in subclasses
    }
}

// Initialize Games Registry
window.GamesRegistry = new GamesRegistry();
