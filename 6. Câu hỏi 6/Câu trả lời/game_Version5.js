class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.soundManager = new SoundManager();
        
        // Game state
        this.gameState = 'playing';
        this.score = 0;
        this.lives = 3; // Đúng specs: 3 mạng
        this.level = 1; // Luôn là level 1 theo specs
        this.timeLeft = 180; // 3 phút
        this.totalEnemies = 20; // Max 20 xe tăng theo specs
        this.enemiesDestroyed = 0;
        
        // Game objects
        this.map = new GameMap();
        this.playerTank = new Tank(375, 600, true); // Center bottom
        this.enemies = [];
        this.bullets = [];
        this.powerUps = [];
        this.particles = [];
        
        // Enemy spawning theo specs
        this.maxEnemiesOnScreen = 4;
        this.enemySpawnTimer = 0;
        this.enemySpawnDelay = 3000;
        this.basicTanksRemaining = 10; // 10 basic tanks
        this.armoredTanksRemaining = 10; // 10 armored tanks
        
        // Power-up spawning theo specs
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
        }, 500);
        
        console.log('Tank Battle Game initialized!');
    }
    
    setupEventListeners() {
        this.canvas.setAttribute('tabindex', '0');
        this.canvas.focus();
        
        const handleKeyDown = (e) => {
            e.preventDefault();
            this.keys[e.code] = true;
            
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
        
        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('keyup', handleKeyUp);
        this.canvas.addEventListener('keydown', handleKeyDown);
        this.canvas.addEventListener('keyup', handleKeyUp);
        
        this.canvas.addEventListener('click', () => {
            this.canvas.focus();
        });
        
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
        this.handleInput();
        this.map.update();
        this.playerTank.update(this.map, null, this.enemies, this.bullets);
        
        // Update enemies
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.update(this.map, this.playerTank, this.enemies, this.bullets);
            
            if (Math.random() < 0.008) { // Enemy shooting
                const bullet = enemy.shoot();
                if (bullet) {
                    this.bullets.push(bullet);
                    this.soundManager.playSound('shoot');
                }
            }
            
            if (!enemy.active) {
                this.enemies.splice(i, 1);
                this.enemiesDestroyed++;
                // Điểm số theo specs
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
                if (mapHit === 'eagle_destroyed') {
                    this.gameOver('ĐẠI BÀNG BỊ PHÁ HỦY! - Eagle Destroyed!');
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
                            this.gameOver('HẾT MẠNG! - No Lives Left!');
                        } else {
                            // Respawn tại căn cứ đại bàng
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
        
        // Spawn enemies - Respawn khi có enemy chết
        this.enemySpawnTimer += deltaTime;
        if (this.enemySpawnTimer > this.enemySpawnDelay && 
            this.enemies.length < this.maxEnemiesOnScreen &&
            (this.basicTanksRemaining > 0 || this.armoredTanksRemaining > 0)) {
            this.spawnEnemies();
            this.enemySpawnTimer = 0;
        }
        
        // Spawn power-ups theo specs
        this.spawnPowerUps();
        
        // Update particles
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.update();
            if (!particle.active) {
                this.particles.splice(i, 1);
            }
        }
        
        // Check victory - Hết 20 xe tăng
        if (this.enemiesDestroyed >= this.totalEnemies && this.enemies.length === 0) {
            this.victory();
        }
    }
    
    handleInput() {
        // Direct movement với collision check
        if (this.keys['ArrowUp']) {
            this.playerTank.direction = 'up';
            const newY = this.playerTank.y - 4;
            if (newY >= 0 && !this.map.checkCollision(this.playerTank.x, newY, this.playerTank.size, this.playerTank.size)) {
                this.playerTank.y = newY;
            }
        }
        
        if (this.keys['ArrowDown']) {
            this.playerTank.direction = 'down';
            const newY = this.playerTank.y + 4;
            if (newY + this.playerTank.size <= 750 && !this.map.checkCollision(this.playerTank.x, newY, this.playerTank.size, this.playerTank.size)) {
                this.playerTank.y = newY;
            }
        }
        
        if (this.keys['ArrowLeft']) {
            this.playerTank.direction = 'left';
            const newX = this.playerTank.x - 4;
            if (newX >= 0 && !this.map.checkCollision(newX, this.playerTank.y, this.playerTank.size, this.playerTank.size)) {
                this.playerTank.x = newX;
            }
        }
        
        if (this.keys['ArrowRight']) {
            this.playerTank.direction = 'right';
            const newX = this.playerTank.x + 4;
            if (newX + this.playerTank.size <= 750 && !this.map.checkCollision(newX, this.playerTank.y, this.playerTank.size, this.playerTank.size)) {
                this.playerTank.x = newX;
            }
        }
        
        if (this.keys['Space']) {
            const bullet = this.playerTank.shoot();
            if (bullet) {
                this.bullets.push(bullet);
                this.soundManager.playSound('shoot');
            }
        }
    }
    
    spawnEnemies() {
        if (this.enemies.length >= this.maxEnemiesOnScreen) return;
        
        const spawnPositions = [
            {x: 100, y: 50},
            {x: 375, y: 50},
            {x: 650, y: 50}
        ];
        
        for (let pos of spawnPositions) {
            if (this.enemies.length >= this.maxEnemiesOnScreen) break;
            
            // Check spawn availability
            let canSpawn = true;
            for (let enemy of this.enemies) {
                if (Math.abs(enemy.x - pos.x) < 100 && Math.abs(enemy.y - pos.y) < 100) {
                    canSpawn = false;
                    break;
                }
            }
            
            if (!canSpawn || this.map.checkCollision(pos.x, pos.y, 50, 50)) continue;
            
            // Spawn theo specs: 10 basic + 10 armored
            let tankType = 'basic';
            if (this.armoredTanksRemaining > 0 && (this.basicTanksRemaining === 0 || Math.random() < 0.5)) {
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
        }
    }
    
    spawnPowerUps() {
        const currentTime = Date.now();
        
        // Star: 3 lần trong game theo specs
        if (this.starSpawned < 3 && currentTime > this.nextStarTime) {
            this.spawnPowerUp('star');
            this.starSpawned++;
            this.nextStarTime = currentTime + Math.random() * 40000 + 20000;
        }
        
        // Shovel: 2 lần trong game theo specs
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
            x = Math.random() * (750 - 100) + 50;
            y = Math.random() * (750 - 150) + 50;
            attempts++;
        } while (this.map.checkCollision(x, y, 50, 50) && attempts < 50);
        
        if (attempts < 50) {
            this.powerUps.push(new PowerUp(x, y, type));
        }
    }
    
    collectPowerUp(powerUp) {
        this.addScore(50); // 50 điểm theo specs
        this.soundManager.playSound('powerup');
        
        if (powerUp.type === 'star') {
            this.playerTank.power = Math.min(this.playerTank.power + 1, 3);
        } else if (powerUp.type === 'shovel') {
            this.map.protectBase(20000); // 20 giây theo specs
        }
        
        this.createExplosion(powerUp.x + powerUp.size/2, powerUp.y + powerUp.size/2, '#ffd700');
    }
    
    createExplosion(x, y, color = '#ff4444') {
        for (let i = 0; i < 15; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 15,
                vy: (Math.random() - 0.5) * 15,
                life: 40,
                maxLife: 40,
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
                    ctx.fillRect(this.x - 4, this.y - 4, 8, 8);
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
        
        // Add level display
        if (document.getElementById('levelCount')) {
            document.getElementById('levelCount').textContent = this.level;
        }
        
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
        document.getElementById('gameOverTitle').textContent = `THUA CUỘC - ${reason}`;
        
        const highScore = localStorage.getItem('tankBattleHighScore') || 0;
        if (this.score > highScore) {
            localStorage.setItem('tankBattleHighScore', this.score);
        }
        
        clearInterval(this.gameTimer);
    }
    
    victory() {
        this.gameState = 'victory';
        this.addScore(this.timeLeft * 10); // Bonus time
        this.addScore(this.lives * 1000); // Bonus lives
        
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
        // Thắng khi timeout mà đại bàng vẫn tồn tại và còn mạng
        if (!this.map.isEagleDestroyed() && this.lives > 0) {
            this.victory();
        } else {
            this.gameOver('HẾT THỜI GIAN! - Time Up!');
        }
    }
    
    restart() {
        this.gameState = 'playing';
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.timeLeft = 180;
        this.enemiesDestroyed = 0;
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
        }, 500);
    }
}

// Start game
window.addEventListener('load', () => {
    const game = new Game();
});