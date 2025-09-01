// Breakout Game Implementation
class BreakoutGame extends BaseGame {
    constructor() {
        super();
        this.paddle = {
            x: 0,
            y: 0,
            width: 100,
            height: 15,
            speed: 8
        };
        
        this.ball = {
            x: 0,
            y: 0,
            radius: 8,
            velocityX: 4,
            velocityY: -4,
            speed: 4
        };
        
        this.blocks = [];
        this.blockWidth = 80;
        this.blockHeight = 25;
        this.blockRows = 5;
        this.blockCols = 10;
        this.blocksPerRow = Math.floor(this.canvas.width / this.blockWidth);
        
        this.gameOver = false;
        this.gameWon = false;
        this.lives = 3;
        this.currentLevel = 1;
        
        this.init();
    }

    init() {
        // Initialize paddle position
        this.paddle.x = (this.canvas.width - this.paddle.width) / 2;
        this.paddle.y = this.canvas.height - this.paddle.height - 20;
        
        // Initialize ball position
        this.ball.x = this.canvas.width / 2;
        this.ball.y = this.paddle.y - this.ball.radius;
        
        // Initialize blocks
        this.createBlocks();
        
        // Reset game state
        this.gameOver = false;
        this.gameWon = false;
        this.lives = 3;
        this.score = 0;
        this.level = 1;
        
        this.setupInputHandlers();
    }

    createBlocks() {
        this.blocks = [];
        const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];
        
