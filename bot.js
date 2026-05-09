class Bot {
    constructor(snake, gridWidth, gridHeight) {
        this.snake = snake;
        this.gridWidth = gridWidth;
        this.gridHeight = gridHeight;
    }

    decideDirection(food, allSnakes) {
        const head = this.snake.getHead();
        const dx = food.x - head.x;
        const dy = food.y - head.y;

        let preferredDirections = [];

        if (dx > 0) preferredDirections.push({ x: 1, y: 0 });
        else if (dx < 0) preferredDirections.push({ x: -1, y: 0 });

        if (dy > 0) preferredDirections.push({ x: 0, y: 1 });
        else if (dy < 0) preferredDirections.push({ x: 0, y: -1 });

        if (Math.abs(dx) >= Math.abs(dy)) {
            if (preferredDirections.length > 1) {
                preferredDirections = [preferredDirections[0], preferredDirections[1]];
            }
        } else {
            if (preferredDirections.length > 1) {
                preferredDirections = [preferredDirections[1], preferredDirections[0]];
            }
        }

        for (const dir of preferredDirections) {
            if (this.isDirectionSafe(dir, allSnakes)) {
                this.snake.setDirection(dir.x, dir.y);
                return;
            }
        }

        const allDirections = [
            { x: 1, y: 0 },
            { x: -1, y: 0 },
            { x: 0, y: 1 },
            { x: 0, y: -1 }
        ];

        for (const dir of allDirections) {
            if (this.isDirectionSafe(dir, allSnakes)) {
                this.snake.setDirection(dir.x, dir.y);
                return;
            }
        }
    }

    isDirectionSafe(dir, allSnakes) {
        const head = this.snake.getHead();
        const newX = head.x + dir.x;
        const newY = head.y + dir.y;

        if (newX < 0 || newX >= this.gridWidth || newY < 0 || newY >= this.gridHeight) {
            return false;
        }

        for (const snake of allSnakes) {
            for (const segment of snake.getBody()) {
                if (segment.x === newX && segment.y === newY) {
                    return false;
                }
            }
            const snakeHead = snake.getHead();
            if (snakeHead.x === newX && snakeHead.y === newY) {
                return false;
            }
        }

        return true;
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = Bot;
}
