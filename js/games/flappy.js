// Flappy Bird Game Implementation
class FlappyGame extends BaseGame {
    constructor() {
        super();
        this.bird = {
            x: 100,
            y: 300,
            velocity: 0,
            gravity: 0.5,
            jumpPower: -8,
            size: 20
        };
        
        this.pipes = [];
        this.pipeWidth = 60;
        this.pipeGap = 150;
        this.pipeSpacing = 200;
        this.groundY = this.canvas.height - 50;
        this.gameOver = false;
        this.pipesPassed = 0;
        this.backgroundOffset = 0;
        
        this.init();
    }

    init() {
        this.bird.y = this.canvas.height / 2;
        this.bird.velocity = 0;
        this.pipes = [];
        this.gameOver = false;
        this.score = 0;
        this.level = 1;
        this.pipesPassed = 0;
        this.backgroundOffset = 0;
        
        // Generate initial pipes
        this.generatePipes();
        
        this.setupInputHandlers();
    }

    setupInputHandlers() {
        // Remove existing handlers
        document.removeEventListener('keydown', this.boundKeyHandler);
        this.canvas.removeEventListener('touchstart', this.boundTouchHandler);
        this.canvas.removeEventListener('mousedown', this.boundMouseHandler);
        
        // Create bound handlers
        this.boundKeyHandler = this.handleKeyDown.bind(this);
        this.boundTouchHandler = this.handleTouchStart.bind(this);
        this.boundMouseHandler = this.handleMouseDown.bind(this);
        
        // Add event listeners
        document.addEventListener('keydown', this.boundKeyHandler);
        this.canvas.addEventListener('touchstart', this.boundTouchHandler);
        this.canvas.addEventListener('mousedown', this.boundMouseHandler);
    }

    handleKeyDown(event) {
        if (event.code === 'Space') {
            event.preventDefault();
            this.jump();
        }
    }

    handleTouchStart(event) {
        event.preventDefault();
        this.jump();
    }

    handleMouseDown(event) {
        this.jump();
    }

    jump() {
        if (this.gameOver) {
            this.reset();
            return;
        }
        
        this.bird.velocity = this.bird.jumpPower;
        
        // Haptic feedback for jump
        if (window.app) {
            window.app.triggerHapticFeedback('short');
        }
        
        // Play jump sound
        if (window.app && window.app.audioManager) {
            window.app.audioManager.playSFX('click');
        }
    }

    generatePipes() {
        const lastPipe = this.pipes[this.pipes.length - 1];
        const startX = lastPipe ? lastPipe.x + this.pipeSpacing : this.canvas.width + 100;
        
        for (let i = 0; i < 3; i++) {
            const gapY = Math.random() * (this.canvas.height - this.pipeGap - 100) + 50;
            
            this.pipes.push({
                x: startX + i * this.pipeSpacing,
                gapY: gapY,
                passed: false
            });
        }
    }

    update(deltaTime) {
        if (this.gameOver) return;

        // Update bird physics
        this.bird.velocity += this.bird.gravity;
        this.bird.y += this.bird.velocity;

        // Update background scroll
        this.backgroundOffset -= 2;
        if (this.backgroundOffset <= -this.canvas.width) {
            this.backgroundOffset = 0;
        }

        // Update pipes
        this.pipes.forEach(pipe => {
            pipe.x -= 2;

            // Check if bird passed pipe
            if (!pipe.passed && pipe.x + this.pipeWidth < this.bird.x) {
                pipe.passed = true;
                this.pipesPassed++;
                this.score += 10;
                
                // Haptic feedback for passing pipe
                if (window.app) {
                    window.app.triggerHapticFeedback('short');
                }
                
                // Increase level every 10 pipes
                if (this.pipesPassed % 10 === 0) {
                    this.level++;
                    
                    // Haptic feedback for level up
                    if (window.app) {
                        window.app.triggerHapticFeedback('success');
                    }
                }
                
                // Update app score
                if (window.app) {
                    window.app.updateGameStats();
                }
            }
        });

        // Remove off-screen pipes
        this.pipes = this.pipes.filter(pipe => pipe.x > -this.pipeWidth);

        // Generate new pipes if needed
        if (this.pipes.length < 3) {
            this.generatePipes();
        }

        // Check collisions
        this.checkCollisions();

        // Check if bird hits ground or ceiling
        if (this.bird.y >= this.groundY - this.bird.size || this.bird.y <= 0) {
            this.gameOver = true;
            this.handleGameOver();
        }
    }

    checkCollisions() {
        this.pipes.forEach(pipe => {
            // Check collision with top pipe
            if (this.bird.x + this.bird.size > pipe.x && 
                this.bird.x < pipe.x + this.pipeWidth &&
                this.bird.y < pipe.gapY) {
                this.gameOver = true;
                this.handleGameOver();
            }
            
            // Check collision with bottom pipe
            if (this.bird.x + this.bird.size > pipe.x && 
                this.bird.x < pipe.x + this.pipeWidth &&
                this.bird.y + this.bird.size > pipe.gapY + this.pipeGap) {
                this.gameOver = true;
                this.handleGameOver();
            }
        });
    }

    render() {
        this.clearCanvas();
        
        // Draw background
        this.drawBackground();
        
        // Draw pipes
        this.drawPipes();
        
        // Draw ground
        this.drawGround();
        
        // Draw bird
        this.drawBird();
        
        // Draw UI
        this.drawUI();
        
        // Draw game over screen
        if (this.gameOver) {
            this.drawGameOver();
        }
    }

