class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.soundManager = new SoundManager();
        
        // Game state
        this.gameState = 'start';
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.timeLeft = 180;
        this.totalEnemies = 20;
        this.enemiesDestroyed = 0;
        
        // Game objects
        this.map = null;
        this.playerTank = null;
        this.enemies = [];
        this.bullets = [];
        this.powerUps = [];
        this.particles = [];
        
        // Enemy spawning
        this.maxEnemiesOnScreen = 4;
        this.basicTanksRemaining = 10;
        this.armoredTanksRemaining = 10;
        
        // Power-up spawning
        this.starSpawned = 0;
        this.shovelSpawned = 0;
        this.nextStarTime = 0;
        this.nextShovelTime = 0;
        
        // Input handling - FIXED
        this.keys = {};
        this.keyPressed = {}; // Track key press events separately
        this.setupEventListeners();
        
        // UI elements
        this.livesElement = document.getElementById('livesCount');
        this.scoreElement = document.getElementById('scoreCount');
        this.enemiesElement = document.getElementById('enemiesCount');
        this.timerElement = document.getElementById('timeCount');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        this.pauseScreen = document.getElementById('pauseScreen');
        this.startScreen = document.getElementById('startScreen');
        this.finalScoreElement = document.getElementById('finalScore');
        this.restartBtn = document.getElementById('restartBtn');
        this.startBtn = document.getElementById('startBtn');
        
        this.restartBtn.addEventListener('click', () => this.restart());
        this.startBtn.addEventListener('click', () => this.startGame());
        
        this.gameTimer = null;
        this.lastTime = 0;
        this.gameLoop();
        
        console.log('Tank Battle Game initialized - waiting for start!');
        this.showStartScreen();
    }
    
    showStartScreen() {
        this.startScreen.classList.remove('hidden');
        this.gameOverScreen.classList.add('hidden');
        this.pauseScreen.classList.add('hidden');
    }
    
    startGame() {
        this.gameState = 'playing';
        this.startScreen.classList.add('hidden');
        
        this.map = new GameMap();
        this.playerTank = new Tank(375, 550, true);
        this.enemies = [];
        this.bullets = [];
        this.powerUps = [];
        this.particles = [];
        
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.timeLeft = 180;
        this.enemiesDestroyed = 0;
        this.basicTanksRemaining = 10;
        this.armoredTanksRemaining = 10;
        
        this.starSpawned = 0;
        this.shovelSpawned = 0;
        this.nextStarTime = Date.now() + Math.random() * 30000 + 10000;
        this.nextShovelTime = Date.now() + Math.random() * 45000 + 15000;
        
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
        }, 1000);
        
        console.log('Game Started!');
    }
    
    setupEventListeners() {
        // FIXED: Completely rewrite event handling
        this.canvas.setAttribute('tabindex', '0');
        this.canvas.focus();
        
        // Single keydown handler
        const handleKeyDown = (e) => {
            console.log('Key pressed:', e.code, e.key, 'Game state:', this.gameState);
            
            // Prevent default for all game keys
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'KeyP'].includes(e.code) || 
                e.key.toLowerCase() === 'p') {
                e.preventDefault();
                e.stopPropagation();
            }
            
            // Set key state for movement
            this.keys[e.code] = true;
            
            // Handle single-press actions
            if (!this.keyPressed[e.code]) {
                this.keyPressed[e.code] = true;
                
                // PAUSE LOGIC - Multiple ways to detect P
                const isPauseKey = e.code === 'KeyP' || 
                                 e.key === 'p' || 
                                 e.key === 'P' ||
                                 e.key.toLowerCase() === 'p';
                
                if (isPauseKey && (this.gameState === 'playing' || this.gameState === 'paused')) {
                    console.log('PAUSE key detected! Current state:', this.gameState);
                    this.togglePause();
                    return;
                }
                
                // Start game
                if (this.gameState === 'start' && (e.code === 'Enter' || e.code === 'Space')) {
                    this.startGame();
                    return;
                }
                
                // Restart game
                if (this.gameState === 'gameOver' && e.code === 'Space') {
                    this.restart();
                    return;
                }
            }
        };
        
        const handleKeyUp = (e) => {
            // Prevent default for game keys
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter', 'KeyP'].includes(e.code) || 
                e.key.toLowerCase() === 'p') {
                e.preventDefault();
                e.stopPropagation();
            }
            
            this.keys[e.code] = false;
            this.keyPressed[e.code] = false;
        };
        
        // Remove all existing event listeners first
        document.removeEventListener('keydown', handleKeyDown);
        document.removeEventListener('keyup', handleKeyUp);
        this.canvas.removeEventListener('keydown', handleKeyDown);
        this.canvas.removeEventListener('keyup', handleKeyUp);
        
        // Add new event listeners
        document.addEventListener('keydown', handleKeyDown, true); // Use capture
        document.addEventListener('keyup', handleKeyUp, true);
        this.canvas.addEventListener('keydown', handleKeyDown, true);
        this.canvas.addEventListener('keyup', handleKeyUp, true);
        
        // Focus management
        this.canvas.addEventListener('click', () => {
            this.canvas.focus();
            console.log('Canvas focused');
        });
        
        // Prevent page scrolling
        window.addEventListener('keydown', (e) => {
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
                e.preventDefault();
            }
        }, true);
        
        console.log('Event listeners set up');
    }
    
    gameLoop(currentTime = 0) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;
        
        if (this.gameState === 'playing') {
            this.update(deltaTime);
        }
        
        this.draw();
        
        if (this.gameState !== 'start') {
            this.updateUI();
        }
        
        requestAnimationFrame((time) => this.gameLoop(time));
    }
    
    update(deltaTime) {
        this.handleInput();
        this.map.update();
        this.playerTank.update(this.map, null, this.enemies, this.bullets);
        
        this.checkTankCollisions();
        
        let enemyKilled = false;
        for (let i = this.enemies.length - 1; i >= 0; i--) {
            const enemy = this.enemies[i];
            enemy.update(this.map, this.playerTank, this.enemies, this.bullets);
            
            if (Math.random() < 0.008) {
                const bullet = enemy.shoot();
                if (bullet) {
                    this.bullets.push(bullet);
                    this.soundManager.playSound('shoot');
                }
            }
            
            if (!enemy.active) {
                this.enemies.splice(i, 1);
                this.enemiesDestroyed++;
                this.addScore(enemy.tankType === 'armored' ? 200 : 100);
                this.soundManager.playSound('explosion');
                this.createExplosion(enemy.x + enemy.size/2, enemy.y + enemy.size/2);
                enemyKilled = true;
            }
        }
        
        if (enemyKilled || this.enemies.length < this.maxEnemiesOnScreen) {
            if (this.basicTanksRemaining > 0 || this.armoredTanksRemaining > 0) {
                this.spawnEnemies();
            }
        }
        
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            bullet.update();
            
            if (!bullet.active) {
                this.bullets.splice(i, 1);
                continue;
            }
            
            const mapHit = this.map.bulletCollision(bullet);
            if (mapHit) {
                bullet.active = false;
                if (mapHit === 'eagle_destroyed') {
                    this.gameOver('ĐẠI BÀNG BỊ PHÁ HỦY! - Eagle Destroyed!');
                }
                this.soundManager.playSound('hit');
                continue;
            }
            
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
                            this.playerTank.x = 375;
                            this.playerTank.y = 550;
                            this.soundManager.playSound('hit');
                        }
                    } else {
                        this.soundManager.playSound('hit');
                    }
                }
            }
        }
        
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
        
        this.spawnPowerUps();
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const particle = this.particles[i];
            particle.update();
            if (!particle.active) {
                this.particles.splice(i, 1);
            }
        }
        
        if (this.enemiesDestroyed >= this.totalEnemies && this.enemies.length === 0) {
            this.victory();
        }
    }
    
    checkTankCollisions() {
        for (let enemy of this.enemies) {
            if (this.checkCollision(this.playerTank.getBounds(), enemy.getBounds())) {
                this.soundManager.playSound('explosion');
                this.createExplosion(this.playerTank.x + this.playerTank.size/2, this.playerTank.y + this.playerTank.size/2);
                
                this.lives--;
                if (this.lives <= 0) {
                    this.gameOver('VA CHẠM VỚI TANK ĐỊCH! - Tank Collision!');
                } else {
                    this.playerTank.x = 375;
                    this.playerTank.y = 550;
                    this.playerTank.armor = this.playerTank.maxArmor;
                    this.playerTank.invulnerable = true;
                    this.playerTank.invulnerabilityTime = 2000;
                }
                break;
            }
        }
        
        for (let i = 0; i < this.enemies.length; i++) {
            for (let j = i + 1; j < this.enemies.length; j++) {
                const enemy1 = this.enemies[i];
                const enemy2 = this.enemies[j];
                
                if (this.checkCollision(enemy1.getBounds(), enemy2.getBounds())) {
                    const dx = enemy1.x - enemy2.x;
                    const dy = enemy1.y - enemy2.y;
                    const distance = Math.sqrt(dx * dx + dy * dy);
                    
                    if (distance < enemy1.size) {
                        const pushDistance = (enemy1.size - distance) / 2;
                        const pushX = (dx / distance) * pushDistance;
                        const pushY = (dy / distance) * pushDistance;
                        
                        enemy1.x += pushX;
                        enemy1.y += pushY;
                        enemy2.x -= pushX;
                        enemy2.y -= pushY;
                        
                        enemy1.x = Math.max(0, Math.min(750 - enemy1.size, enemy1.x));
                        enemy1.y = Math.max(0, Math.min(750 - enemy1.size, enemy1.y));
                        enemy2.x = Math.max(0, Math.min(750 - enemy2.size, enemy2.x));
                        enemy2.y = Math.max(0, Math.min(750 - enemy2.size, enemy2.y));
                    }
                }
            }
        }
    }
    
    handleInput() {
        if (this.gameState !== 'playing') return;
        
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
    
    togglePause() {
        console.log('Toggle pause called. Current state:', this.gameState);
        
        if (this.gameState === 'playing') {
            this.gameState = 'paused';
            this.pauseScreen.classList.remove('hidden');
            console.log('Game paused');
        } else if (this.gameState === 'paused') {
            this.gameState = 'playing';
            this.pauseScreen.classList.add('hidden');
            console.log('Game resumed');
        }
    }
    
    spawnEnemies() {
        if (this.enemies.length >= this.maxEnemiesOnScreen) return;
        if (this.basicTanksRemaining <= 0 && this.armoredTanksRemaining <= 0) return;
        
        const spawnPositions = [
            {x: 2, y: 2},
            {x: 7, y: 2},
            {x: 12, y: 2}
        ];
        
        for (let pos of spawnPositions) {
            if (this.enemies.length >= this.maxEnemiesOnScreen) break;
            if (this.basicTanksRemaining <= 0 && this.armoredTanksRemaining <= 0) break;
            
            const pixelX = pos.x * this.map.tileSize;
            const pixelY = pos.y * this.map.tileSize;
            
            let canSpawn = true;
            for (let enemy of this.enemies) {
                if (Math.abs(enemy.x - pixelX) < 100 && Math.abs(enemy.y - pixelY) < 100) {
                    canSpawn = false;
                    break;
                }
            }
            
            if (canSpawn && this.map.isAreaClearForTank(pos.x, pos.y, 2)) {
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
                
                const enemy = new Tank(pixelX, pixelY, false, tankType);
                this.enemies.push(enemy);
                console.log(`Enemy spawned: ${tankType} at (${pixelX}, ${pixelY})`);
                break;
            }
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
            x = Math.random() * (750 - 100) + 50;
            y = Math.random() * (750 - 150) + 50;
            attempts++;
        } while (this.map.checkCollision(x, y, 50, 50) && attempts < 50);
        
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
            this.map.protectBase(20000);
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
        this.ctx.fillStyle = '#2d3436';
        this.ctx.fillRect(0, 0, 750, 750);
        
        if (this.gameState === 'start') {
            this.drawStartScreen();
        } else {
            if (this.map) {
                this.map.draw(this.ctx);
            }
            
            if (this.playerTank) {
                this.playerTank.draw(this.ctx);
            }
            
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
            
            this.drawBushes();
        }
    }
    
    drawStartScreen() {
        const time = Date.now() * 0.001;
        
        const gradient = this.ctx.createLinearGradient(0, 0, 750, 750);
        gradient.addColorStop(0, '#1a1a2e');
        gradient.addColorStop(0.5, '#16213e');
        gradient.addColorStop(1, '#0f3460');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, 750, 750);
        
        for (let i = 0; i < 50; i++) {
            const x = (i * 37) % 750;
            const y = (i * 73) % 750;
            const opacity = 0.3 + 0.7 * Math.sin(time + i * 0.5);
            
            this.ctx.fillStyle = `rgba(255, 255, 255, ${opacity})`;
            this.ctx.fillRect(x, y, 2, 2);
        }
        
        this.ctx.fillStyle = '#ffd700';
        this.ctx.font = 'bold 48px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.shadowColor = '#ff6b35';
        this.ctx.shadowBlur = 15;
        this.ctx.fillText('TANK BATTLE', 375, 200);
        
        this.ctx.fillStyle = '#4ecdc4';
        this.ctx.font = 'bold 24px Arial';
        this.ctx.fillText('Classic 1990', 375, 240);
        
        const tankX = 300 + 150 * Math.sin(time * 0.5);
        const tankY = 350;
        
        this.ctx.fillStyle = '#4ecdc4';
        this.ctx.fillRect(tankX, tankY, 50, 50);
        
        this.ctx.fillStyle = '#2d3436';
        this.ctx.fillRect(tankX + 23, tankY - 15, 4, 20);
        
        this.ctx.shadowBlur = 0;
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '20px Arial';
        this.ctx.fillText('Press ENTER or SPACE to Start', 375, 500);
        
        this.ctx.font = '16px Arial';
        this.ctx.fillText('Arrow Keys: Move • Space: Shoot • P: Pause', 375, 540);
        
        const blinkOpacity = 0.3 + 0.7 * Math.sin(time * 3);
        this.ctx.fillStyle = `rgba(255, 215, 0, ${blinkOpacity})`;
        this.ctx.font = 'bold 24px Arial';
        this.ctx.fillText('>> PRESS START <<', 375, 600);
        
        this.ctx.textAlign = 'left';
    }
    
    drawBushes() {
        if (!this.map) return;
        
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
        if (this.livesElement) this.livesElement.textContent = this.lives;
        if (this.scoreElement) this.scoreElement.textContent = this.score;
        if (this.enemiesElement) this.enemiesElement.textContent = this.basicTanksRemaining + this.armoredTanksRemaining;
        if (this.timerElement) this.timerElement.textContent = this.timeLeft;
        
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
    
    gameOver(reason) {
        this.gameState = 'gameOver';
        this.gameOverScreen.classList.remove('hidden');
        this.finalScoreElement.textContent = `Final Score: ${this.score}`;
        document.getElementById('gameOverTitle').textContent = `THUA CUỘC - ${reason}`;
        
        const highScore = localStorage.getItem('tankBattleHighScore') || 0;
        if (this.score > highScore) {
            localStorage.setItem('tankBattleHighScore', this.score);
        }
        
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
            this.gameTimer = null;
        }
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
        
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
            this.gameTimer = null;
        }
    }
    
    checkVictoryCondition() {
        if (this.map && !this.map.isEagleDestroyed() && this.lives > 0) {
            this.victory();
        } else {
            this.gameOver('HẾT THỜI GIAN! - Time Up!');
        }
    }
    
    restart() {
        this.gameState = 'start';
        this.showStartScreen();
        
        if (this.gameTimer) {
            clearInterval(this.gameTimer);
            this.gameTimer = null;
        }
        
        this.map = null;
        this.playerTank = null;
        this.enemies = [];
        this.bullets = [];
        this.powerUps = [];
        this.particles = [];
        
        // Clear key states
        this.keys = {};
        this.keyPressed = {};
        
        console.log('Game reset to start screen');
    }
}

window.addEventListener('load', () => {
    const game = new Game();
});