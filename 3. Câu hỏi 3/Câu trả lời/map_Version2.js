class GameMap {
    constructor() {
        this.tileSize = 25;
        this.mapSize = 30; // 750 / 25 = 30 tiles
        this.tiles = [];
        this.baseProtected = false;
        this.baseProtectionTime = 0;
        
        this.initializeMap();
    }
    
    initializeMap() {
        // Khởi tạo map rỗng
        for (let y = 0; y < this.mapSize; y++) {
            this.tiles[y] = [];
            for (let x = 0; x < this.mapSize; x++) {
                this.tiles[y][x] = 0; // 0 = empty
            }
        }
        
        // Tạo bản đồ với các obstacle
        this.generateObstacles();
        this.createBase();
    }
    
    generateObstacles() {
        // Tạo tường gạch ngẫu nhiên
        for (let i = 0; i < 80; i++) {
            const x = Math.floor(Math.random() * (this.mapSize - 2)) + 1;
            const y = Math.floor(Math.random() * (this.mapSize - 8)) + 1; // Tránh vùng base
            
            // Tránh vùng spawn của player (bottom area)
            if (y > this.mapSize - 8 && x > this.mapSize/2 - 4 && x < this.mapSize/2 + 4) continue;
            
            // Tránh vùng spawn enemy (top corners)
            if (y < 5 && (x < 8 || x > this.mapSize - 8 || (x > this.mapSize/2 - 4 && x < this.mapSize/2 + 4))) continue;
            
            this.tiles[y][x] = 1; // brick wall
        }
        
        // Tạo tường thép
        for (let i = 0; i < 20; i++) {
            const x = Math.floor(Math.random() * (this.mapSize - 2)) + 1;
            const y = Math.floor(Math.random() * (this.mapSize - 8)) + 1;
            
            if (y > this.mapSize - 8 && x > this.mapSize/2 - 4 && x < this.mapSize/2 + 4) continue;
            if (y < 5 && (x < 8 || x > this.mapSize - 8 || (x > this.mapSize/2 - 4 && x < this.mapSize/2 + 4))) continue;
            
            this.tiles[y][x] = 2; // steel wall
        }
        
        // Tạo sông
        const riverY = Math.floor(this.mapSize / 2);
        for (let x = 5; x < this.mapSize - 5; x++) {
            this.tiles[riverY][x] = 3; // water
            if (Math.random() < 0.7) {
                this.tiles[riverY + 1][x] = 3;
            }
        }
        
        // Tạo bụi cây
        for (let i = 0; i < 15; i++) {
            const x = Math.floor(Math.random() * this.mapSize);
            const y = Math.floor(Math.random() * (this.mapSize - 8));
            
            if (y > this.mapSize - 8 && x > this.mapSize/2 - 4 && x < this.mapSize/2 + 4) continue;
            
            this.tiles[y][x] = 4; // bush
        }
    }
    
    createBase() {
        // Tạo căn cứ ở giữa bottom
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 2;
        
        // Base center (VUA)
        this.tiles[baseY][baseX] = 5; // base (king)
        
        // Clear area around base for player spawn
        for (let dx = -3; dx <= 3; dx++) {
            for (let dy = -3; dy <= 1; dy++) {
                const x = baseX + dx;
                const y = baseY + dy;
                if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                    if (this.tiles[y][x] !== 5) { // Don't clear the base itself
                        this.tiles[y][x] = 0; // clear area
                    }
                }
            }
        }
        
        // Base protection walls
        this.updateBaseProtection();
    }
    
    updateBaseProtection() {
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 2;
        
        const wallType = this.baseProtected ? 2 : 1; // steel if protected, brick if not
        
        // Tạo tường bảo vệ xung quanh base
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                if (dx === 0 && dy === 0) continue; // skip base center (king)
                
                const x = baseX + dx;
                const y = baseY + dy;
                
                if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                    this.tiles[y][x] = wallType;
                }
            }
        }
    }
    
    protectBase(duration = 10000) {
        this.baseProtected = true;
        this.baseProtectionTime = duration;
        this.updateBaseProtection();
    }
    
    update() {
        if (this.baseProtected) {
            this.baseProtectionTime -= 16;
            if (this.baseProtectionTime <= 0) {
                this.baseProtected = false;
                this.updateBaseProtection();
            }
        }
    }
    
    checkCollision(x, y, width, height) {
        const leftTile = Math.floor(x / this.tileSize);
        const rightTile = Math.floor((x + width - 1) / this.tileSize);
        const topTile = Math.floor(y / this.tileSize);
        const bottomTile = Math.floor((y + height - 1) / this.tileSize);
        
        for (let ty = topTile; ty <= bottomTile; ty++) {
            for (let tx = leftTile; tx <= rightTile; tx++) {
                if (tx < 0 || tx >= this.mapSize || ty < 0 || ty >= this.mapSize) {
                    return true;
                }
                
                const tile = this.tiles[ty][tx];
                // Collision with solid tiles (brick wall, steel wall, water, base)
                if (tile === 1 || tile === 2 || tile === 3 || tile === 5) {
                    return true;
                }
            }
        }
        
        return false;
    }
    
    bulletCollision(bullet) {
        const tileX = Math.floor(bullet.x / this.tileSize);
        const tileY = Math.floor(bullet.y / this.tileSize);
        
        if (tileX < 0 || tileX >= this.mapSize || tileY < 0 || tileY >= this.mapSize) {
            return false;
        }
        
        const tile = this.tiles[tileY][tileX];
        
        switch(tile) {
            case 1: // brick wall
                this.tiles[tileY][tileX] = 0; // destroy brick
                return true;
                
            case 2: // steel wall
                if (bullet.power >= 3) {
                    this.tiles[tileY][tileX] = 0; // destroy steel with power 3
                }
                return true;
                
            case 5: // base (VUA)
                this.tiles[tileY][tileX] = 6; // destroyed base (VUA chết)
                return 'king_destroyed';
                
            case 3: // water - bullets pass through
                return false;
                
            case 4: // bush - bullets pass through
                return false;
        }
        
        return false;
    }
    
    draw(ctx) {
        for (let y = 0; y < this.mapSize; y++) {
            for (let x = 0; x < this.mapSize; x++) {
                const tile = this.tiles[y][x];
                const drawX = x * this.tileSize;
                const drawY = y * this.tileSize;
                
                switch(tile) {
                    case 1: // brick wall
                        this.drawBrick(ctx, drawX, drawY);
                        break;
                    case 2: // steel wall
                        this.drawSteel(ctx, drawX, drawY);
                        break;
                    case 3: // water
                        this.drawWater(ctx, drawX, drawY);
                        break;
                    case 4: // bush
                        this.drawBush(ctx, drawX, drawY);
                        break;
                    case 5: // base (VUA)
                        this.drawKing(ctx, drawX, drawY);
                        break;
                    case 6: // destroyed base (VUA chết)
                        this.drawDeadKing(ctx, drawX, drawY);
                        break;
                }
            }
        }
    }
    
    drawBrick(ctx, x, y) {
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Brick pattern
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, this.tileSize, this.tileSize);
        
        ctx.beginPath();
        ctx.moveTo(x, y + this.tileSize/2);
        ctx.lineTo(x + this.tileSize, y + this.tileSize/2);
        ctx.moveTo(x + this.tileSize/2, y);
        ctx.lineTo(x + this.tileSize/2, y + this.tileSize/2);
        ctx.stroke();
    }
    
    drawSteel(ctx, x, y) {
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Steel pattern
        ctx.strokeStyle = '#808080';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, this.tileSize, this.tileSize);
        
        // Diagonal lines
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + this.tileSize, y + this.tileSize);
        ctx.moveTo(x + this.tileSize, y);
        ctx.lineTo(x, y + this.tileSize);
        ctx.stroke();
    }
    
    drawWater(ctx, x, y) {
        const time = Date.now() * 0.003;
        const blue = Math.floor(200 + 55 * Math.sin(time + x * 0.01));
        ctx.fillStyle = `rgb(0, 100, ${blue})`;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Wave effect
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        const waveY = y + this.tileSize/2 + 5 * Math.sin(time * 2 + x * 0.05);
        ctx.fillRect(x, waveY, this.tileSize, 3);
    }
    
    drawBush(ctx, x, y) {
        ctx.fillStyle = '#228B22';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Bush texture
        ctx.fillStyle = '#006400';
        for (let i = 0; i < 5; i++) {
            const px = x + Math.random() * this.tileSize;
            const py = y + Math.random() * this.tileSize;
            ctx.fillRect(px, py, 3, 3);
        }
    }
    
    drawKing(ctx, x, y) {
        // King background (VUA)
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // King crown
        ctx.fillStyle = '#FF6B35';
        ctx.fillRect(x + 3, y + 3, this.tileSize - 6, this.tileSize - 6);
        
        // Crown details
        ctx.fillStyle = '#FFD700';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('♔', x + this.tileSize/2, y + this.tileSize - 3);
        ctx.textAlign = 'left';
    }
    
    drawDeadKing(ctx, x, y) {
        // Dead king background
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Death symbol
        ctx.fillStyle = '#000000';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('💀', x + this.tileSize/2, y + this.tileSize - 3);
        ctx.textAlign = 'left';
    }
    
    isKingDestroyed() {
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 2;
        return this.tiles[baseY][baseX] === 6;
    }
}