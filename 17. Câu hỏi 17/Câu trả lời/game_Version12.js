class Game {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.soundManager = new SoundManager();
        
        // Asset manager
        this.assetManager = new AssetManager();
        this.assetsLoaded = false;
        
        // Game state
        this.gameState = 'loading'; // 'loading' -> 'start' -> 'playing'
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
        
        // Input handling
        this.keys = {};
        this.keyPressed = {};
        this.setupEventListeners();
        
        // UI elements
        this.livesElement = document.getElementById('livesCount');
        this.scoreElement = document.getElementById('scoreCount');
        this.enemiesElement = document.getElementById('enemiesCount');
        this.timerElement = document.getElementById('timeCount');
        this.gameOverScreen = document.getElementById('gameOverScreen');
        this.pauseScreen = document.getElementById('pauseScreen');
        this.startScreen = document.getElementById('startScreen');
        this.loadingScreen = document.getElementById('loadingScreen');
        this.finalScoreElement = document.getElementById('finalScore');
        this.restartBtn = document.getElementById('restartBtn');
        this.startBtn = document.getElementById('startBtn');
        
        this.restartBtn.addEventListener('click', () => this.restart());
        this.startBtn.addEventListener('click', () => this.startGame());
        
        this.gameTimer = null;
        this.lastTime = 0;
        
        // Start loading assets
        this.initGame();
    }
    
    async initGame() {
        console.log('Initializing Tank Battle Game...');
        
        // Show loading screen
        this.showLoadingScreen();
        this.gameLoop();
        
        // Load assets
        const assetsLoaded = await this.assetManager.loadAssets();
        
        if (assetsLoaded) {
            this.assetsLoaded = true;
            this.gameState = 'start';
            this.showStartScreen();
        } else {
            console.error('Failed to load assets, using fallbacks');
            this.assetsLoaded = true;
            this.gameState = 'start';
            this.showStartScreen();
        }
    }
    
    showLoadingScreen() {
        this.loadingScreen.classList.remove('hidden');
        this.startScreen.classList.add('hidden');
        this.gameOverScreen.classList.add('hidden');
        this.pauseScreen.classList.add('hidden');
    }
    
    showStartScreen() {
        this.loadingScreen.classList.add('hidden');
        this.startScreen.classList.remove('hidden');
        this.gameOverScreen.classList.add('hidden');
        this.pauseScreen.classList.add('hidden');
    }
    
    startGame() {
        if (!this.assetsLoaded) {
            console.log('Assets still loading...');
            return;
        }
        
        this.gameState = 'playing';
        this.startScreen.classList.add('hidden');
        
        // Pass asset manager to map
        this.map = new GameMap(this.assetManager);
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
    
    draw() {
        this.ctx.fillStyle = '#2d3436';
        this.ctx.fillRect(0, 0, 750, 750);
        
        if (this.gameState === 'loading') {
            this.drawLoadingScreen();
        } else if (this.gameState === 'start') {
            this.drawStartScreen();
        } else {
            // Draw game objects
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
    
    drawLoadingScreen() {
        // Gradient background
        const gradient = this.ctx.createLinearGradient(0, 0, 750, 750);
        gradient.addColorStop(0, '#1a1a2e');
        gradient.addColorStop(1, '#16213e');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, 750, 750);
        
        // Loading title
        this.ctx.fillStyle = '#ffd700';
        this.ctx.font = 'bold 36px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.fillText('LOADING ASSETS...', 375, 300);
        
        // Progress bar
        const barWidth = 400;
        const barHeight = 20;
        const barX = 375 - barWidth/2;
        const barY = 350;
        
        // Background
        this.ctx.fillStyle = '#2d3436';
        this.ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // Progress
        const progress = this.assetManager.getLoadProgress();
        this.ctx.fillStyle = '#00b894';
        this.ctx.fillRect(barX, barY, (barWidth * progress) / 100, barHeight);
        
        // Border
        this.ctx.strokeStyle = '#ffd700';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(barX, barY, barWidth, barHeight);
        
        // Progress text
        this.ctx.fillStyle = '#ffffff';
        this.ctx.font = '16px Arial';
        this.ctx.fillText(`${Math.round(progress)}%`, 375, 390);
        
        this.ctx.textAlign = 'left';
    }
    
    // ... (giữ nguyên các method khác)
}

// Start game
window.addEventListener('load', () => {
    const game = new Game();
});