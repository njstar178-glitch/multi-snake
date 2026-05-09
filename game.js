class Game {
    constructor(canvas, gridWidth, gridHeight, cellSize) {
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
        this.cellSize = cellSize;
        this.renderer = new Renderer(canvas, cellSize);

        this.snakes = [];
        this.bots = [];
        this.foods = [];
        this.foodCount = 5;

        this.audioContext = null;
        this.initAudio();

        this.initSnakes();
        this.spawnFood();
    }

    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.log('Web Audio API not supported');
        }
    }

    playPopSound(foodType) {
        if (!this.audioContext) return;

        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();

            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);

            if (foodType === 'silver') {
                oscillator.frequency.value = 800;
                oscillator.type = 'sine';
            } else if (foodType === 'golden') {
                oscillator.frequency.value = 1200;
                oscillator.type = 'triangle';
            } else if (foodType === 'bronze') {
                oscillator.frequency.value = 500;
                oscillator.type = 'square';
            } else {
                oscillator.frequency.value = 400;
                oscillator.type = 'sine';
            }

            gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.2);

            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.2);
        } catch (e) {
            console.log('Audio playback error');
        }
    }

    initSnakes() {
        const snakeConfigs = [
            { x: 5, y: 5, color: '#00ff88', name: 'Player', isBot: false },
            { x: 25, y: 5, color: '#ff4444', name: 'Bot 1', isBot: true },
            { x: 5, y: 25, color: '#4488ff', name: 'Bot 2', isBot: true },
            { x: 25, y: 25, color: '#ffcc00', name: 'Bot 3', isBot: true }
        ];

        for (const config of snakeConfigs) {
            const snake = new Snake(config.x, config.y, config.color, config.name, config.isBot);
            this.snakes.push(snake);

            if (config.isBot) {
                const bot = new Bot(snake, this.gridWidth, this.gridHeight);
                this.bots.push(bot);
            }
        }
    }

    spawnFood() {
        while (this.foods.length < this.foodCount) {
            const x = Math.floor(Math.random() * this.gridWidth);
            const y = Math.floor(Math.random() * this.gridHeight);

            let occupied = false;
            for (const snake of this.snakes) {
                if (snake.x === x && snake.y === y) {
                    occupied = true;
                    break;
                }
                for (const segment of snake.getBody()) {
                    if (segment.x === x && segment.y === y) {
                        occupied = true;
                        break;
                    }
                }
                if (occupied) break;
            }

            for (const food of this.foods) {
                if (food.x === x && food.y === y) {
                    occupied = true;
                    break;
                }
            }

            if (!occupied) {
                const rand = Math.random() * 100;
                let foodType = 'regular';
                if (rand < 5) {
                    foodType = 'silver';
                } else if (rand < 6) {
                    foodType = 'golden';
                } else if (rand < 11) {
                    foodType = 'bronze';
                }
                this.foods.push({ x, y, type: foodType });
                if (foodType !== 'regular') {
                    this.playPopSound(foodType);
                }
            }
        }
    }

    update() {
        for (const bot of this.bots) {
            const nearestFood = this.findNearestFood(bot.snake);
            if (nearestFood) {
                bot.decideDirection(nearestFood, this.snakes);
            }
        }

        for (const snake of this.snakes) {
            snake.updateTimers();
            snake.move(this.gridWidth, this.gridHeight);
        }

        this.checkCollisions();
        this.checkFoodCollision();
        this.spawnFood();
    }

    findNearestFood(snake) {
        const head = snake.getHead();
        let nearest = null;
        let minDist = Infinity;

        for (const food of this.foods) {
            const dist = Math.abs(food.x - head.x) + Math.abs(food.y - head.y);
            if (dist < minDist) {
                minDist = dist;
                nearest = food;
            }
        }

        return nearest;
    }

    checkCollisions() {
        for (const snake of this.snakes) {
            if (snake.isInvincible) continue;

            let died = false;

            if (snake.checkSelfCollision()) {
                died = true;
            }

            if (!died) {
                for (const other of this.snakes) {
                    if (snake === other) continue;

                    if (other.isInvincible) {
                        if (snake.x === other.x && snake.y === other.y) {
                            died = true;
                            break;
                        }
                        for (const segment of other.getBody()) {
                            if (segment.x === snake.x && segment.y === snake.y) {
                                died = true;
                                break;
                            }
                        }
                        if (died) break;
                        continue;
                    }

                    for (const segment of other.getBody()) {
                        if (segment.x === snake.x && segment.y === snake.y) {
                            died = true;
                            break;
                        }
                    }
                    if (died) break;
                }
            }

            if (died) {
                this.turnBodyToFood(snake);
                snake.respawn();
            }
        }

        for (const snake of this.snakes) {
            if (snake.isInvincible) {
                for (const other of this.snakes) {
                    if (other === snake || other.isInvincible) continue;

                    if (snake.x === other.x && snake.y === other.y) {
                        this.turnBodyToFood(other);
                        other.respawn();
                    }

                    const head = snake.getHead();
                    for (let i = 0; i < other.getBody().length; i++) {
                        const segment = other.getBody()[i];
                        if (segment.x === head.x && segment.y === head.y) {
                            const bodyCopy = [...other.getBody()];
                            other.respawn();
                            for (const seg of bodyCopy) {
                                const exists = this.foods.some(f => f.x === seg.x && f.y === seg.y);
                                if (!exists) {
                                    this.foods.push({ x: seg.x, y: seg.y, type: 'regular' });
                                }
                            }
                        }
                    }
                }
            }
        }
    }

    turnBodyToFood(snake) {
        const body = snake.getBody();
        for (const segment of body) {
            const exists = this.foods.some(f => f.x === segment.x && f.y === segment.y);
            if (!exists) {
                this.foods.push({ x: segment.x, y: segment.y });
            }
        }
    }

    checkFoodCollision() {
        for (const snake of this.snakes) {
            for (let i = 0; i < this.foods.length; i++) {
                if (this.foods[i].x === snake.x && this.foods[i].y === snake.y) {
                    const food = this.foods[i];

                    if (food.type === 'silver') {
                        snake.grow(5);
                    } else if (food.type === 'bronze') {
                        snake.grow(2);
                        snake.activateSpeedBoost(60);
                    } else if (food.type === 'golden') {
                        snake.activateInvincible(30);
                    } else {
                        snake.grow();
                    }

                    this.foods.splice(i, 1);
                    break;
                }
            }
        }
    }

    render() {
        this.renderer.clear();
        this.renderer.drawGrid();

        for (const food of this.foods) {
            this.renderer.drawFood(food);
        }

        for (const snake of this.snakes) {
            this.renderer.drawSnake(snake);
        }
    }

    getSnakes() {
        return this.snakes;
    }

    setPlayerDirection(dx, dy) {
        if (this.snakes.length > 0) {
            this.snakes[0].setDirection(dx, dy);
        }
    }

    addBot() {
        const pos = this.findEmptyPosition();
        if (!pos) return null;

        const botNumber = this.snakes.filter(s => s.isBot).length + 1;
        const hue = Math.floor(Math.random() * 360);
        const color = `hsl(${hue}, 80%, 60%)`;
        const name = `Bot ${botNumber}`;

        const snake = new Snake(pos.x, pos.y, color, name, true);
        this.snakes.push(snake);

        const bot = new Bot(snake, this.gridWidth, this.gridHeight);
        this.bots.push(bot);

        return snake;
    }

    findEmptyPosition() {
        const attempts = 100;
        for (let i = 0; i < attempts; i++) {
            const x = Math.floor(Math.random() * this.gridWidth);
            const y = Math.floor(Math.random() * this.gridHeight);

            let occupied = false;
            for (const snake of this.snakes) {
                if (snake.x === x && snake.y === y) {
                    occupied = true;
                    break;
                }
            }

            if (!occupied) {
                return { x, y };
            }
        }
        return null;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Game;
}
