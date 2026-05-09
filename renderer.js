class Renderer {
    constructor(canvas, cellSize) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.cellSize = cellSize;
    }

    clear() {
        this.ctx.fillStyle = '#1a1a2e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawGrid() {
        this.ctx.strokeStyle = '#2a2a4e';
        this.ctx.lineWidth = 0.5;

        for (let x = 0; x <= this.canvas.width; x += this.cellSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvas.height);
            this.ctx.stroke();
        }

        for (let y = 0; y <= this.canvas.height; y += this.cellSize) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvas.width, y);
            this.ctx.stroke();
        }
    }

    drawSnake(snake) {
        const body = snake.getBody();
        const head = snake.getHead();

        let snakeColor = snake.color;
        let glowColor = snake.color;
        let glowIntensity = 10;

        if (snake.isInvincible) {
            glowColor = '#ffd700';
            glowIntensity = 25;
        } else if (snake.speedBoost) {
            glowColor = '#00bfff';
            glowIntensity = 20;
        }

        this.ctx.fillStyle = snakeColor;
        this.ctx.shadowBlur = glowIntensity;
        this.ctx.shadowColor = glowColor;

        for (const segment of body) {
            this.ctx.fillRect(
                segment.x * this.cellSize + 1,
                segment.y * this.cellSize + 1,
                this.cellSize - 2,
                this.cellSize - 2
            );
        }

        this.ctx.shadowBlur = glowIntensity + 5;
        this.ctx.fillRect(
            head.x * this.cellSize + 1,
            head.y * this.cellSize + 1,
            this.cellSize - 2,
            this.cellSize - 2
        );

        if (snake.isInvincible) {
            this.ctx.strokeStyle = '#ffd700';
            this.ctx.lineWidth = 2;
            this.ctx.shadowBlur = 15;
            this.ctx.strokeRect(
                head.x * this.cellSize,
                head.y * this.cellSize,
                this.cellSize,
                this.cellSize
            );
        }

        this.ctx.shadowBlur = 0;

        this.ctx.fillStyle = '#fff';
        const eyeSize = 3;
        const eyeOffset = 5;

        if (snake.direction.x === 1) {
            this.ctx.fillRect(head.x * this.cellSize + eyeOffset + 2, head.y * this.cellSize + 4, eyeSize, eyeSize);
            this.ctx.fillRect(head.x * this.cellSize + eyeOffset + 2, head.y * this.cellSize + 10, eyeSize, eyeSize);
        } else if (snake.direction.x === -1) {
            this.ctx.fillRect(head.x * this.cellSize + eyeOffset, head.y * this.cellSize + 4, eyeSize, eyeSize);
            this.ctx.fillRect(head.x * this.cellSize + eyeOffset, head.y * this.cellSize + 10, eyeSize, eyeSize);
        } else if (snake.direction.y === 1) {
            this.ctx.fillRect(head.x * this.cellSize + 4, head.y * this.cellSize + eyeOffset + 2, eyeSize, eyeSize);
            this.ctx.fillRect(head.x * this.cellSize + 10, head.y * this.cellSize + eyeOffset + 2, eyeSize, eyeSize);
        } else if (snake.direction.y === -1) {
            this.ctx.fillRect(head.x * this.cellSize + 4, head.y * this.cellSize + eyeOffset, eyeSize, eyeSize);
            this.ctx.fillRect(head.x * this.cellSize + 10, head.y * this.cellSize + eyeOffset, eyeSize, eyeSize);
        }
    }

    drawFood(food) {
        const centerX = food.x * this.cellSize + this.cellSize / 2;
        const centerY = food.y * this.cellSize + this.cellSize / 2;
        const radius = this.cellSize / 2 - 3;

        if (food.type === 'silver') {
            this.ctx.fillStyle = '#c0c0c0';
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = '#c0c0c0';
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = '#fff';
            this.ctx.beginPath();
            this.ctx.arc(centerX - 2, centerY - 2, 2, 0, Math.PI * 2);
            this.ctx.fill();
        } else if (food.type === 'golden') {
            this.ctx.fillStyle = '#ffd700';
            this.ctx.shadowBlur = 20;
            this.ctx.shadowColor = '#ffd700';
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = '#fff';
            this.ctx.beginPath();
            this.ctx.arc(centerX - 2, centerY - 2, 2, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.strokeStyle = '#ffd700';
            this.ctx.lineWidth = 2;
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, radius + 2, 0, Math.PI * 2);
            this.ctx.stroke();
        } else if (food.type === 'bronze') {
            this.ctx.fillStyle = '#cd7f32';
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = '#cd7f32';
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = '#fff';
            this.ctx.beginPath();
            this.ctx.arc(centerX - 2, centerY - 2, 2, 0, Math.PI * 2);
            this.ctx.fill();
        } else {
            this.ctx.fillStyle = '#ff6b6b';
            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor = '#ff6b6b';
            this.ctx.beginPath();
            this.ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
            this.ctx.fillStyle = '#fff';
            this.ctx.beginPath();
            this.ctx.arc(centerX - 2, centerY - 2, 2, 0, Math.PI * 2);
            this.ctx.fill();
        }
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Renderer;
}
