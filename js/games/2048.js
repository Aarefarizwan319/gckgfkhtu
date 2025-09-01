// 2048 Game Implementation
class Game2048 extends BaseGame {
    constructor() {
        super();
        this.grid = [];
        this.gridSize = 4;
        this.tileSize = 0;
        this.tiles = [];
        this.score = 0;
        this.bestScore = 0;
        this.gameOver = false;
        this.gameWon = false;
        this.canMove = false;
        
        this.init();
    }

    init() {
        this.tileSize = Math.min(this.canvas.width, this.canvas.height) / (this.gridSize + 1);
        this.grid = Array(this.gridSize).fill().map(() => Array(this.gridSize).fill(0));
        this.tiles = [];
        this.score = 0;
        this.gameOver = false;
        this.gameWon = false;
        this.canMove = false;
        
        // Add initial tiles
        this.addRandomTile();
        this.addRandomTile();
        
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
        if (this.gameOver && event.key === 'r') {
            this.reset();
            return;
        }
        
        if (this.gameOver) return;
        
        let moved = false;
        
        switch (event.key) {
            case 'ArrowUp':
                moved = this.moveUp();
                break;
            case 'ArrowDown':
                moved = this.moveDown();
                break;
            case 'ArrowLeft':
                moved = this.moveLeft();
                break;
            case 'ArrowRight':
                moved = this.moveRight();
                break;
        }
        
        if (moved) {
            this.addRandomTile();
            this.checkGameState();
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
        if (this.gameOver) {
            this.reset();
            return;
        }
        
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        const deltaX = x - centerX;
        const deltaY = y - centerY;
        
        let moved = false;
        
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            // Horizontal swipe
            if (deltaX > 50) {
                moved = this.moveRight();
            } else if (deltaX < -50) {
                moved = this.moveLeft();
            }
        } else {
            // Vertical swipe
            if (deltaY > 50) {
                moved = this.moveDown();
            } else if (deltaY < -50) {
                moved = this.moveUp();
            }
        }
        
        if (moved) {
            this.addRandomTile();
            this.checkGameState();
        }
    }

    moveLeft() {
        return this.move('left');
    }

    moveRight() {
        return this.move('right');
    }

    moveUp() {
        return this.move('up');
    }

    moveDown() {
        return this.move('down');
    }

    move(direction) {
        let moved = false;
        
        if (direction === 'left' || direction === 'right') {
            for (let row = 0; row < this.gridSize; row++) {
                const line = this.grid[row].filter(tile => tile !== 0);
                
                if (direction === 'right') {
                    line.reverse();
                }
                
                // Merge tiles
                for (let i = 0; i < line.length - 1; i++) {
                    if (line[i] === line[i + 1]) {
                        line[i] *= 2;
                        this.score += line[i];
                        line.splice(i + 1, 1);
                        moved = true;
                    }
                }
                
                // Fill with zeros
                while (line.length < this.gridSize) {
                    if (direction === 'left') {
                        line.push(0);
                    } else {
                        line.unshift(0);
                    }
                }
                
                if (direction === 'right') {
                    line.reverse();
                }
                
                // Check if anything changed
                for (let col = 0; col < this.gridSize; col++) {
                    if (this.grid[row][col] !== line[col]) {
                        moved = true;
                    }
                    this.grid[row][col] = line[col];
                }
            }
        } else {
            for (let col = 0; col < this.gridSize; col++) {
                const line = [];
                for (let row = 0; row < this.gridSize; row++) {
                    if (this.grid[row][col] !== 0) {
                        line.push(this.grid[row][col]);
                    }
                }
                
                if (direction === 'down') {
                    line.reverse();
                }
                
                // Merge tiles
                for (let i = 0; i < line.length - 1; i++) {
                    if (line[i] === line[i + 1]) {
                        line[i] *= 2;
                        this.score += line[i];
                        line.splice(i + 1, 1);
                        moved = true;
                    }
                }
                
                // Fill with zeros
                while (line.length < this.gridSize) {
                    if (direction === 'up') {
                        line.push(0);
                    } else {
                        line.unshift(0);
                    }
                }
                
                if (direction === 'down') {
                    line.reverse();
                }
                
                // Check if anything changed
                for (let row = 0; row < this.gridSize; row++) {
                    if (this.grid[row][col] !== line[row]) {
                        moved = true;
                    }
                    this.grid[row][col] = line[row];
                }
            }
        }
        
        if (moved) {
            // Update app score
            if (window.app) {
                window.app.updateGameStats();
            }
        }
        
        return moved;
    }