    drawBackground() {
        // Sky gradient
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#87CEEB');
        gradient.addColorStop(1, '#E0F6FF');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Clouds
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        for (let i = 0; i < 5; i++) {
            const x = (i * 200 + this.backgroundOffset) % (this.canvas.width + 200);
            const y = 50 + Math.sin(i) * 30;
            this.drawCloud(x, y);
        }
    }

    drawCloud(x, y) {
        this.ctx.beginPath();
        this.ctx.arc(x, y, 30, 0, Math.PI * 2);
        this.ctx.arc(x + 25, y, 25, 0, Math.PI * 2);
        this.ctx.arc(x + 50, y, 30, 0, Math.PI * 2);
        this.ctx.arc(x + 25, y - 20, 20, 0, Math.PI * 2);
        this.ctx.fill();
    }

    drawPipes() {
        this.pipes.forEach(pipe => {
            // Top pipe
            this.ctx.fillStyle = '#2E7D32';
            this.ctx.fillRect(pipe.x, 0, this.pipeWidth, pipe.gapY);
            
            // Bottom pipe
            this.ctx.fillRect(pipe.x, pipe.gapY + this.pipeGap, this.pipeWidth, this.canvas.height - pipe.gapY - this.pipeGap);
            
            // Pipe caps
            this.ctx.fillStyle = '#1B5E20';
            this.ctx.fillRect(pipe.x - 5, pipe.gapY - 20, this.pipeWidth + 10, 20);
            this.ctx.fillRect(pipe.x - 5, pipe.gapY + this.pipeGap, this.pipeWidth + 10, 20);
            
            // Pipe highlights
            this.ctx.fillStyle = '#4CAF50';
            this.ctx.fillRect(pipe.x + 2, 0, 2, pipe.gapY);
            this.ctx.fillRect(pipe.x + 2, pipe.gapY + this.pipeGap, 2, this.canvas.height - pipe.gapY - this.pipeGap);
        });
    }

    drawGround() {
        // Ground
        this.ctx.fillStyle = '#8D6E63';
        this.ctx.fillRect(0, this.groundY, this.canvas.width, this.canvas.height - this.groundY);
        
        // Grass
        this.ctx.fillStyle = '#4CAF50';
        this.ctx.fillRect(0, this.groundY, this.canvas.width, 10);
        
        // Ground pattern
        this.ctx.fillStyle = '#6D4C41';
        for (let x = 0; x < this.canvas.width; x += 40) {
            this.ctx.fillRect(x, this.groundY + 15, 20, 2);
        }
    }

    drawBird() {
        const x = this.bird.x;
        const y = this.bird.y;
        const size = this.bird.size;
        
        // Bird body
        this.ctx.fillStyle = '#FFD700';
        this.ctx.beginPath();
        this.ctx.ellipse(x + size/2, y + size/2, size/2, size/2, 0, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Bird wing (animated)
        const wingOffset = Math.sin(Date.now() * 0.01) * 3;
        this.ctx.fillStyle = '#FFA500';
        this.ctx.beginPath();
        this.ctx.ellipse(x + size/2, y + size/2 + wingOffset, size/3, size/4, 0, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Bird eye
        this.ctx.fillStyle = '#000';
        this.ctx.beginPath();
        this.ctx.arc(x + size * 0.7, y + size * 0.3, 3, 0, Math.PI * 2);
        this.ctx.fill();
        
        // Bird beak
        this.ctx.fillStyle = '#FF6B35';
        this.ctx.beginPath();
        this.ctx.moveTo(x + size, y + size/2);
        this.ctx.lineTo(x + size + 8, y + size/2 - 3);
        this.ctx.lineTo(x + size + 8, y + size/2 + 3);
        this.ctx.closePath();
        this.ctx.fill();
        
        // Bird rotation based on velocity
        const rotation = Math.min(Math.max(this.bird.velocity * 0.1, -0.5), 0.5);
        this.ctx.save();
        this.ctx.translate(x + size/2, y + size/2);
        this.ctx.rotate(rotation);
        this.ctx.restore();
    }

    drawUI() {
        // Score
        this.drawText(`Score: ${this.score}`, 10, 30, 24, '#fff');
        this.drawText(`Pipes: ${this.pipesPassed}`, 10, 60, 18, '#fff');
        this.drawText(`Level: ${this.level}`, 10, 90, 18, '#fff');
        
        // Instructions
        if (this.score === 0) {
            this.drawText('Press SPACE or click to flap!', this.canvas.width / 2, 100, 20, '#fff', 'center');
        }
    }

    drawGameOver() {
        // Semi-transparent overlay
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Game over text
        this.drawText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 60, 48, '#fff', 'center');
        this.drawText(`Final Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 - 20, 24, '#fff', 'center');
        this.drawText(`Pipes Passed: ${this.pipesPassed}`, this.canvas.width / 2, this.canvas.height / 2 + 10, 20, '#fff', 'center');
        this.drawText('Press SPACE or click to restart', this.canvas.width / 2, this.canvas.height / 2 + 50, 18, '#fff', 'center');
    }

    handleGameOver() {
        // Save score
        if (window.app) {
            window.app.triggerHapticFeedback('error');
            window.app.saveScore('flappy', this.score);
            window.app.incrementGamesPlayed('flappy');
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
        this.canvas.removeEventListener('touchstart', this.boundTouchHandler);
        this.canvas.removeEventListener('mousedown', this.boundMouseHandler);
    }
}
