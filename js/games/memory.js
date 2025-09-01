// Memory Game Implementation
class MemoryGame extends BaseGame {
    constructor() {
        super();
        this.cards = [];
        this.flippedCards = [];
        this.matchedPairs = [];
        this.gameWon = false;
        this.moves = 0;
        
        this.init();
    }

    init() {
        this.createCards();
        this.shuffleCards();
        this.flippedCards = [];
        this.matchedPairs = [];
        this.gameWon = false;
        this.moves = 0;
        this.score = 0;
        this.level = 1;
        
        this.setupInputHandlers();
    }

    createCards() {
        const symbols = ['🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼'];
        this.cards = [];
        
        symbols.forEach(symbol => {
            this.cards.push({ symbol, isFlipped: false, isMatched: false, id: Math.random() });
            this.cards.push({ symbol, isFlipped: false, isMatched: false, id: Math.random() });
        });
    }

    shuffleCards() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    setupInputHandlers() {
        this.canvas.removeEventListener('click', this.boundClickHandler);
        this.boundClickHandler = this.handleClick.bind(this);
        this.canvas.addEventListener('click', this.boundClickHandler);
    }

    handleClick(event) {
        if (this.gameWon) {
            this.reset();
            return;
        }

        const rect = this.canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        
        const cardIndex = this.getCardAtPosition(x, y);
        if (cardIndex !== -1 && !this.cards[cardIndex].isFlipped && !this.cards[cardIndex].isMatched) {
            this.flipCard(cardIndex);
        }
    }

    getCardAtPosition(x, y) {
        const cardWidth = 80;
        const cardHeight = 100;
        const cardsPerRow = 4;
        const startX = (this.canvas.width - cardsPerRow * cardWidth) / 2;
        const startY = (this.canvas.height - 4 * cardHeight) / 2;
        
        const col = Math.floor((x - startX) / cardWidth);
        const row = Math.floor((y - startY) / cardHeight);
        
        if (col >= 0 && col < cardsPerRow && row >= 0 && row < 4) {
            return row * cardsPerRow + col;
        }
        
        return -1;
    }

    flipCard(index) {
        this.cards[index].isFlipped = true;
        this.flippedCards.push(index);
        
        if (this.flippedCards.length === 2) {
            this.moves++;
            this.checkMatch();
        }
    }

    checkMatch() {
        const [index1, index2] = this.flippedCards;
        const card1 = this.cards[index1];
        const card2 = this.cards[index2];
        
        if (card1.symbol === card2.symbol) {
            // Match found
            card1.isMatched = true;
            card2.isMatched = true;
            this.matchedPairs.push([index1, index2]);
            this.score += 10;
            
            if (this.matchedPairs.length === this.cards.length / 2) {
                this.gameWon = true;
                this.handleGameWon();
            }
        } else {
            // No match, flip back after delay
            setTimeout(() => {
                card1.isFlipped = false;
                card2.isFlipped = false;
            }, 1000);
        }
        
        this.flippedCards = [];
        
        if (window.app) {
            window.app.updateGameStats();
        }
    }

    update(deltaTime) {
        // Memory is turn-based, no continuous updates needed
    }

    render() {
        this.clearCanvas();
        
        this.drawBackground();
        this.drawCards();
        this.drawUI();
        
        if (this.gameWon) {
            this.drawGameWon();
        }
    }

    drawBackground() {
        this.ctx.fillStyle = '#f0f0f0';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawCards() {
        const cardWidth = 80;
        const cardHeight = 100;
        const cardsPerRow = 4;
        const startX = (this.canvas.width - cardsPerRow * cardWidth) / 2;
        const startY = (this.canvas.height - 4 * cardHeight) / 2;
        
        this.cards.forEach((card, index) => {
            const row = Math.floor(index / cardsPerRow);
            const col = index % cardsPerRow;
            const x = startX + col * cardWidth;
            const y = startY + row * cardHeight;
            
            if (card.isMatched) {
                this.ctx.fillStyle = '#4CAF50';
            } else if (card.isFlipped) {
                this.ctx.fillStyle = '#fff';
            } else {
                this.ctx.fillStyle = '#2196F3';
            }
            
            this.ctx.fillRect(x, y, cardWidth - 4, cardHeight - 4);
            this.ctx.strokeStyle = '#333';
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(x, y, cardWidth - 4, cardHeight - 4);
            
            if (card.isFlipped || card.isMatched) {
                this.ctx.fillStyle = '#333';
                this.ctx.font = '32px Arial';
                this.ctx.textAlign = 'center';
                this.ctx.textBaseline = 'middle';
                this.ctx.fillText(card.symbol, x + cardWidth/2 - 2, y + cardHeight/2 - 2);
            }
        });
    }

    drawUI() {
        this.drawText(`Moves: ${this.moves}`, 10, 30, 20, '#333');
        this.drawText(`Score: ${this.score}`, 10, 55, 20, '#333');
        this.drawText(`Pairs: ${this.matchedPairs.length}/${this.cards.length/2}`, 10, 80, 20, '#333');
    }

    drawGameWon() {
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.drawText('YOU WIN!', this.canvas.width / 2, this.canvas.height / 2 - 40, 48, '#4CAF50', 'center');
        this.drawText(`Moves: ${this.moves}`, this.canvas.width / 2, this.canvas.height / 2, 24, '#fff', 'center');
        this.drawText(`Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 + 30, 24, '#fff', 'center');
        this.drawText('Click anywhere to play again', this.canvas.width / 2, this.canvas.height / 2 + 70, 18, '#fff', 'center');
    }

    handleGameWon() {
        if (window.app) {
            window.app.saveScore('memory', this.score);
            window.app.incrementGamesPlayed('memory');
        }
        
        this.isRunning = false;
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
