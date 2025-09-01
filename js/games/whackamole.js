// Whack-a-Mole Game Implementation
class WhackAMoleGame extends BaseGame {
    constructor() {
        super();
        this.holes = [];
        this.moles = [];
        this.hammer = { x: 0, y: 0, isVisible: false };
        this.gameOver = false;
        this.timeLeft = 30;
        this.lastMoleSpawn = 0;
        this.spawnRate = 1000;
        
        this.init();
    }

    init() {
        this.createHoles();
        this.moles = [];
        this.gameOver = false;
        this.timeLeft = 30;
        this.lastMoleSpawn = 0;
        this.spawnRate = 1000;
        this.score = 0;
        this.level = 1;
        
        this.setupInputHandlers();
    }

    createHoles() {
        this.holes = [];
        const holeSize = 80;
        const holesPerRow = 3;
        const startX = (this.canvas.width - holesPerRow * holeSize) / 2;
        const startY = (this.canvas.height - 2 * holeSize) / 2;
        
        for (let row = 0; row < 2; row++) {
            for (let col = 0; col < holesPerRow; col++) {
                this.holes.push({
                    x: startX + col * holeSize,
                    y: startY + row * holeSize,
                    width: holeSize,
                    height: holeSize,
                    hasMole: false
                });
            }
        }
    }

    setupInputHandlers() {
        this.canvas.removeEventListener('mousemove', this.boundMouseMoveHandler);
        this.canvas.removeEventListener('click', this.boundClickHandler);
        
        this.boundMouseMoveHandler = this.handleMouseMove.bind(this);
        this.boundClickHandler = this.handleClick.bind(this);
        
        this.canvas.addEventListener('mousemove', this.boundMouseMoveHandler);
        this.canvas.addEventListener('click', this.boundClickHandler);
    }

    handleMouseMove(event) {
        const rect = this.canvas.getBoundingClientRect();
        this.hammer.x = event.clientX - rect.left;
        this.hammer.y = event.clientY - rect.top;
        this.hammer.isVisible = true;
    }

    handleClick(event) {
        if (this.gameOver) {
            this.reset();
            return;
        }

        const rect = this.canvas.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const clickY = event.clientY - rect.top;
        
        this.checkMoleHit(clickX, clickY);
    }

    checkMoleHit(clickX, clickY) {
        this.moles.forEach((mole, index) => {
            if (mole.isVisible && 
                clickX >= mole.x && clickX <= mole.x + mole.width &&
                clickY >= mole.y && clickY <= mole.y + mole.height) {
                
                // Hit the mole!
                this.score += 10;
                this.moles.splice(index, 1);
                
                if (window.app) {
                    window.app.updateGameStats();
                }
                
                // Play hit sound
                if (window.app && window.app.audioManager) {
                    window.app.audioManager.playSFX('click');
                }
            }
        });
    }

    spawnMole() {
        const availableHoles = this.holes.filter(hole => !hole.hasMole);
        if (availableHoles.length > 0) {
            const hole = availableHoles[Math.floor(Math.random() * availableHoles.length)];
            const mole = {
                x: hole.x + 10,
                y: hole.y + 10,
                width: hole.width - 20,
                height: hole.height - 20,
                isVisible: true,
                spawnTime: Date.now()
            };
            
            this.moles.push(mole);
            hole.hasMole = true;
            
            // Hide mole after random time
            setTimeout(() => {
                const index = this.moles.indexOf(mole);
                if (index > -1) {
                    this.moles.splice(index, 1);
                    hole.hasMole = false;
                }
            }, 1000 + Math.random() * 2000);
        }
    }

    update(deltaTime) {
        if (this.gameOver) return;

        const currentTime = Date.now();
        
        // Spawn moles
        if (currentTime - this.lastMoleSpawn > this.spawnRate) {
            this.spawnMole();
            this.lastMoleSpawn = currentTime;
            
            // Increase difficulty
            this.spawnRate = Math.max(300, this.spawnRate - 50);
        }
        
        // Update time
        this.timeLeft -= deltaTime / 1000;
        if (this.timeLeft <= 0) {
            this.gameOver = true;
            this.handleGameOver();
        }
        
        // Update level based on score
        this.level = Math.floor(this.score / 100) + 1;
    }

    render() {
        this.clearCanvas();
        
        this.drawBackground();
        this.drawHoles();
        this.drawMoles();
        this.drawHammer();
        this.drawUI();
        
        if (this.gameOver) {
            this.drawGameOver();
        }
    }

    drawBackground() {
        this.ctx.fillStyle = '#8BC34A';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawHoles() {
        this.holes.forEach(hole => {
            this.ctx.fillStyle = '#5D4037';
            this.ctx.fillRect(hole.x, hole.y, hole.width, hole.height);
            
            this.ctx.strokeStyle = '#3E2723';
            this.ctx.lineWidth = 3;
            this.ctx.strokeRect(hole.x, hole.y, hole.width, hole.height);
        });
    }

    drawMoles() {
        this.moles.forEach(mole => {
            // Mole body
            this.ctx.fillStyle = '#8D6E63';
            this.ctx.fillRect(mole.x, mole.y, mole.width, mole.height);
            
            // Mole face
            this.ctx.fillStyle = '#5D4037';
            this.ctx.fillRect(mole.x + 10, mole.y + 10, 20, 20);
            this.ctx.fillRect(mole.x + mole.width - 30, mole.y + 10, 20, 20);
            this.ctx.fillRect(mole.x + mole.width/2 - 10, mole.y + mole.height - 30, 20, 20);
        });
    }

    drawHammer() {
        if (this.hammer.isVisible) {
            this.ctx.fillStyle = '#795548';
            this.ctx.fillRect(this.hammer.x - 5, this.hammer.y - 20, 10, 20);
            this.ctx.fillRect(this.hammer.x - 15, this.hammer.y - 25, 30, 10);
        }
    }

    drawUI() {
        this.drawText(`Time: ${Math.ceil(this.timeLeft)}s`, 10, 30, 20, '#fff');
        this.drawText(`Score: ${this.score}`, 10, 55, 20, '#fff');
        this.drawText(`Level: ${this.level}`, 10, 80, 20, '#fff');
    }

    drawGameOver() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 40, 48, '#ff6b6b', 'center');
        this.drawText(`Final Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2, 24, '#fff', 'center');
        this.drawText(`Level Reached: ${this.level}`, this.canvas.width / 2, this.canvas.height / 2 + 30, 20, '#fff', 'center');
        this.drawText('Click anywhere to restart', this.canvas.width / 2, this.canvas.height / 2 + 70, 18, '#fff', 'center');
    }

    handleGameOver() {
        if (window.app) {
            window.app.saveScore('whackamole', this.score);
            window.app.incrementGamesPlayed('whackamole');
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
        this.canvas.removeEventListener('mousemove', this.boundMouseMoveHandler);
        this.canvas.removeEventListener('click', this.boundClickHandler);
    }
}
