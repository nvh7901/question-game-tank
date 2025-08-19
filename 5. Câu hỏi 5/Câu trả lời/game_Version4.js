class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.soundManager = new SoundManager();
        
        // Game state
        this.gameState = 'playing';
        this.score = 0;
        this.lives = 3;
        this.timeLeft = 180;
        this.enemiesRemaining = 20;
        
        // Game objects
        this.map = new GameMap();
        this.playerTank = new Tank(375, 600, true); // Move higher up
        this.enemies = [];
        this.bullets = [];
        this.powerUps = [];
        this.particles = [];
        
        // Enemy spawning
        this.maxEnemies = 4;
        this.enemySpawnTimer = 0;
        this.enemySpawnDelay = 3000;
        this.basicTanksRemaining = 10;
        this.armoredTanksRemaining = 10;
        
        // Power-up spawning
        this.starSpawned = 0;
        this.shovelSpawned = 0;
        this.nextStarTime = Date.now() + Math.random() * 30000 + 10000;
        this.nextShovelTime = Date.now() + Math.random() * 45000 + 15000;
        
        // Input handling
        this.keys = {};
        this.setupEventListeners();
        
        // UI elements
        this.livesElement = document.getElementById('livesCount');
        this.scoreElement = document.getElementById('scoreCount');
        this.enemiesElement = document.getElementById('enemiesCount');
        this.timerElement = document.getElementById('timeCount');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        this.pauseScreen = document.getElementById('pauseScreen');
        this.finalScoreElement = document.getElementById('finalScore');
        this.restartBtn = document.getElementById('restartBtn');
        
        this.restartBtn.addEventListener('click', () => this.restart());
        
        // Game timer
        this.gameTimer = setInterval(() => {
            if (this.gameState === 'playing') {
                this.timeLeft--;
                if (this.timeLeft <= 0) {
                    this.checkVictoryCondition();
                }
            }
        }, 1000);
        
        this.lastTime = 0;
        this.gameLoop();
        
        // Initial enemy spawn
        setTimeout(() => {
            this.spawnEnemies();
        }, 100);
        
        console.log('Game initialized!');
        console.log('Player tank at:', this.playerTank.x, this.playerTank.y);
    }
    
    setupEventListeners() {
        // Make canvas focusable and focus it
        this.canvas.setAttribute('tabindex', '0');
        this.canvas.focus();
        
        // Key event handlers
        const handleKeyDown = (e) => {
            e.preventDefault();
            this.keys[e.code] = true;
            console.log('Key down:', e.code, 'Keys active:', Object.keys(this.keys).filter(k => this.keys[k]));
            
            if (e.code === 'KeyP') {
                this.togglePause();
            }
            
            if (this.gameState === 'gameOver' && e.code === 'Space') {
                this.restart();
            }
        };
        
        const handleKeyUp = (e) => {
            e.preventDefault();
            this.keys[e.code] = false;
        };
        
        // Add to both document and canvas
        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('keyup', handleKeyUp);
        this.canvas.addEventListener('keydown', handleKeyDown);
        this.canvas.addEventListener('keyup', handleKeyUp);
        
        // Focus canvas when clicked
        this.canvas.addEventListener('click', () => {
            this.canvas.focus();
            console.log('Canvas focused');
        });
        
        // Prevent scrolling with arrow keys
        window.addEventListener('keydown', (e) => {
            if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
                e.preventDefault();
            }
        });
    }
    
    gameLoop(currentTime = 0) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        if (this.gameState === 'playing') {
            this.update(deltaTime);
        }
        
        this.draw();
        this.updateUI();
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    update(deltaTime) {
        // Handle input FIRST
        this.handleInput();
        
        // Update game objects
        this.map.update();
        this.playerTank.update(this.map, null, this.enemies, this.bullets);
        
        // Update enemies
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.update(this.map, this.playerTank, this.enemies, this.bullets);
            
            if (Math.random() < 0.01) {
                const bullet = enemy.shoot();
                if (bullet) {
                    this.bullets.push(bullet);
                    this.soundManager.playSound('shoot');
                }
            }
            
            if (!enemy.active) {
                this.enemies.splice(i, 1);
                this.addScore(enemy.tankType === 'armored' ? 200 : 100);
                this.soundManager.playSound('explosion');
                this.createExplosion(enemy.x + enemy.size/2, enemy.y + enemy.size/2);
            }
        }
        
        // Update bullets
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            bullet.update();
            
            if (!bullet.active) {
                this.bullets.splice(i, 1);
                continue;
            }
            
            // Bullet vs map collision
            const mapHit = this.map.bulletCollision(bullet);
            if (mapHit) {
                bullet.active = false;
                if (mapHit === 'king_destroyed') {
                    this.gameOver('VUA ĐÃ CHẾT! - King is Dead!');
                }
                this.soundManager.playSound('hit');
                continue;
            }
            
            // Bullet vs tank collision
            if (bullet.isPlayerBullet) {
                for (let enemy of this.enemies) {
                    if (this.checkCollision(bullet.getBounds(), enemy.getBounds())) {
                        bullet.active = false;
                        const result = enemy.takeDamage(bullet.power);
                        if (result === 'destroyed') {
                            this.soundManager.playSound('explosion');
                        } else {
                            this.soundManager.playSound('hit');
                        }
                        break;
                    }
                }
            } else {
                if (this.checkCollision(bullet.getBounds(), this.playerTank.getBounds())) {
                    bullet.active = false;
                    const result = this.playerTank.takeDamage(bullet.power);
                    if (result === 'respawn') {
                        this.lives--;
                        if (this.lives <= 0) {
                            this.gameOver('Hết mạng! - No Lives Left!');
                        } else {
                            this.playerTank.x = 375;
                            this.playerTank.y = 600;
                            this.soundManager.playSound('hit');
                        }
                    } else {
                        this.soundManager.playSound('hit');
                    }
                }
            }
        }
        
        // Update power-ups
        for (let i = this.powerUps.length - 1; i >= 0; i--) {
            const powerUp = this.powerUps[i];
            powerUp.update();
            
            if (!powerUp.active) {
                this.powerUps.splice(i, 1);
                continue;
            }
            
            if (this.checkCollision(powerUp.getBounds(), this.playerTank.getBounds())) {
                this.collectPowerUp(powerUp);
                this.powerUps.splice(i, 1);
            }
        }
        
        // Spawn enemies
        this.enemySpawnTimer += deltaTime;
        if (this.enemySpawnTimer > this.enemySpawnDelay && this.enemies.length < this.maxEnemies) {
            if (this.basicTanksRemaining > 0 || this.armoredTanksRemaining > 0) {
                this.spawnEnemies();
                this.enemySpawnTimer = 0;
            }
        }
        
        // Spawn power-ups
        this.spawnPowerUps();
        
        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.update();
            if (!particle.active) {
                this.particles.splice(i, 1);
            }
        }
        
        // Check victory condition
        if (this.enemiesRemaining <= 0 && this.enemies.length === 0) {
            this.victory();
        }
    }
    
    handleInput() {
        const oldX = this.playerTank.x;
        const oldY = this.playerTank.y;
        
        // SIMPLIFIED MOVEMENT - Direct position update
        if (this.keys['ArrowUp'] || this.keys['KeyW']) {
            console.log('Moving UP from', oldY);
            this.playerTank.direction = 'up';
            const newY = this.playerTank.y - 5;
            if (newY >= 0 && !this.map.checkCollision(this.playerTank.x, newY, this.playerTank.size, this.playerTank.size)) {
                this.playerTank.y = newY;
                console.log('Moved to Y:', this.playerTank.y);
            } else {
                console.log('Movement blocked - bounds or collision');
            }
        }
        
        if (this.keys['ArrowDown'] || this.keys['KeyS']) {
            console.log('Moving DOWN from', oldY);
            this.playerTank.direction = 'down';
            const newY = this.playerTank.y + 5;
            if (newY + this.playerTank.size <= 750 && !this.map.checkCollision(this.playerTank.x, newY, this.playerTank.size, this.playerTank.size)) {
                this.playerTank.y = newY;
                console.log('Moved to Y:', this.playerTank.y);
            } else {
                console.log('Movement blocked - bounds or collision');
            }
        }
        
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
            console.log('Moving LEFT from', oldX);
            this.playerTank.direction = 'left';
            const newX = this.playerTank.x - 5;
            if (newX >= 0 && !this.map.checkCollision(newX, this.playerTank.y, this.playerTank.size, this.playerTank.size)) {
                this.playerTank.x = newX;
                console.log('Moved to X:', this.playerTank.x);
            } else {
                console.log('Movement blocked - bounds or collision');
            }
        }
        
        if (this.keys['ArrowRight'] || this.keys['KeyD']) {
            console.log('Moving RIGHT from', oldX);
            this.playerTank.direction = 'right';
            const newX = this.playerTank.x + 5;
            if (newX + this.playerTank.size <= 750 && !this.map.checkCollision(newX, this.playerTank.y, this.playerTank.size, this.playerTank.size)) {
                this.playerTank.x = newX;
                console.log('Moved to X:', this.playerTank.x);
            } else {
                console.log('Movement blocked - bounds or collision');
            }
        }
        
        if (this.keys['Space']) {
            console.log('SHOOTING');
            const bullet = this.playerTank.shoot();
            if (bullet) {
                this.bullets.push(bullet);
                this.soundManager.playSound('shoot');
                console.log('Bullet created at:', bullet.x, bullet.y, 'direction:', bullet.direction);
            }
        }
    }
    
    spawnEnemies() {
        if (this.enemies.length >= this.maxEnemies) return;
        
        const spawnPositions = [
            {x: 50, y: 50},
            {x: 375, y: 50},
            {x: 650, y: 50}
        ];
        
        for (let pos of spawnPositions) {
            if (this.enemies.length >= this.maxEnemies) break;
            
            let canSpawn = true;
            for (let enemy of this.enemies) {
                if (Math.abs(enemy.x - pos.x) < 50 && Math.abs(enemy.y - pos.y) < 50) {
                    canSpawn = false;
                    break;
                }
            }
            
            if (!canSpawn) continue;
            
            if (this.map.checkCollision(pos.x, pos.y, 30, 30)) {
                continue;
            }
            
            let tankType = 'basic';
            if (this.armoredTanksRemaining > 0 && (this.basicTanksRemaining === 0 || Math.random() < 0.3)) {
                tankType = 'armored';
                this.armoredTanksRemaining--;
            } else if (this.basicTanksRemaining > 0) {
                tankType = 'basic';
                this.basicTanksRemaining--;
            } else {
                continue;
            }
            
            const enemy = new Tank(pos.x, pos.y, false, tankType);
            this.enemies.push(enemy);
            console.log('Enemy spawned:', tankType, 'at', pos.x, pos.y);
        }
    }
    
    spawnPowerUps() {
        const currentTime = Date.now();
        
        if (this.starSpawned < 3 && currentTime > this.nextStarTime) {
            this.spawnPowerUp('star');
            this.starSpawned++;
            this.nextStarTime = currentTime + Math.random() * 40000 + 20000;
        }
        
        if (this.shovelSpawned < 2 && currentTime > this.nextShovelTime) {
            this.spawnPowerUp('shovel');
            this.shovelSpawned++;
            this.nextShovelTime = currentTime + Math.random() * 60000 + 30000;
        }
    }
    
    spawnPowerUp(type) {
        let x, y;
        let attempts = 0;
        
        do {
            x = Math.random() * (750 - 50) + 25;
            y = Math.random() * (750 - 100) + 25;
            attempts++;
        } while (this.map.checkCollision(x, y, 30, 30) && attempts < 50);
        
        if (attempts < 50) {
            this.powerUps.push(new PowerUp(x, y, type));
        }
    }
    
    collectPowerUp(powerUp) {
        this.addScore(50);
        this.soundManager.playSound('powerup');
        
        if (powerUp.type === 'star') {
            this.playerTank.power = Math.min(this.playerTank.power + 1, 3);
        } else if (powerUp.type === 'shovel') {
            this.map.protectBase();
        }
        
        this.createExplosion(powerUp.x + powerUp.size/2, powerUp.y + powerUp.size/2, '#ffd700');
    }
    
    createExplosion(x, y, color = '#ff4444') {
        for (let i = 0; i < 10; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 10,
                vy: (Math.random() - 0.5) * 10,
                life: 30,
                maxLife: 30,
                color: color,
                active: true,
                update: function() {
                    this.x += this.vx;
                    this.y += this.vy;
                    this.vx *= 0.95;
                    this.vy *= 0.95;
                    this.life--;
                    if (this.life <= 0) this.active = false;
                },
                draw: function(ctx) {
                    ctx.save();
                    ctx.fillStyle = this.color;
                    ctx.globalAlpha = this.life / this.maxLife;
                    ctx.fillRect(this.x - 3, this.y - 3, 6, 6);
                    ctx.restore();
                }
            });
        }
    }
    
    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#2d3436';
        this.ctx.fillRect(0, 0, 750, 750);
        
        // Draw map
        this.map.draw(this.ctx);
        
        // Draw player tank
        this.playerTank.draw(this.ctx);
        
        // Draw enemies
        for (let enemy of this.enemies) {
            enemy.draw(this.ctx);
        }
        
        // Draw bullets
        for (let bullet of this.bullets) {
            bullet.draw(this.ctx);
        }
        
        // Draw power-ups
        for (let powerUp of this.powerUps) {
            powerUp.draw(this.ctx);
        }
        
        // Draw particles
        for (let particle of this.particles) {
            particle.draw(this.ctx);
        }
        
        // Draw bushes on top
        this.drawBushes();
        
        // Debug info
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '12px Arial';
        this.ctx.fillText(`Player: (${Math.floor(this.playerTank.x)}, ${Math.floor(this.playerTank.y)}) Dir: ${this.playerTank.direction}`, 10, 20);
        this.ctx.fillText(`Keys: ${Object.keys(this.keys).filter(k => this.keys[k]).join(', ')}`, 10, 35);
        this.ctx.fillText(`Game State: ${this.gameState}`, 10, 50);
    }
    
    drawBushes() {
        for (let y = 0; y < this.map.mapSize; y++) {
            for (let x = 0; x < this.map.mapSize; x++) {
                if (this.map.tiles[y][x] === 4) {
                    const drawX = x * this.map.tileSize;
                    const drawY = y * this.map.tileSize;
                    this.map.drawBush(this.ctx, drawX, drawY);
                }
            }
        }
    }
    
    updateUI() {
        this.livesElement.textContent = this.lives;
        this.scoreElement.textContent = this.score;
        this.enemiesElement.textContent = this.basicTanksRemaining + this.armoredTanksRemaining;
        this.timerElement.textContent = this.timeLeft;
        
        if (this.timeLeft <= 30) {
            this.timerElement.parentElement.classList.add('blink');
        } else {
            this.timerElement.parentElement.classList.remove('blink');
        }
        
        if (this.lives <= 1) {
            this.livesElement.parentElement.classList.add('blink');
        } else {
            this.livesElement.parentElement.classList.remove('blink');
        }
    }
    
    addScore(points) {
        this.score += points;
    }
    
    checkCollision(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    togglePause() {
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            this.pauseScreen.classList.remove('hidden');
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.pauseScreen.classList.add('hidden');
        }
    }
    
    gameOver(reason) {
        this.gameState = 'gameOver';
        this.gameOverScreen.classList.remove('hidden');
        this.finalScoreElement.textContent = `Final Score: ${this.score}`;
        document.getElementById('gameOverTitle').textContent = `GAME OVER - ${reason}`;
        
        const highScore = localStorage.getItem('tankBattleHighScore') || 0;
        if (this.score > highScore) {
            localStorage.setItem('tankBattleHighScore', this.score);
        }
        
        clearInterval(this.gameTimer);
    }
    
    victory() {
        this.gameState = 'victory';
        this.addScore(this.timeLeft * 10);
        this.addScore(this.lives * 1000);
        
        this.gameOverScreen.classList.remove('hidden');
        this.finalScoreElement.textContent = `Final Score: ${this.score}`;
        document.getElementById('gameOverTitle').textContent = 'CHIẾN THẮNG! - VICTORY!';
        
        const highScore = localStorage.getItem('tankBattleHighScore') || 0;
        if (this.score > highScore) {
            localStorage.setItem('tankBattleHighScore', this.score);
        }
        
        clearInterval(this.gameTimer);
    }
    
    checkVictoryCondition() {
        if (!this.map.isKingDestroyed() && this.lives > 0) {
            this.victory();
        } else {
            this.gameOver('Hết thời gian! - Time Up!');
        }
    }
    
    restart() {
        this.gameState = 'playing';
        this.score = 0;
        this.lives = 3;
        this.timeLeft = 180;
        this.enemiesRemaining = 20;
        this.basicTanksRemaining = 10;
        this.armoredTanksRemaining = 10;
        
        this.enemies = [];
        this.bullets = [];
        this.powerUps = [];
        this.particles = [];
        
        this.starSpawned = 0;
        this.shovelSpawned = 0;
        this.nextStarTime = Date.now() + Math.random() * 30000 + 10000;
        this.nextShovelTime = Date.now() + Math.random() * 45000 + 15000;
        
        this.playerTank = new Tank(375, 600, true);
        this.map = new GameMap();
        
        this.gameOverScreen.classList.add('hidden');
        this.pauseScreen.classList.add('hidden');
        
        clearInterval(this.gameTimer);
        this.gameTimer = setInterval(() => {
            if (this.gameState === 'playing') {
                this.timeLeft--;
                if (this.timeLeft <= 0) {
                    this.checkVictoryCondition();
                }
            }
        }, 1000);
        
        setTimeout(() => {
            this.spawnEnemies();
        }, 100);
    }
}

// Start the game
window.addEventListener('load', () => {
    const game = new Game();
    console.log('Game started!');
});