        for (let row = 0; row < this.blockRows; row++) {
            for (let col = 0; col < this.blocksPerRow; col++) {
                const x = col * this.blockWidth;
                const y = row * this.blockHeight + 50;
                
                this.blocks.push({
                    x: x,
                    y: y,
                    width: this.blockWidth - 2,
                    height: this.blockHeight - 2,
                    color: colors[row % colors.length],
                    hits: 1,
                    maxHits: 1
                });
            }
        }
    }

    setupInputHandlers() {
        // Remove existing handlers
        document.removeEventListener('keydown', this.boundKeyHandler);
        this.canvas.removeEventListener('mousemove', this.boundMouseMoveHandler);
        this.canvas.removeEventListener('touchmove', this.boundTouchMoveHandler);
        
        // Create bound handlers
        this.boundKeyHandler = this.handleKeyDown.bind(this);
        this.boundMouseMoveHandler = this.handleMouseMove.bind(this);
        this.boundTouchMoveHandler = this.handleTouchMove.bind(this);
        
        // Add event listeners
        document.addEventListener('keydown', this.boundKeyHandler);
        this.canvas.addEventListener('mousemove', this.boundMouseMoveHandler);
        this.canvas.addEventListener('touchmove', this.boundTouchMoveHandler);
    }

    handleKeyDown(event) {
        switch (event.key) {
            case 'ArrowLeft':
            case 'a':
            case 'A':
                this.movePaddle(-this.paddle.speed);
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                this.movePaddle(this.paddle.speed);
                break;
            case ' ':
                if (!this.isRunning) {
                    this.start();
                }
                break;
        }
    }

    handleMouseMove(event) {
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = event.clientX - rect.left;
        this.paddle.x = mouseX - this.paddle.width / 2;
        this.clampPaddlePosition();
    }

    handleTouchMove(event) {
        event.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const touch = event.touches[0];
        const touchX = touch.clientX - rect.left;
        this.paddle.x = touchX - this.paddle.width / 2;
        this.clampPaddlePosition();
    }

    movePaddle(deltaX) {
        this.paddle.x += deltaX;
        this.clampPaddlePosition();
    }

    clampPaddlePosition() {
        this.paddle.x = Math.max(0, Math.min(this.canvas.width - this.paddle.width, this.paddle.x));
    }

    update(deltaTime) {
        if (this.gameOver || this.gameWon) return;

        // Update ball position
        this.ball.x += this.ball.velocityX;
        this.ball.y += this.ball.velocityY;

        // Ball collision with walls
        if (this.ball.x <= this.ball.radius || this.ball.x >= this.canvas.width - this.ball.radius) {
            this.ball.velocityX = -this.ball.velocityX;
        }

        if (this.ball.y <= this.ball.radius) {
            this.ball.velocityY = -this.ball.velocityY;
        }

        // Ball collision with paddle
        if (this.ball.y + this.ball.radius >= this.paddle.y &&
            this.ball.x >= this.paddle.x &&
            this.ball.x <= this.paddle.x + this.paddle.width) {
            
            // Calculate bounce angle based on where ball hits paddle
            const hitPos = (this.ball.x - this.paddle.x) / this.paddle.width;
            const angle = (hitPos - 0.5) * Math.PI / 3; // -30 to +30 degrees
            
            this.ball.velocityX = this.ball.speed * Math.sin(angle);
            this.ball.velocityY = -this.ball.speed * Math.cos(angle);
            
            // Play hit sound
            if (window.app && window.app.audioManager) {
                window.app.audioManager.playSFX('click');
            }
        }

        // Ball collision with blocks
        this.checkBlockCollisions();

        // Ball falls below paddle
        if (this.ball.y > this.canvas.height) {
            this.lives--;
            if (this.lives <= 0) {
                this.gameOver = true;
                this.handleGameOver();
            } else {
                this.resetBall();
            }
        }

        // Check if all blocks are destroyed
        if (this.blocks.length === 0) {
            this.gameWon = true;
            this.handleGameWon();
        }
    }

    checkBlockCollisions() {
        for (let i = this.blocks.length - 1; i >= 0; i--) {
            const block = this.blocks[i];
            
            if (this.ball.x + this.ball.radius > block.x &&
                this.ball.x - this.ball.radius < block.x + block.width &&
                this.ball.y + this.ball.radius > block.y &&
                this.ball.y - this.ball.radius < block.y + block.height) {
                
                // Determine collision side and bounce accordingly
                const ballCenterX = this.ball.x;
                const ballCenterY = this.ball.y;
                const blockCenterX = block.x + block.width / 2;
                const blockCenterY = block.y + block.height / 2;
                
                const deltaX = ballCenterX - blockCenterX;
                const deltaY = ballCenterY - blockCenterY;
                
                if (Math.abs(deltaX) > Math.abs(deltaY)) {
                    // Horizontal collision
                    this.ball.velocityX = -this.ball.velocityX;
                } else {
                    // Vertical collision
                    this.ball.velocityY = -this.ball.velocityY;
                }
                
                // Reduce block hits
                block.hits--;
                if (block.hits <= 0) {
                    this.blocks.splice(i, 1);
                    this.score += 10;
                    
                    // Update app score
                    if (window.app) {
                        window.app.updateGameStats();
                    }
                }
                
                break; // Only hit one block per frame
            }
        }
    }

    resetBall() {
        this.ball.x = this.canvas.width / 2;
        this.ball.y = this.paddle.y - this.ball.radius;
        this.ball.velocityX = 4;
        this.ball.velocityY = -4;
    }

    render() {
        this.clearCanvas();
        
        // Draw background
        this.drawBackground();
        
        // Draw blocks
        this.drawBlocks();
        
        // Draw paddle
        this.drawPaddle();
        
        // Draw ball
        this.drawBall();
        
        // Draw UI
        this.drawUI();
        
        // Draw game over or win screen
        if (this.gameOver) {
            this.drawGameOver();
        } else if (this.gameWon) {
            this.drawGameWon();
        }
    }

    drawBackground() {
        // Gradient background
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#1a1a2e');
        gradient.addColorStop(1, '#16213e');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawBlocks() {
        this.blocks.forEach(block => {
            // Block shadow
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
            this.ctx.fillRect(block.x + 2, block.y + 2, block.width, block.height);
            
            // Block body
            this.ctx.fillStyle = block.color;
            this.ctx.fillRect(block.x, block.y, block.width, block.height);
            
            // Block highlight
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            this.ctx.fillRect(block.x, block.y, block.width, 3);
            this.ctx.fillRect(block.x, block.y, 3, block.height);
            
            // Block border
            this.ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
            this.ctx.lineWidth = 1;
            this.ctx.strokeRect(block.x, block.y, block.width, block.height);
        });
    }

    drawPaddle() {
        // Paddle shadow
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.fillRect(this.paddle.x + 2, this.paddle.y + 2, this.paddle.width, this.paddle.height);
        
        // Paddle body
        const gradient = this.ctx.createLinearGradient(this.paddle.x, this.paddle.y, this.paddle.x, this.paddle.y + this.paddle.height);
        gradient.addColorStop(0, '#4CAF50');
        gradient.addColorStop(1, '#2E7D32');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);
        
        // Paddle highlight
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.width, 3);
        
        // Paddle border
        this.ctx.strokeStyle = '#1B5E20';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);
    }

    drawBall() {
        // Ball shadow
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x + 2, this.ball.y + 2, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Ball body
        const gradient = this.ctx.createRadialGradient(
            this.ball.x - this.ball.radius/3, this.ball.y - this.ball.radius/3, 0,
            this.ball.x, this.ball.y, this.ball.radius
        );
        gradient.addColorStop(0, '#fff');
        gradient.addColorStop(1, '#FFD700');
        this.ctx.fillStyle = gradient;
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.radius, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Ball border
        this.ctx.strokeStyle = '#FFA000';
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
    }

    drawUI() {
        // Score and lives
        this.drawText(`Score: ${this.score}`, 10, 30, 20, '#fff');
        this.drawText(`Lives: ${this.lives}`, 10, 55, 20, '#fff');
        this.drawText(`Level: ${this.level}`, 10, 80, 20, '#fff');
        this.drawText(`Blocks: ${this.blocks.length}`, 10, 105, 20, '#fff');
        
        // Instructions
        if (!this.isRunning) {
            this.drawText('Press SPACE to launch ball', this.canvas.width / 2, this.canvas.height - 50, 18, '#fff', 'center');
            this.drawText('Use arrow keys or mouse to move paddle', this.canvas.width / 2, this.canvas.height - 30, 16, '#fff', 'center');
        }
    }

    drawGameOver() {
        // Semi-transparent overlay
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Game over text
        this.drawText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 40, 48, '#ff6b6b', 'center');
        this.drawText(`Final Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2, 24, '#fff', 'center');
        this.drawText(`Blocks Destroyed: ${this.blockRows * this.blocksPerRow - this.blocks.length}`, this.canvas.width / 2, this.canvas.height / 2 + 30, 20, '#fff', 'center');
        this.drawText('Press R to restart', this.canvas.width / 2, this.canvas.height / 2 + 70, 18, '#fff', 'center');
    }

    drawGameWon() {
        // Semi-transparent overlay
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Win text
        this.drawText('LEVEL COMPLETE!', this.canvas.width / 2, this.canvas.height / 2 - 40, 48, '#4CAF50', 'center');
        this.drawText(`Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2, 24, '#fff', 'center');
        this.drawText('All blocks destroyed!', this.canvas.width / 2, this.canvas.height / 2 + 30, 20, '#fff', 'center');
        this.drawText('Press R to play next level', this.canvas.width / 2, this.canvas.height / 2 + 70, 18, '#fff', 'center');
    }

    handleGameOver() {
        // Save score
        if (window.app) {
            window.app.saveScore('breakout', this.score);
            window.app.incrementGamesPlayed('breakout');
        }
        
        // Stop the game loop
        this.isRunning = false;
        
        // Play game over sound
        if (window.app && window.app.audioManager) {
            window.app.audioManager.playSFX('game-over');
        }
    }

    handleGameWon() {
        // Save score
        if (window.app) {
            window.app.saveScore('breakout', this.score);
            window.app.incrementGamesPlayed('breakout');
        }
        
        // Stop the game loop
        this.isRunning = false;
        
        // Play success sound
        if (window.app && window.app.audioManager) {
            window.app.audioManager.playSFX('click');
        }
    }

    reset() {
        super.reset();
        this.init();
    }

    teardown() {
        super.teardown();
        document.removeEventListener('keydown', this.boundKeyHandler);
        this.canvas.removeEventListener('mousemove', this.boundMouseMoveHandler);
        this.canvas.removeEventListener('touchmove', this.boundTouchMoveHandler);
    }
}
