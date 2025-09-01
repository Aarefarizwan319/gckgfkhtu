// Snake Game Implementation
class SnakeGame extends BaseGame {
    constructor() {
        super();
        this.gridSize = 20;
        this.snake = [];
        this.food = {};
        this.direction = 'right';
        this.nextDirection = 'right';
        this.gameOver = false;
        this.speed = 150; // milliseconds between moves
        this.lastMoveTime = 0;
        
        this.init();
    }

    init() {
        // Initialize snake at center
        const centerX = Math.floor(this.canvas.width / this.gridSize / 2);
        const centerY = Math.floor(this.canvas.height / this.gridSize / 2);
        
        this.snake = [
            { x: centerX, y: centerY },
            { x: centerX - 1, y: centerY },
            { x: centerX - 2, y: centerY }
        ];
        
        this.direction = 'right';
        this.nextDirection = 'right';
        this.gameOver = false;
        this.score = 0;
        this.level = 1;
        this.speed = 150;
        
        this.spawnFood();
        this.setupInputHandlers();
    }

    setupInputHandlers() {
        // Remove existing handlers
        document.removeEventListener('keydown', this.boundKeyHandler);
        
        // Create bound handler
        this.boundKeyHandler = this.handleKeyDown.bind(this);
        document.addEventListener('keydown', this.boundKeyHandler);
        
        // Touch/mouse handlers for mobile
        this.canvas.addEventListener('touchstart', this.handleTouchStart.bind(this));
        this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));
    }

    handleKeyDown(event) {
        switch (event.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                if (this.direction !== 'down') {
                    this.nextDirection = 'up';
                }
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                if (this.direction !== 'up') {
                    this.nextDirection = 'down';
                }
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                if (this.direction !== 'right') {
                    this.nextDirection = 'left';
                }
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                if (this.direction !== 'left') {
                    this.nextDirection = 'right';
                }
                break;
        }
    }

    handleTouchStart(event) {
        event.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const touch = event.touches[0];
        const x = touch.clientX - rect.left;
        const y = touch.clientY - rect.top;
        
        this.handleTouchInput(x, y);
    }

    handleMouseDown(event) {
        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        this.handleTouchInput(x, y);
    }

    handleTouchInput(x, y) {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        // Determine swipe direction based on touch position relative to center
        const deltaX = x - centerX;
        const deltaY = y - centerY;
        
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            // Horizontal swipe
            if (deltaX > 0 && this.direction !== 'left') {
                this.nextDirection = 'right';
            } else if (deltaX < 0 && this.direction !== 'right') {
                this.nextDirection = 'left';
            }
        } else {
            // Vertical swipe
            if (deltaY > 0 && this.direction !== 'up') {
                this.nextDirection = 'down';
            } else if (deltaY < 0 && this.direction !== 'down') {
                this.nextDirection = 'up';
            }
        }
    }

    spawnFood() {
        let newFood;
        do {
            newFood = {
                x: Math.floor(Math.random() * (this.canvas.width / this.gridSize)),
                y: Math.floor(Math.random() * (this.canvas.height / this.gridSize))
            };
        } while (this.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
        
        this.food = newFood;
    }

    update(deltaTime) {
        if (this.gameOver) return;

        this.lastMoveTime += deltaTime;
        
        if (this.lastMoveTime >= this.speed) {
            this.moveSnake();
            this.lastMoveTime = 0;
        }
    }

    moveSnake() {
        // Update direction
        this.direction = this.nextDirection;
        
        // Get head position
        const head = { ...this.snake[0] };
        
        // Move head based on direction
        switch (this.direction) {
            case 'up':
                head.y--;
                break;
            case 'down':
                head.y++;
                break;
            case 'left':
                head.x--;
                break;
            case 'right':
                head.x++;
                break;
        }
        
        // Check collision with walls
        if (head.x < 0 || head.x >= this.canvas.width / this.gridSize ||
            head.y < 0 || head.y >= this.canvas.height / this.gridSize) {
            this.gameOver = true;
            this.handleGameOver();
            return;
        }
        
        // Check collision with self
        if (this.snake.some(segment => segment.x === head.x && segment.y === head.y)) {
            this.gameOver = true;
            this.handleGameOver();
            return;
        }
        
        // Add new head
        this.snake.unshift(head);
        
        // Check if food is eaten
        if (head.x === this.food.x && head.y === this.food.y) {
            this.score += 10;
            this.spawnFood();
            
            // Haptic feedback for eating food
            if (window.app) {
                window.app.triggerHapticFeedback('short');
            }
            
            // Increase speed every 50 points
            if (this.score % 50 === 0) {
                this.level++;
                this.speed = Math.max(50, this.speed - 10);
                
                // Haptic feedback for level up
                if (window.app) {
                    window.app.triggerHapticFeedback('success');
                }
            }
            
            // Update app score
            if (window.app) {
                window.app.updateGameStats();
            }
        } else {
            // Remove tail if no food eaten
            this.snake.pop();
        }
    }

    render() {
        this.clearCanvas();
        
        // Draw background grid
        this.drawGrid();
        
        // Draw snake
        this.drawSnake();
        
        // Draw food
        this.drawFood();
        
        // Draw UI
        this.drawUI();
        
        // Draw game over screen
        if (this.gameOver) {
            this.drawGameOver();
        }
    }

    drawGrid() {
        this.ctx.strokeStyle = '#e0e0e0';
        this.ctx.lineWidth = 0.5;
        
        for (let x = 0; x <= this.canvas.width; x += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }
        
        for (let y = 0; y <= this.canvas.height; y += this.gridSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    drawSnake() {
        this.snake.forEach((segment, index) => {
            const x = segment.x * this.gridSize;
            const y = segment.y * this.gridSize;
            
            if (index === 0) {
                // Head
                this.ctx.fillStyle = '#4CAF50';
                this.drawRect(x + 2, y + 2, this.gridSize - 4, this.gridSize - 4);
                
                // Eyes
                this.ctx.fillStyle = '#fff';
                if (this.direction === 'right') {
                    this.drawCircle(x + this.gridSize - 6, y + 6, 2);
                    this.drawCircle(x + this.gridSize - 6, y + this.gridSize - 6, 2);
                } else if (this.direction === 'left') {
                    this.drawCircle(x + 6, y + 6, 2);
                    this.drawCircle(x + 6, y + this.gridSize - 6, 2);
                } else if (this.direction === 'up') {
                    this.drawCircle(x + 6, y + 6, 2);
                    this.drawCircle(x + this.gridSize - 6, y + 6, 2);
                } else if (this.direction === 'down') {
                    this.drawCircle(x + 6, y + this.gridSize - 6, 2);
                    this.drawCircle(x + this.gridSize - 6, y + this.gridSize - 6, 2);
                }
            } else {
                // Body
                this.ctx.fillStyle = index % 2 === 0 ? '#66BB6A' : '#4CAF50';
                this.drawRect(x + 2, y + 2, this.gridSize - 4, this.gridSize - 4);
            }
        });
    }

    drawFood() {
        const x = this.food.x * this.gridSize;
        const y = this.food.y * this.gridSize;
        
        // Draw food with animation
        const time = Date.now() * 0.005;
        const scale = 0.8 + 0.2 * Math.sin(time);
        const size = (this.gridSize - 4) * scale;
        const offset = (this.gridSize - size) / 2;
        
        this.ctx.fillStyle = '#FF5722';
        this.drawCircle(x + this.gridSize / 2, y + this.gridSize / 2, size / 2);
        
        // Add shine effect
        this.ctx.fillStyle = '#FFAB91';
        this.drawCircle(x + this.gridSize / 2 - 2, y + this.gridSize / 2 - 2, size / 4);
    }

    drawUI() {
        // Draw score and level
        this.drawText(`Score: ${this.score}`, 10, 30, 16, '#333');
        this.drawText(`Level: ${this.level}`, 10, 50, 16, '#333');
        this.drawText(`Length: ${this.snake.length}`, 10, 70, 16, '#333');
    }

    drawGameOver() {
        // Semi-transparent overlay
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Game over text
        this.drawText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 40, 48, '#fff', 'center');
        this.drawText(`Final Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2, 24, '#fff', 'center');
        this.drawText(`Snake Length: ${this.snake.length}`, this.canvas.width / 2, this.canvas.height / 2 + 30, 20, '#fff', 'center');
        this.drawText('Press R to restart', this.canvas.width / 2, this.canvas.height / 2 + 60, 18, '#fff', 'center');
    }

    handleGameOver() {
        // Save score
        if (window.app) {
            window.app.triggerHapticFeedback('error');
            window.app.saveScore('snake', this.score);
            window.app.incrementGamesPlayed('snake');
        }
        
        // Stop the game loop
        this.isRunning = false;
        
        // Play game over sound
        if (window.app && window.app.audioManager) {
            window.app.audioManager.playSFX('game-over');
        }
    }

    reset() {
        super.reset();
        this.init();
    }

    teardown() {
        super.teardown();
        document.removeEventListener('keydown', this.boundKeyHandler);
    }
}
