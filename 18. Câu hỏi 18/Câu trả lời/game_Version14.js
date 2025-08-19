class Game {
    // ... (giữ nguyên constructor và các method khác) ...
    
    draw() {
        this.ctx.fillStyle = '#2d3436';
        this.ctx.fillRect(0, 0, 750, 750);
        
        if (this.gameState === 'loading') {
            this.drawLoadingScreen();
        } else if (this.gameState === 'start') {
            this.drawStartScreen();
        } else {
            // CORRECT DRAWING ORDER FOR HIDING EFFECT
            
            // 1. Draw map (except bushes)
            if (this.map) {
                this.map.draw(this.ctx);
            }
            
            // 2. Draw tanks (so they can be hidden by bushes)
            if (this.playerTank) {
                this.playerTank.draw(this.ctx);
            }
            
            for (let enemy of this.enemies) {
                enemy.draw(this.ctx);
            }
            
            // 3. Draw bullets (always visible)
            for (let bullet of this.bullets) {
                bullet.draw(this.ctx);
            }
            
            // 4. Draw power-ups
            for (let powerUp of this.powerUps) {
                powerUp.draw(this.ctx);
            }
            
            // 5. Draw particles (always on top)
            for (let particle of this.particles) {
                particle.draw(this.ctx);
            }
            
            // 6. FINALLY draw bushes (to hide tanks underneath)
            this.drawBushes();
        }
    }
    
    drawBushes() {
        if (!this.map) return;
        
        // Draw bushes LAST so they cover tanks (Tank 1990 authentic behavior)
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
    
    // ... (giữ nguyên các method khác)
}

// Start game
window.addEventListener('load', () => {
    const game = new Game();
});