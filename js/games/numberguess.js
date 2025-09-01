// Number Guess Game Implementation
class NumberGuessGame extends BaseGame {
    constructor() {
        super();
        this.secretNumber = 0;
        this.guesses = [];
        this.gameWon = false;
        this.gameOver = false;
        this.maxGuesses = 10;
        this.currentGuess = '';
        this.feedback = '';
        
        this.init();
    }

    init() {
        this.secretNumber = Math.floor(Math.random() * 100) + 1;
        this.guesses = [];
        this.gameWon = false;
        this.gameOver = false;
        this.currentGuess = '';
        this.feedback = 'Guess a number between 1 and 100!';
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
        
        if (this.gameWon) {
            this.reset();
            return;
        }
        
        if (event.key >= '0' && event.key <= '9') {
            this.currentGuess += event.key;
        } else if (event.key === 'Backspace') {
            this.currentGuess = this.currentGuess.slice(0, -1);
        } else if (event.key === 'Enter') {
            this.makeGuess();
        }
    }

    makeGuess() {
        const guess = parseInt(this.currentGuess);
        
        if (isNaN(guess) || guess < 1 || guess > 100) {
            this.feedback = 'Please enter a valid number between 1 and 100!';
            this.currentGuess = '';
            return;
        }
        
        if (this.guesses.includes(guess)) {
            this.feedback = 'You already guessed that number!';
            this.currentGuess = '';
            return;
        }
        
        this.guesses.push(guess);
        
        if (guess === this.secretNumber) {
            this.gameWon = true;
            this.score = Math.max(100 - this.guesses.length * 10, 10);
            this.feedback = `Congratulations! You found the number in ${this.guesses.length} guesses!`;
            
            if (window.app) {
                window.app.updateGameStats();
            }
        } else {
            if (guess < this.secretNumber) {
                this.feedback = 'Too low! Try a higher number.';
            } else {
                this.feedback = 'Too high! Try a lower number.';
            }
            
            if (this.guesses.length >= this.maxGuesses) {
                this.gameOver = true;
                this.feedback = `Game Over! The number was ${this.secretNumber}.`;
            }
        }
        
        this.currentGuess = '';
    }

    update(deltaTime) {
        // Number Guess is turn-based, no continuous updates needed
    }

    render() {
        this.clearCanvas();
        
        this.drawBackground();
        this.drawGameArea();
        this.drawUI();
        
        if (this.gameWon) {
            this.drawGameWon();
        } else if (this.gameOver) {
            this.drawGameOver();
        }
    }

    drawBackground() {
        this.ctx.fillStyle = '#f0f0f0';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawGameArea() {
        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        
        // Draw input area
        this.ctx.fillStyle = '#fff';
        this.ctx.fillRect(centerX - 150, centerY - 50, 300, 100);
        this.ctx.strokeStyle = '#333';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(centerX - 150, centerY - 50, 300, 100);
        
        // Draw current guess
        this.ctx.fillStyle = '#333';
        this.ctx.font = '32px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText(this.currentGuess || '?', centerX, centerY);
        
        // Draw feedback
        this.ctx.font = '18px Arial';
        this.ctx.fillStyle = '#666';
        this.ctx.fillText(this.feedback, centerX, centerY + 80);
        
        // Draw instructions
        this.ctx.font = '16px Arial';
        this.ctx.fillStyle = '#999';
        this.ctx.fillText('Type a number and press Enter', centerX, centerY - 80);
        this.ctx.fillText(`Guesses remaining: ${this.maxGuesses - this.guesses.length}`, centerX, centerY - 60);
    }

    drawUI() {
        this.drawText(`Score: ${this.score}`, 10, 30, 20, '#333');
        this.drawText(`Guesses: ${this.guesses.length}/${this.maxGuesses}`, 10, 55, 20, '#333');
        this.drawText(`Level: ${this.level}`, 10, 80, 20, '#333');
        
        // Draw guess history
        if (this.guesses.length > 0) {
            this.drawText('Previous guesses:', 10, 120, 16, '#666');
            this.guesses.slice(-5).forEach((guess, index) => {
                const y = 140 + index * 20;
                const color = guess < this.secretNumber ? '#2196F3' : '#F44336';
                this.drawText(guess.toString(), 10, y, 14, color);
            });
        }
    }

    drawGameWon() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawText('YOU WIN!', this.canvas.width / 2, this.canvas.height / 2 - 40, 48, '#4CAF50', 'center');
        this.drawText(`Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2, 24, '#fff', 'center');
        this.drawText(`Guesses used: ${this.guesses.length}`, this.canvas.width / 2, this.canvas.height / 2 + 30, 20, '#fff', 'center');
        this.drawText('Press any key to play again', this.canvas.width / 2, this.canvas.height / 2 + 70, 18, '#fff', 'center');
    }

    drawGameOver() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 40, 48, '#ff6b6b', 'center');
        this.drawText(`The number was: ${this.secretNumber}`, this.canvas.width / 2, this.canvas.height / 2, 24, '#fff', 'center');
        this.drawText(`Guesses made: ${this.guesses.length}`, this.canvas.width / 2, this.canvas.height / 2 + 30, 20, '#fff', 'center');
        this.drawText('Press R to restart', this.canvas.width / 2, this.canvas.height / 2 + 70, 18, '#fff', 'center');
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
