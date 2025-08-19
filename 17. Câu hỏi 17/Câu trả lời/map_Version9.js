class GameMap {
    constructor(assetManager) {
        this.tileSize = 50;
        this.mapSize = 15;
        this.tiles = [];
        this.baseProtected = false;
        this.baseProtectionTime = 0;
        this.originalBaseWalls = [];
        this.assetManager = assetManager;
        
        this.initializeMap();
    }
    
    // ... (giữ nguyên các method khác) ...
    
    draw(ctx) {
        for (let y = 0; y < this.mapSize; y++) {
            for (let x = 0; x < this.mapSize; x++) {
                const tile = this.tiles[y][x];
                const drawX = x * this.tileSize;
                const drawY = y * this.tileSize;
                
                switch(tile) {
                    case 1:
                        this.drawBrick(ctx, drawX, drawY);
                        break;
                    case 2:
                        this.drawSteel(ctx, drawX, drawY);
                        break;
                    case 3:
                        this.drawWater(ctx, drawX, drawY);
                        break;
                    case 4:
                        this.drawBush(ctx, drawX, drawY);
                        break;
                    case 5:
                        this.drawEagle(ctx, drawX, drawY);
                        break;
                    case 6:
                        this.drawDeadEagle(ctx, drawX, drawY);
                        break;
                }
            }
        }
    }
    
    drawBrick(ctx, x, y) {
        const brickImg = this.assetManager.getImage('brick');
        if (brickImg) {
            // Vẽ ảnh brick trực tiếp
            ctx.drawImage(brickImg, x, y, this.tileSize, this.tileSize);
        } else {
            // Fallback nếu chưa load được ảnh
            ctx.fillStyle = '#D08030';
            ctx.fillRect(x, y, this.tileSize, this.tileSize);
        }
    }
    
    drawSteel(ctx, x, y) {
        const steelImg = this.assetManager.getImage('steel');
        if (steelImg) {
            ctx.drawImage(steelImg, x, y, this.tileSize, this.tileSize);
        } else {
            ctx.fillStyle = '#808080';
            ctx.fillRect(x, y, this.tileSize, this.tileSize);
        }
    }
    
    drawBush(ctx, x, y) {
        const bushImg = this.assetManager.getImage('bush');
        if (bushImg) {
            ctx.drawImage(bushImg, x, y, this.tileSize, this.tileSize);
        } else {
            ctx.fillStyle = '#68B030';
            ctx.fillRect(x, y, this.tileSize, this.tileSize);
        }
    }
    
    drawEagle(ctx, x, y) {
        const eagleImg = this.assetManager.getImage('eagle');
        if (eagleImg) {
            // Background vàng
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(x, y, this.tileSize, this.tileSize);
            
            // Vẽ eagle với glow effect
            ctx.save();
            ctx.shadowColor = '#FFD700';
            ctx.shadowBlur = 10;
            ctx.drawImage(eagleImg, x, y, this.tileSize, this.tileSize);
            ctx.restore();
            
            // Border
            ctx.strokeStyle = '#FF6B35';
            ctx.lineWidth = 3;
            ctx.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
        } else {
            // Fallback
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(x, y, this.tileSize, this.tileSize);
            ctx.fillStyle = '#8B4513';
            ctx.font = '24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('🦅', x + this.tileSize/2, y + this.tileSize - 10);
            ctx.textAlign = 'left';
        }
    }
    
    drawDeadEagle(ctx, x, y) {
        // Background đỏ đậm
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Vẽ eagle bị phá hủy (có thể tạo thêm ảnh dead_eagle.png)
        const eagleImg = this.assetManager.getImage('eagle');
        if (eagleImg) {
            // Vẽ eagle với effect nổ
            ctx.save();
            ctx.globalAlpha = 0.5;
            ctx.filter = 'sepia(100%) hue-rotate(0deg) saturate(200%)';
            ctx.drawImage(eagleImg, x, y, this.tileSize, this.tileSize);
            ctx.restore();
        }
        
        // Hiệu ứng nổ
        ctx.fillStyle = '#000000';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('💥', x + this.tileSize/2, y + this.tileSize - 15);
        ctx.textAlign = 'left';
        
        // Smoke particles
        for (let i = 0; i < 6; i++) {
            ctx.fillStyle = `rgba(100, 100, 100, ${0.3 + Math.random() * 0.4})`;
            const smokeX = x + Math.random() * this.tileSize;
            const smokeY = y + Math.random() * this.tileSize;
            ctx.fillRect(smokeX, smokeY, 4, 4);
        }
    }
    
    drawWater(ctx, x, y) {
        // Có thể tạo thêm water.png hoặc dùng animation
        const time = Date.now() * 0.003;
        
        // Base water
        const blue1 = Math.floor(180 + 75 * Math.sin(time + x * 0.01));
        const blue2 = Math.floor(120 + 60 * Math.sin(time + y * 0.015));
        ctx.fillStyle = `rgb(30, ${Math.floor((blue1 + blue2) / 6)}, ${Math.floor((blue1 + blue2) / 2)})`;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Wave animation
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        for (let i = 0; i < 3; i++) {
            const waveOffset = 6 * Math.sin(time * (1.5 + i * 0.5) + x * 0.05 + y * 0.03);
            const waveY = y + (this.tileSize / 4) * (i + 1) + waveOffset;
            ctx.fillRect(x, waveY, this.tileSize, 2);
        }
    }
    
    // ... (giữ nguyên các method khác)
}