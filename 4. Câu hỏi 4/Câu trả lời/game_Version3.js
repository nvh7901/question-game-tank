class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.soundManager = new SoundManager();
        
        // Game state
        this.gameState = 'playing'; // 'playing', 'paused', 'gameOver', 'victory'
        this.score = 0;
        this.lives = 3;
        this.timeLeft = 180; // 3 minutes
        this.enemiesRemaining = 20;
        
        // Game objects
        this.map = new GameMap();
        // Player spawn bên cạnh căn cứ, không trong gạch
        this.playerTank = new Tank(375, 650, true); // Cách căn cứ 1 khoảng an toàn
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
        
        // Input handling - FIX: Initialize properly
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
        
        // Game loop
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
    }
    
    setupEventListeners() {
        // Make sure canvas is focusable
        this.canvas.setAttribute('tabindex', '0');
        this.canvas.focus();
        
        // Add event listeners to both document and canvas
        const handleKeyDown = (e) => {
            e.preventDefault();
            console.log('Key pressed:', e.code); // Debug log
            this.keys[e.code] = true;
            
            // Pause/Resume
            if (e.code === 'KeyP') {
                this.togglePause();
            }
            
            // Restart on game over
            if (this.gameState === 'gameOver' && e.code === 'Space') {
                this.restart();
            }
        };
        
        const handleKeyUp = (e) => {
            e.preventDefault();
            this.keys[e.code] = false;
        };
        
        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('keyup', handleKeyUp);
        
        this.canvas.addEventListener('keydown', handleKeyDown);
        this.canvas.addEventListener('keyup', handleKeyUp);
        
        // Focus canvas when clicked
        this.canvas.addEventListener('click', () => {
            this.canvas.focus();
        });
        
        // Prevent context menu on right click
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
        });
        
        // Prevent default for arrow keys to avoid page scrolling
        document.addEventListener('keydown', (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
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
        // Handle input
        this.handleInput();
        
        // Update game objects
        this.map.update();
        this.playerTank.update(this.map, null, this.enemies, this.bullets);
        
        // Update enemies
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.update(this.map, this.playerTank, this.enemies, this.bullets);
            
            // Enemy shooting
            if (Math.random() < 0.01) { // Increase shooting frequency for testing
                const bullet = enemy.shoot();
                if (bullet) {
                    this.bullets.push(bullet);
                    this.soundManager.playSound('shoot');
                }
            }
            
            // Remove inactive enemies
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
                // Player bullet vs enemies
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
                // Enemy bullet vs player
                if (this.checkCollision(bullet.getBounds(), this.playerTank.getBounds())) {
                    bullet.active = false;
                    const result = this.playerTank.takeDamage(bullet.power);
                    if (result === 'respawn') {
                        this.lives--;
                        if (this.lives <= 0) {
                            this.gameOver('Hết mạng! - No Lives Left!');
                        } else {
                            // Respawn player bên cạnh căn cứ
                            this.playerTank.x = 375;
                            this.playerTank.y = 650;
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
            
            // Power-up collection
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
        let moved = false;
        
        if (this.keys['ArrowUp'] || this.keys['KeyW']) {
            console.log('Moving up'); // Debug log
            moved = this.playerTank.move('up', this.map, this.enemies);
        }
        if (this.keys['ArrowDown'] || this.keys['KeyS']) {
            console.log('Moving down'); // Debug log
            moved = this.playerTank.move('down', this.map, this.enemies);
        }
        if (this.keys['ArrowLeft'] || this.keys['KeyA']) {
            console.log('Moving left'); // Debug log
            moved = this.playerTank.move('left', this.map, this.enemies);
        }
        if (this.keys['ArrowRight'] || this.keys['KeyD']) {
            console.log('Moving right'); // Debug log
            moved = this.playerTank.move('right', this.map, this.enemies);
        }
        
        if (this.keys['Space']) {
            console.log('Shooting'); // Debug log
            const bullet = this.playerTank.shoot();
            if (bullet) {
                this.bullets.push(bullet);
                this.soundManager.playSound('shoot');
            }
        }
    }
    
    spawnEnemies() {
        if (this.enemies.length >= this.maxEnemies) return;
        
        const spawnPositions = [
            {x: 50, y: 50},    // Top left
            {x: 375, y: 50},   // Top center  
            {x: 650, y: 50}    // Top right
        ];
        
        for (let pos of spawnPositions) {
            if (this.enemies.length >= this.maxEnemies) break;
            
            // Check if spawn position is clear
            let canSpawn = true;
            for (let enemy of this.enemies) {
                if (Math.abs(enemy.x - pos.x) < 50 && Math.abs(enemy.y - pos.y) < 50) {
                    canSpawn = false;
                    break;
                }
            }
            
            if (!canSpawn) continue;
            
            // Check map collision at spawn point
            if (this.map.checkCollision(pos.x, pos.y, 30, 30)) {
                continue;
            }
            
            // Determine tank type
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
            console.log('Enemy spawned:', tankType, 'at', pos.x, pos.y); // Debug log
        }
    }
    
    spawnPowerUps() {
        const currentTime = Date.now();
        
        // Spawn star power-up
        if (this.starSpawned < 3 && currentTime > this.nextStarTime) {
            this.spawnPowerUp('star');
            this.starSpawned++;
            this.nextStarTime = currentTime + Math.random() * 40000 + 20000;
        }
        
        // Spawn shovel power-up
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
        
        // Draw game objects
        this.map.draw(this.ctx);
        
        // Draw tanks
        this.playerTank.draw(this.ctx);
        
        for (let enemy of this.enemies) {
            enemy.draw(this.ctx);
        }
        
        for (let bullet of this.bullets) {
            bullet.draw(this.ctx);
        }
        
        for (let powerUp of this.powerUps) {
            powerUp.draw(this.ctx);
        }
        
        for (let particle of this.particles) {
            particle.draw(this.ctx);
        }
        
        // Draw bushes on top for hiding effect
        this.drawBushes();
        
        // Debug info
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '12px Arial';
        this.ctx.fillText(`Player: (${Math.floor(this.playerTank.x)}, ${Math.floor(this.playerTank.y)})`, 10, 20);
        this.ctx.fillText(`Keys: ${Object.keys(this.keys).filter(k => this.keys[k]).join(', ')}`, 10, 35);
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
        
        // Blinking effect for low time/lives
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
        
        // Save high score
        const highScore = localStorage.getItem('tankBattleHighScore') || 0;
        if (this.score > highScore) {
            localStorage.setItem('tankBattleHighScore', this.score);
        }
        
        clearInterval(this.gameTimer);
    }
    
    victory() {
        this.gameState = 'victory';
        this.addScore(this.timeLeft * 10); // Bonus points for remaining time
        this.addScore(this.lives * 1000); // Bonus points for remaining lives
        
        this.gameOverScreen.classList.remove('hidden');
        this.finalScoreElement.textContent = `Final Score: ${this.score}`;
        document.getElementById('gameOverTitle').textContent = 'CHIẾN THẮNG! - VICTORY!';
        
        // Save high score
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
        // Reset game state
        this.gameState = 'playing';
        this.score = 0;
        this.lives = 3;
        this.timeLeft = 180;
        this.enemiesRemaining = 20;
        this.basicTanksRemaining = 10;
        this.armoredTanksRemaining = 10;
        
        // Clear arrays
        this.enemies = [];
        this.bullets = [];
        this.powerUps = [];
        this.particles = [];
        
        // Reset power-up spawning
        this.starSpawned = 0;
        this.shovelSpawned = 0;
        this.nextStarTime = Date.now() + Math.random() * 30000 + 10000;
        this.nextShovelTime = Date.now() + Math.random() * 45000 + 15000;
        
        // Reset player - spawn bên cạnh căn cứ
        this.playerTank = new Tank(375, 650, true);
        
        // Reset map
        this.map = new GameMap();
        
        // Hide screens
        this.gameOverScreen.classList.add('hidden');
        this.pauseScreen.classList.add('hidden');
        
        // Restart timer
        clearInterval(this.gameTimer);
        this.gameTimer = setInterval(() => {
            if (this.gameState === 'playing') {
                this.timeLeft--;
                if (this.timeLeft <= 0) {
                    this.checkVictoryCondition();
                }
            }
        }, 1000);
        
        // Spawn initial enemies
        setTimeout(() => {
            this.spawnEnemies();
        }, 100);
    }
}

// Start the game when page loads
window.addEventListener('load', () => {
    const game = new Game();
});