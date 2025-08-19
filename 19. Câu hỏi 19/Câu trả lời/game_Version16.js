class Game {
    // ... (giữ nguyên các method khác) ...
    
    draw() {
        this.ctx.fillStyle = '#2d3436';
        this.ctx.fillRect(0, 0, 750, 750);
        
        if (this.gameState === 'loading') {
            this.drawLoadingScreen();
        } else if (this.gameState === 'start') {
            this.drawStartScreen();
        } else {
            // PERFECT HIDING SYSTEM - Tank 1990 Style
            
            // 1. Draw map background (everything except bushes)
            if (this.map) {
                this.map.draw(this.ctx);
            }
            
            // 2. Draw tanks BEFORE bushes (so they can be hidden)
            if (this.playerTank) {
                this.playerTank.draw(this.ctx);
            }
            
            for (let enemy of this.enemies) {
                enemy.draw(this.ctx);
            }
            
            // 3. Draw bullets (always visible - fly over bushes)
            for (let bullet of this.bullets) {
                bullet.draw(this.ctx);
            }
            
            // 4. Draw power-ups (usually visible)
            for (let powerUp of this.powerUps) {
                powerUp.draw(this.ctx);
            }
            
            // 5. Draw particles (explosions always visible)
            for (let particle of this.particles) {
                particle.draw(this.ctx);
            }
            
            // 6. CRITICAL: Draw bushes LAST to hide everything underneath
            this.drawBushesWithHidingEffect();
            
            // 7. Optional: Draw bush debugging info
            if (this.debugMode) {
                this.drawBushDebugInfo();
            }
        }
    }
    
    drawBushesWithHidingEffect() {
        if (!this.map) return;
        
        // Draw all bushes with advanced hiding capability
        for (let y = 0; y < this.map.mapSize; y++) {
            for (let x = 0; x < this.map.mapSize; x++) {
                if (this.map.tiles[y][x] === 4) {
                    const drawX = x * this.map.tileSize;
                    const drawY = y * this.map.tileSize;
                    
                    // Draw bush with perfect hiding capability
                    this.map.drawBush(this.ctx, drawX, drawY);
                }
            }
        }
    }
    
    // Optional debug method
    drawBushDebugInfo() {
        if (!this.playerTank || !this.map) return;
        
        // Show if player is hidden
        if (this.playerTank.isHiddenByBush(this.map)) {
            this.ctx.fillStyle = 'rgba(0, 255, 0, 0.5)';
            this.ctx.font = '16px Arial';
            this.ctx.fillText('HIDDEN IN BUSH', 10, 30);
        }
        
        // Show bush tiles
        this.ctx.strokeStyle = 'rgba(255, 0, 0, 0.3)';
        this.ctx.lineWidth = 1;
        
        for (let y = 0; y < this.map.mapSize; y++) {
            for (let x = 0; x < this.map.mapSize; x++) {
                if (this.map.tiles[y][x] === 4) {
                    const drawX = x * this.map.tileSize;
                    const drawY = y * this.map.tileSize;
                    this.ctx.strokeRect(drawX, drawY, this.map.tileSize, this.map.tileSize);
                }
            }
        }
    }
    
    // Toggle debug mode with D key
    setupEventListeners() {
        // ... (existing event listeners) ...
        
        const handleKeyDown = (e) => {
            // ... (existing key handling) ...
            
            // Debug mode toggle
            if (e.code === 'KeyD') {
                this.debugMode = !this.debugMode;
                console.log('Debug mode:', this.debugMode);
            }
        };
        
        // ... (rest of event listener setup)
    }
    
    // ... (giữ nguyên các method khác)
}

// Start game
window.addEventListener('load', () => {
    const game = new Game();
});