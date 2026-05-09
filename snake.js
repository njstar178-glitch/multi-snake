class Snake {
    constructor(x, y, color, name, isBot = false) {
        this.initialX = x;
        this.initialY = y;
        this.x = x;
        this.y = y;
        this.body = [];
        this.color = color;
        this.name = name;
        this.score = 0;
        this.highScore = 0;
        this.isNewHighScore = false;
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.isBot = isBot;
        this.growPending = 0;
        this.isInvincible = false;
        this.speedBoost = false;
        this.invincibleTimer = 0;
        this.speedBoostTimer = 0;
    }

    setDirection(dx, dy) {
        if (this.direction.x + dx !== 0 || this.direction.y + dy !== 0) {
            this.nextDirection = { x: dx, y: dy };
        }
    }

    move(gridWidth, gridHeight, moveAgain = false) {
        if (moveAgain) {
            this.x += this.direction.x;
            this.y += this.direction.y;

            if (this.x < 0) this.x = gridWidth - 1;
            if (this.x >= gridWidth) this.x = 0;
            if (this.y < 0) this.y = gridHeight - 1;
            if (this.y >= gridHeight) this.y = 0;

            this.body.unshift({ x: this.x, y: this.y });

            if (this.growPending > 0) {
                this.growPending--;
            } else {
                this.body.pop();
            }
            return;
        }

        this.direction = { ...this.nextDirection };
        this.x += this.direction.x;
        this.y += this.direction.y;

        if (this.x < 0) this.x = gridWidth - 1;
        if (this.x >= gridWidth) this.x = 0;
        if (this.y < 0) this.y = gridHeight - 1;
        if (this.y >= gridHeight) this.y = 0;

        this.body.unshift({ x: this.x, y: this.y });

        if (this.growPending > 0) {
            this.growPending--;
        } else {
            this.body.pop();
        }

        if (this.speedBoost) {
            this.move(gridWidth, gridHeight, true);
        }
    }

    grow(amount = 1) {
        this.growPending += amount;
        this.score += amount;
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.isNewHighScore = true;
        }
    }

    checkSelfCollision() {
        for (let i = 1; i < this.body.length; i++) {
            if (this.body[i].x === this.x && this.body[i].y === this.y) {
                return true;
            }
        }
        return false;
    }

    respawn() {
        this.x = this.initialX;
        this.y = this.initialY;
        this.body = [];
        this.score = 0;
        this.direction = { x: 1, y: 0 };
        this.nextDirection = { x: 1, y: 0 };
        this.growPending = 0;
        this.isInvincible = false;
        this.speedBoost = false;
        this.invincibleTimer = 0;
        this.speedBoostTimer = 0;
    }

    activateInvincible(duration = 180) {
        this.isInvincible = true;
        this.invincibleTimer = duration;
    }

    activateSpeedBoost(duration = 180) {
        this.speedBoost = true;
        this.speedBoostTimer = duration;
    }

    updateTimers() {
        if (this.invincibleTimer > 0) {
            this.invincibleTimer--;
            if (this.invincibleTimer <= 0) {
                this.isInvincible = false;
            }
        }
        if (this.speedBoostTimer > 0) {
            this.speedBoostTimer--;
            if (this.speedBoostTimer <= 0) {
                this.speedBoost = false;
            }
        }
    }

    getHead() {
        return { x: this.x, y: this.y };
    }

    getBody() {
        return this.body;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Snake;
}
