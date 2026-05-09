# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Running the App

Open `snake-game.html` in a browser:
```bash
open snake-game.html
```

## Architecture

**Modular snake game** with 1 human player + 3 AI bots. No game over - snakes respawn on death with body becoming food.

### Core Classes

- **Game** (`game.js`) - Central game loop (100ms interval = 10 FPS), collision detection, food spawning, Web Audio API
- **Snake** (`snake.js`) - Entity with movement, growth, invincibility/speed boost timers, respawn logic
- **Bot** (`bot.js`) - AI pathfinding toward nearest food with obstacle avoidance
- **Renderer** (`renderer.js`) - Canvas 2D drawing for grid, snakes (with directional eyes), and 4 food types

### Game Loop Order

1. Bot AI decisions (`decideDirection()`)
2. Snake movement + timer updates
3. Collision detection (self, other snakes, invincibility)
4. Food collision (apply effects: grow, invincibility, speed)
5. Food spawning (maintains 5 dots)
6. Canvas render + DOM scoreboard update

### Food Types

| Type | Rate | Effect |
|------|------|--------|
| Regular (red) | 89% | +1 length/score |
| Silver (grey) | 5% | +5 length/score |
| Golden (yellow) | 1% | 3s invincibility |
| Bronze (orange) | 5% | +2 length/score + 3s speed boost |

### Special States

- **Invincibility** (30 ticks): Snake glows gold, kills anything it touches, cannot die
- **Speed Boost** (30 ticks): Snake moves twice per frame, glows blue

### Key Implementation Details

- 30x30 grid, 20px cells, 600x600 canvas
- Wall collision wraps position (no death from walls)
- Death turns body into food dots, then respawns at initial position
- Web Audio API plays distinct tones for special food spawns
- Scoreboard shows current score + high score with golden blink on new records