// Runner Game Implementation
class RunnerGame extends BaseGame {
    constructor() {
        super();
        this.player = { x: 100, y: 0, width: 40, height: 60, velocityY: 0, isJumping: false };
        this.obstacles = [];
        this.coins = [];
        this.groundY = 0;
        this.gameOver = false;
        this.gravity = 0.8;
        this.jumpPower = -15;
        this.gameSpeed = 5;
        
        this.init();
    }

    init() {
        this.player.x = 100;
        this.player.y = this.canvas.height - 100;
        this.player.velocityY = 0;
        this.player.isJumping = false;
        this.obstacles = [];
        this.coins = [];
        this.groundY = this.canvas.height - 100;
        this.gameOver = false;
        this.gameSpeed = 5;
        this.score = 0;
        this.level = 1;
        
        this.setupInputHandlers();
    }

    setupInputHandlers() {
        document.removeEventListener('keydown', this.boundKeyHandler);
        this.boundKeyHandler = this.handleKeyDown.bind(this);
        document.addEventListener('keydown', this.boundKeyHandler);
    }

    handleKeyDown(event) {
        if (this.gameOver && event.key === 'r') {
            this.reset();
            return;
        }
        
        if (event.code === 'Space' && !this.player.isJumping) {
            this.jump();
        }
    }

    jump() {
        this.player.velocityY = this.jumpPower;
        this.player.isJumping = true;
    }

    generateObstacles() {
        if (Math.random() < 0.02) {
            this.obstacles.push({
                x: this.canvas.width,
                y: this.groundY,
                width: 30,
                height: 50
            });
        }
    }

    generateCoins() {
        if (Math.random() < 0.03) {
            this.coins.push({
                x: this.canvas.width,
                y: this.groundY - 100,
                width: 20,
                height: 20,
                collected: false
            });
        }
    }

    update(deltaTime) {
        if (this.gameOver) return;

        // Update player physics
        this.player.velocityY += this.gravity;
        this.player.y += this.player.velocityY;

        // Ground collision
        if (this.player.y >= this.groundY - this.player.height) {
            this.player.y = this.groundY - this.player.height;
            this.player.velocityY = 0;
            this.player.isJumping = false;
        }

        // Generate obstacles and coins
        this.generateObstacles();
        this.generateCoins();

        // Update obstacles
        this.obstacles.forEach((obstacle, index) => {
            obstacle.x -= this.gameSpeed;
            
            // Check collision
            if (this.checkCollision(this.player, obstacle)) {
                this.gameOver = true;
                this.handleGameOver();
            }
        });

        // Remove off-screen obstacles
        this.obstacles = this.obstacles.filter(obstacle => obstacle.x > -obstacle.width);

        // Update coins
        this.coins.forEach((coin, index) => {
            coin.x -= this.gameSpeed;
            
            // Check collection
            if (!coin.collected && this.checkCollision(this.player, coin)) {
                coin.collected = true;
                this.score += 5;
                
                if (window.app) {
                    window.app.updateGameStats();
                }
            }
        });

        // Remove off-screen coins
        this.coins = this.coins.filter(coin => coin.x > -coin.width);

        // Update score and level
        this.score += 0.1;
        this.level = Math.floor(this.score / 100) + 1;
        
        // Increase game speed
        this.gameSpeed = 5 + this.level * 0.5;
    }

    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }

    render() {
        this.clearCanvas();
        
        this.drawBackground();
        this.drawGround();
        this.drawObstacles();
        this.drawCoins();
        this.drawPlayer();
        this.drawUI();
        
        if (this.gameOver) {
            this.drawGameOver();
        }
    }

    drawBackground() {
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#E0F6FF');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawGround() {
        this.ctx.fillStyle = '#8D6E63';
        this.ctx.fillRect(0, this.groundY, this.canvas.width, this.canvas.height - this.groundY);
        
        this.ctx.fillStyle = '#4CAF50';
        this.ctx.fillRect(0, this.groundY, this.canvas.width, 10);
    }

    drawObstacles() {
        this.obstacles.forEach(obstacle => {
            this.ctx.fillStyle = '#795548';
            this.ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
            
            this.ctx.strokeStyle = '#5D4037';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
        });
    }

    drawCoins() {
        this.coins.forEach(coin => {
            if (!coin.collected) {
                this.ctx.fillStyle = '#FFD700';
                this.ctx.beginPath();
                this.ctx.arc(coin.x + coin.width/2, coin.y + coin.height/2, coin.width/2, 0, Math.PI * 2);
                this.ctx.fill();
                
                this.ctx.strokeStyle = '#FFA000';
                this.ctx.lineWidth = 2;
                this.ctx.stroke();
            }
        });
    }

    drawPlayer() {
        // Player body
        this.ctx.fillStyle = '#FFD700';
        this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // Player face
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(this.player.x + 8, this.player.y + 8, 8, 8);
        this.ctx.fillRect(this.player.x + 24, this.player.y + 8, 8, 8);
        this.ctx.fillRect(this.player.x + 12, this.player.y + 20, 16, 8);
    }

    drawUI() {
        this.drawText(`Score: ${Math.floor(this.score)}`, 10, 30, 20, '#fff');
        this.drawText(`Level: ${this.level}`, 10, 55, 20, '#fff');
        this.drawText(`Speed: ${this.gameSpeed.toFixed(1)}`, 10, 80, 20, '#fff');
    }

    drawGameOver() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 40, 48, '#ff6b6b', 'center');
        this.drawText(`Final Score: ${Math.floor(this.score)}`, this.canvas.width / 2, this.canvas.height / 2, 24, '#fff', 'center');
        this.drawText(`Level Reached: ${this.level}`, this.canvas.width / 2, this.canvas.height / 2 + 30, 20, '#fff', 'center');
        this.drawText('Press R to restart', this.canvas.width / 2, this.canvas.height / 2 + 70, 18, '#fff', 'center');
    }

    handleGameOver() {
        if (window.app) {
            window.app.saveScore('runner', Math.floor(this.score));
            window.app.incrementGamesPlayed('runner');
        }
        
        this.isRunning = false;
        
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