    addRandomTile() {
        const emptyCells = [];
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col] === 0) {
                    emptyCells.push({ row, col });
                }
            }
        }
        
        if (emptyCells.length > 0) {
            const { row, col } = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.grid[row][col] = Math.random() < 0.9 ? 2 : 4;
        }
    }

    checkGameState() {
        // Check for win
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col] === 2048 && !this.gameWon) {
                    this.gameWon = true;
                }
            }
        }
        
        // Check for game over
        if (!this.canMove()) {
            this.gameOver = true;
        }
    }

    canMove() {
        // Check if there are empty cells
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                if (this.grid[row][col] === 0) {
                    return true;
                }
            }
        }
        
        // Check if any merges are possible
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const current = this.grid[row][col];
                
                // Check right
                if (col < this.gridSize - 1 && this.grid[row][col + 1] === current) {
                    return true;
                }
                
                // Check down
                if (row < this.gridSize - 1 && this.grid[row + 1][col] === current) {
                    return true;
                }
            }
        }
        
        return false;
    }

    update(deltaTime) {
        // 2048 is turn-based, no continuous updates needed
    }

    render() {
        this.clearCanvas();
        
        // Draw background
        this.drawBackground();
        
        // Draw grid
        this.drawGrid();
        
        // Draw tiles
        this.drawTiles();
        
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
        // Background
        this.ctx.fillStyle = '#faf8ef';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawGrid() {
        const startX = (this.canvas.width - this.gridSize * this.tileSize) / 2;
        const startY = (this.canvas.height - this.gridSize * this.tileSize) / 2;
        
        this.ctx.fillStyle = '#bbada0';
        this.ctx.fillRect(startX - 10, startY - 10, this.gridSize * this.tileSize + 20, this.gridSize * this.tileSize + 20);
        
        // Grid cells
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const x = startX + col * this.tileSize;
                const y = startY + row * this.tileSize;
                
                this.ctx.fillStyle = '#cdc1b4';
                this.ctx.fillRect(x, y, this.tileSize - 4, this.tileSize - 4);
            }
        }
    }

    drawTiles() {
        const startX = (this.canvas.width - this.gridSize * this.tileSize) / 2;
        const startY = (this.canvas.height - this.gridSize * this.tileSize) / 2;
        
        for (let row = 0; row < this.gridSize; row++) {
            for (let col = 0; col < this.gridSize; col++) {
                const value = this.grid[row][col];
                if (value !== 0) {
                    const x = startX + col * this.tileSize;
                    const y = startY + row * this.tileSize;
                    
                    this.drawTile(x, y, value);
                }
            }
        }
    }

    drawTile(x, y, value) {
        const colors = {
            2: '#eee4da',
            4: '#ede0c8',
            8: '#f2b179',
            16: '#f59563',
            32: '#f67c5f',
            64: '#f65e3b',
            128: '#edcf72',
            256: '#edcc61',
            512: '#edc850',
            1024: '#edc53f',
            2048: '#edc22e'
        };
        
        const color = colors[value] || '#edc22e';
        
        // Tile background
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
        
        // Tile text
        const fontSize = value >= 1000 ? 24 : value >= 100 ? 28 : 32;
        this.ctx.fillStyle = value <= 4 ? '#776e65' : '#f9f6f2';
        this.ctx.font = `bold ${fontSize}px Arial`;
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(value.toString(), x + this.tileSize / 2, y + this.tileSize / 2);
    }

    drawUI() {
        // Score
        this.drawText(`Score: ${this.score}`, 10, 30, 20, '#776e65');
        this.drawText(`Best: ${this.bestScore}`, 10, 55, 20, '#776e65');
        
        // Instructions
        if (!this.gameOver && !this.gameWon) {
            this.drawText('Use arrow keys or swipe to move tiles', this.canvas.width / 2, 30, 16, '#776e65', 'center');
            this.drawText('Merge tiles to reach 2048!', this.canvas.width / 2, 50, 16, '#776e65', 'center');
        }
    }

    drawGameOver() {
        // Semi-transparent overlay
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Game over text
        this.drawText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 40, 48, '#ff6b6b', 'center');
        this.drawText(`Final Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2, 24, '#fff', 'center');
        this.drawText('Press R to restart', this.canvas.width / 2, this.canvas.height / 2 + 40, 18, '#fff', 'center');
    }

    drawGameWon() {
        // Semi-transparent overlay
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Win text
        this.drawText('YOU WIN!', this.canvas.width / 2, this.canvas.height / 2 - 40, 48, '#4CAF50', 'center');
        this.drawText(`Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2, 24, '#fff', 'center');
        this.drawText('Keep playing to get higher scores!', this.canvas.width / 2, this.canvas.height / 2 + 30, 18, '#fff', 'center');
        this.drawText('Press R to restart', this.canvas.width / 2, this.canvas.height / 2 + 60, 18, '#fff', 'center');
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
