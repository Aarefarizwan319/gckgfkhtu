// Doodle Jump Game Implementation
class DoodleGame extends BaseGame {
    constructor() {
        super();
        this.player = { x: 0, y: 0, velocityY: 0, width: 40, height: 40 };
        this.platforms = [];
        this.monsters = [];
        this.powerUps = [];
        this.gravity = 0.5;
        this.jumpPower = -12;
        this.gameOver = false;
        this.cameraY = 0;
        
        this.init();
    }

    init() {
        this.player.x = this.canvas.width / 2;
        this.player.y = this.canvas.height - 100;
        this.player.velocityY = 0;
        this.platforms = [];
        this.monsters = [];
        this.powerUps = [];
        this.gameOver = false;
        this.cameraY = 0;
        this.score = 0;
        this.level = 1;
        
        this.generateInitialPlatforms();
        this.setupInputHandlers();
    }

    generateInitialPlatforms() {
        // Generate starting platforms
        for (let i = 0; i < 10; i++) {
            this.platforms.push({
                x: Math.random() * (this.canvas.width - 100),
                y: this.canvas.height - 50 - i * 80,
                width: 80 + Math.random() * 40,
                height: 20
            });
        }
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
        
        switch (event.key) {
            case 'ArrowLeft':
            case 'a':
            case 'A':
                this.player.x -= 10;
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                this.player.x += 10;
                break;
            case ' ':
                if (this.player.velocityY >= 0) {
                    this.player.velocityY = this.jumpPower;
                }
                break;
        }
        
        // Keep player on screen
        this.player.x = Math.max(0, Math.min(this.canvas.width - this.player.width, this.player.x));
    }

    update(deltaTime) {
        if (this.gameOver) return;

        // Update player physics
        this.player.velocityY += this.gravity;
        this.player.y += this.player.velocityY;

        // Check platform collisions
        this.checkPlatformCollisions();

        // Update camera
        if (this.player.y < this.canvas.height / 2) {
            this.cameraY += this.canvas.height / 2 - this.player.y;
            this.player.y = this.canvas.height / 2;
        }

        // Generate new platforms
        this.generatePlatforms();

        // Check if player fell off screen
        if (this.player.y > this.canvas.height + 100) {
            this.gameOver = true;
            this.handleGameOver();
        }

        // Update score based on height
        this.score = Math.floor(this.cameraY / 10);
        this.level = Math.floor(this.score / 100) + 1;
    }

    checkPlatformCollisions() {
        this.platforms.forEach(platform => {
            if (this.player.velocityY > 0 &&
                this.player.x + this.player.width > platform.x &&
                this.player.x < platform.x + platform.width &&
                this.player.y + this.player.height > platform.y &&
                this.player.y + this.player.height < platform.y + platform.height + 10) {
                
                this.player.y = platform.y - this.player.height;
                this.player.velocityY = 0;
            }
        });
    }

    generatePlatforms() {
        // Remove off-screen platforms
        this.platforms = this.platforms.filter(p => p.y + p.height > this.cameraY - 100);

        // Add new platforms at the top
        while (this.platforms.length < 15) {
            this.platforms.push({
                x: Math.random() * (this.canvas.width - 100),
                y: this.cameraY - Math.random() * 200 - 100,
                width: 80 + Math.random() * 40,
                height: 20
            });
        }
    }

    render() {
        this.clearCanvas();
        
        // Draw background
        this.drawBackground();
        
        // Draw platforms
        this.drawPlatforms();
        
        // Draw player
        this.drawPlayer();
        
        // Draw UI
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

    drawPlatforms() {
        this.platforms.forEach(platform => {
            const y = platform.y - this.cameraY;
            if (y > -50 && y < this.canvas.height + 50) {
                this.ctx.fillStyle = '#4CAF50';
                this.ctx.fillRect(platform.x, y, platform.width, platform.height);
                
                this.ctx.strokeStyle = '#2E7D32';
                this.ctx.lineWidth = 2;
                this.ctx.strokeRect(platform.x, y, platform.width, platform.height);
            }
        });
    }

    drawPlayer() {
        this.ctx.fillStyle = '#FFD700';
        this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // Draw face
        this.ctx.fillStyle = '#000';
        this.ctx.fillRect(this.player.x + 8, this.player.y + 8, 8, 8);
        this.ctx.fillRect(this.player.x + 24, this.player.y + 8, 8, 8);
        this.ctx.fillRect(this.player.x + 12, this.player.y + 20, 16, 8);
    }

    drawUI() {
        this.drawText(`Score: ${this.score}`, 10, 30, 20, '#fff');
        this.drawText(`Level: ${this.level}`, 10, 55, 20, '#fff');
        this.drawText(`Height: ${Math.floor(this.cameraY)}m`, 10, 80, 20, '#fff');
    }

    drawGameOver() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 40, 48, '#ff6b6b', 'center');
        this.drawText(`Final Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2, 24, '#fff', 'center');
        this.drawText(`Height Reached: ${Math.floor(this.cameraY)}m`, this.canvas.width / 2, this.canvas.height / 2 + 30, 20, '#fff', 'center');
        this.drawText('Press R to restart', this.canvas.width / 2, this.canvas.height / 2 + 70, 18, '#fff', 'center');
    }

    handleGameOver() {
        if (window.app) {
            window.app.saveScore('doodle', this.score);
            window.app.incrementGamesPlayed('doodle');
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
