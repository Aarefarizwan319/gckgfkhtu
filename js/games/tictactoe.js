// Tic-Tac-Toe Game Implementation
class TicTacToeGame extends BaseGame {
    constructor() {
        super();
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameWon = false;
        this.gameDraw = false;
        this.winningLine = [];
        
        this.init();
    }

    init() {
        this.board = Array(9).fill('');
        this.currentPlayer = 'X';
        this.gameWon = false;
        this.gameDraw = false;
        this.winningLine = [];
        this.score = 0;
        this.level = 1;
        
        this.setupInputHandlers();
    }

    setupInputHandlers() {
        this.canvas.removeEventListener('click', this.boundClickHandler);
        this.boundClickHandler = this.handleClick.bind(this);
        this.canvas.addEventListener('click', this.boundClickHandler);
    }

    handleClick(event) {
        if (this.gameWon || this.gameDraw) {
            this.reset();
            return;
        }

        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        const cellIndex = this.getCellAtPosition(x, y);
        if (cellIndex !== -1 && this.board[cellIndex] === '') {
            this.makeMove(cellIndex);
        }
    }

    getCellAtPosition(x, y) {
        const cellSize = 120;
        const startX = (this.canvas.width - 3 * cellSize) / 2;
        const startY = (this.canvas.height - 3 * cellSize) / 2;
        
        const col = Math.floor((x - startX) / cellSize);
        const row = Math.floor((y - startY) / cellSize);
        
        if (col >= 0 && col < 3 && row >= 0 && row < 3) {
            return row * 3 + col;
        }
        
        return -1;
    }

    makeMove(index) {
        this.board[index] = this.currentPlayer;
        
        if (this.checkWin()) {
            this.gameWon = true;
            this.score += 10;
            if (window.app) {
                window.app.updateGameStats();
            }
        } else if (this.checkDraw()) {
            this.gameDraw = true;
        } else {
            this.currentPlayer = this.currentPlayer === 'X' ? 'O' : 'X';
            
            // Simple AI move
            if (this.currentPlayer === 'O') {
                setTimeout(() => this.makeAIMove(), 500);
            }
        }
    }

    makeAIMove() {
        if (this.gameWon || this.gameDraw) return;
        
        // Find empty cells
        const emptyCells = this.board.map((cell, index) => cell === '' ? index : -1).filter(index => index !== -1);
        
        if (emptyCells.length > 0) {
            // Simple random AI
            const randomIndex = emptyCells[Math.floor(Math.random() * emptyCells.length)];
            this.makeMove(randomIndex);
        }
    }

    checkWin() {
        const winPatterns = [
            [0, 1, 2], [3, 4, 5], [6, 7, 8], // Rows
            [0, 3, 6], [1, 4, 7], [2, 5, 8], // Columns
            [0, 4, 8], [2, 4, 6] // Diagonals
        ];
        
        for (const pattern of winPatterns) {
            const [a, b, c] = pattern;
            if (this.board[a] && this.board[a] === this.board[b] && this.board[a] === this.board[c]) {
                this.winningLine = pattern;
                return true;
            }
        }
        
        return false;
    }

    checkDraw() {
        return this.board.every(cell => cell !== '');
    }

    update(deltaTime) {
        // Tic-tac-toe is turn-based, no continuous updates needed
    }

    render() {
        this.clearCanvas();
        
        this.drawBackground();
        this.drawBoard();
        this.drawUI();
        
        if (this.gameWon) {
            this.drawGameWon();
        } else if (this.gameDraw) {
            this.drawGameDraw();
        }
    }

    drawBackground() {
        this.ctx.fillStyle = '#f0f0f0';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawBoard() {
        const cellSize = 120;
        const startX = (this.canvas.width - 3 * cellSize) / 2;
        const startY = (this.canvas.height - 3 * cellSize) / 2;
        
        // Draw grid lines
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 3;
        
        // Vertical lines
        for (let i = 1; i < 3; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(startX + i * cellSize, startY);
            this.ctx.lineTo(startX + i * cellSize, startY + 3 * cellSize);
            this.ctx.stroke();
        }
        
        // Horizontal lines
        for (let i = 1; i < 3; i++) {
            this.ctx.beginPath();
            this.ctx.moveTo(startX, startY + i * cellSize);
            this.ctx.lineTo(startX + 3 * cellSize, startY + i * cellSize);
            this.ctx.stroke();
        }
        
        // Draw cells
        this.board.forEach((cell, index) => {
            const row = Math.floor(index / 3);
            const col = index % 3;
            const x = startX + col * cellSize;
            const y = startY + row * cellSize;
            
            if (cell === 'X') {
                this.drawX(x, y, cellSize);
            } else if (cell === 'O') {
                this.drawO(x, y, cellSize);
            }
        });
        
        // Draw winning line
        if (this.winningLine.length > 0) {
            this.drawWinningLine(startX, startY, cellSize);
        }
    }

    drawX(x, y, size) {
        this.ctx.strokeStyle = '#f44336';
        this.ctx.lineWidth = 5;
        
        this.ctx.beginPath();
        this.ctx.moveTo(x + 20, y + 20);
        this.ctx.lineTo(x + size - 20, y + size - 20);
        this.ctx.stroke();
        
        this.ctx.beginPath();
        this.ctx.moveTo(x + size - 20, y + 20);
        this.ctx.lineTo(x + 20, y + size - 20);
        this.ctx.stroke();
    }

    drawO(x, y, size) {
        this.ctx.strokeStyle = '#2196F3';
        this.ctx.lineWidth = 5;
        
        this.ctx.beginPath();
        this.ctx.arc(x + size/2, y + size/2, size/2 - 20, 0, Math.PI * 2);
        this.ctx.stroke();
    }

    drawWinningLine(startX, startY, cellSize) {
        this.ctx.strokeStyle = '#4CAF50';
        this.ctx.lineWidth = 8;
        
        const [a, b, c] = this.winningLine;
        const rowA = Math.floor(a / 3);
        const colA = a % 3;
        const rowC = Math.floor(c / 3);
        const colC = c % 3;
        
        const x1 = startX + colA * cellSize + cellSize/2;
        const y1 = startY + rowA * cellSize + cellSize/2;
        const x2 = startX + colC * cellSize + cellSize/2;
        const y2 = startY + rowC * cellSize + cellSize/2;
        
        this.ctx.beginPath();
        this.ctx.moveTo(x1, y1);
        this.ctx.lineTo(x2, y2);
        this.ctx.stroke();
    }

    drawUI() {
        this.drawText(`Current Player: ${this.currentPlayer}`, 10, 30, 20, '#333');
        this.drawText(`Score: ${this.score}`, 10, 55, 20, '#333');
    }

    drawGameWon() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        const winner = this.currentPlayer === 'X' ? 'O' : 'X';
        this.drawText(`${winner} WINS!`, this.canvas.width / 2, this.canvas.height / 2 - 40, 48, '#4CAF50', 'center');
        this.drawText(`Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2, 24, '#fff', 'center');
        this.drawText('Click anywhere to play again', this.canvas.width / 2, this.canvas.height / 2 + 40, 18, '#fff', 'center');
    }

    drawGameDraw() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawText('DRAW!', this.canvas.width / 2, this.canvas.height / 2 - 40, 48, '#FF9800', 'center');
        this.drawText('Click anywhere to play again', this.canvas.width / 2, this.canvas.height / 2, 18, '#fff', 'center');
    }

    reset() {
        super.reset();
        this.init();
    }

    teardown() {
        super.teardown();
        this.canvas.removeEventListener('click', this.boundClickHandler);
    }
}
