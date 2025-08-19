// Thêm method để check tank có bị ẩn không
class Tank {
    // ... (giữ nguyên các method khác) ...
    
    draw(ctx) {
        if (!this.active) return;
        
        ctx.save();
        
        // Hiệu ứng nhấp nháy khi invulnerable
        if (this.invulnerable) {
            ctx.globalAlpha = 0.5 + 0.5 * Math.sin(Date.now() * 0.015);
        }
        
        if (this.isPlayer) {
            this.drawPlayerTank(ctx);
        } else {
            this.drawEnemyTank(ctx);
        }
        
        // Draw health bar for player (only if not completely hidden)
        if (this.isPlayer) {
            this.drawHealthBar(ctx);
        }
        
        ctx.restore();
    }
    
    // Check if tank is hidden by bush
    isHiddenByBush(gameMap) {
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2;
        
        // Check multiple points of the tank
        const checkPoints = [
            {x: this.x + 5, y: this.y + 5}, // Top-left
            {x: this.x + this.size - 5, y: this.y + 5}, // Top-right  
            {x: this.x + 5, y: this.y + this.size - 5}, // Bottom-left
            {x: this.x + this.size - 5, y: this.y + this.size - 5}, // Bottom-right
            {x: centerX, y: centerY} // Center
        ];
        
        // If majority of points are in bush, tank is hidden
        let hiddenPoints = 0;
        for (let point of checkPoints) {
            if (gameMap.isCoveredByBush(point.x, point.y)) {
                hiddenPoints++;
            }
        }
        
        return hiddenPoints >= 3; // 3 out of 5 points in bush = hidden
    }
    
    // ... (giữ nguyên các method khác)
}