# Multi-Snake Game - Codebase Overview

## File Structure
```
1-snake/
├── snake-game.html   # Main entry point
├── snake.js          # Snake class
├── bot.js            # Bot AI logic
├── game.js           # Game state management
├── renderer.js       # Canvas rendering
└── style.css         # Styling
```

## Architecture

### snake.js - Snake entity
- Position, body, direction, score tracking
- High score tracking with `isNewHighScore` flag for blink effect
- `isInvincible` / `speedBoost` states with timers (duration in ticks at 180 = 3 seconds)
- `grow(amount)`, `respawn()`, `move()` methods

### bot.js - AI
- Pathfinds toward nearest food using Manhattan distance
- Avoids walls, self, and other snakes
- Falls back to random safe direction if all preferred paths blocked
- `decideDirection()` → `isDirectionSafe()` for path checking

### game.js - Core game loop
- Spawns 4 snakes at startup (1 player + 3 bots at corners)
- Manages 5 food dots with 4 types:
  - **Regular (89%)**: +1 length/score
  - **Silver (5%)**: +5 length/score
  - **Golden (1%)**: 3s invincibility (kills anything it touches)
  - **Bronze (5%)**: +2 length/score + 3s speed boost
- Handles collisions (death → body becomes food → respawn)
- Web Audio API for pop sounds on special food spawn
- `addBot()` for dynamic bot creation

### renderer.js - Canvas drawing
- Grid, snakes with eye direction, all 4 food types
- Visual effects: golden glow (invincible), blue glow (speed boost)
- Each food type has distinct colors: red, grey, gold, orange

### snake-game.html - UI
- 600x600 canvas (30x30 grid, 20px cells)
- Scoreboard with current/high scores per snake
- Controls: WASD/Arrow keys for movement, N key or button to add bot
- Food legend at bottom showing all 4 types

### style.css - Styling
- Dark theme with gradient background (#1a1a2e → #16213e)
- Scoreboard with snake-colored borders
- High score blink animation (golden, 3 pulses)
- Legend section styling

---

## Code Processing Flow

### Game Loop (100ms interval = 10 FPS)
```
setInterval(gameLoop, 100)
```

### Per-Frame Processing:

```
1. BOT AI DECISIONS (game.js update())
   └─→ Bot.decideDirection() → finds nearest food, picks safe direction

2. SNAKE MOVEMENT
   ├─→ snake.updateTimers() → decrements invincibility/speed timers
   └─→ snake.move() → updates position, wraps at walls
      └─→ if speedBoost: moves twice per tick

3. COLLISION DETECTION
   ├─→ Check self-collision → turnBodyToFood() + respawn()
   └─→ Check other snakes:
       ├─→ Normal snake hits invincible snake → dies
       └─→ Invincible snake hits normal snake → other dies

4. FOOD COLLISION
   └─→ checkFoodCollision() → apply effects (grow/invincible/speed)

5. FOOD SPAWNING
   └─→ spawnFood() → maintains 5 food dots, random types, playPopSound()

6. RENDERING
   └─→ render() → clear → grid → food → snakes (to canvas)

7. UI UPDATE
   └─→ updateScoreboard() → DOM manipulation for scoreboard
```

### Audio Processing:
```
Web Audio API (game.js initAudio())
└─→ playPopSound(type) → oscillator.play() when special food spawns
  - silver: 800Hz sine wave
  - golden: 1200Hz triangle wave
  - bronze: 500Hz square wave
  - regular: no sound
```

### Event-Driven Inputs:
```
keydown (WASD/Arrows) → setPlayerDirection()
keydown (N)          → addBot()
click (New Bot btn)  → addBot()
```

---

## Initial Snake Positions (30x30 grid)
- Player (green): (5, 5) - top-left
- Bot 1 (red): (25, 5) - top-right
- Bot 2 (blue): (5, 25) - bottom-left
- Bot 3 (yellow): (25, 25) - bottom-right

## Food Spawn Rates
- Total food count: 5 dots
- Spawn rates per food spawn event:
  - Regular: 89% chance
  - Silver: 5% chance
  - Bronze: 5% chance
  - Golden: 1% chance

## Special Effects Durations
- Invincibility: 30 ticks = 3 seconds
- Speed Boost: 30 ticks = 3 seconds (doubles movement per tick)