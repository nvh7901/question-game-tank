class GameMap {
    constructor() {
        this.tileSize = 50; // Tăng kích thước tile để map 15x15 vừa canvas 750x750
        this.mapSize = 15; // Đúng theo specs: 15x15
        this.tiles = [];
        this.baseProtected = false;
        this.baseProtectionTime = 0;
        this.originalBaseWalls = []; // Lưu trạng thái tường gốc để restore
        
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
        
        this.generateObstacles();
        this.createBase();
    }
    
    generateObstacles() {
        // Tạo tường gạch ngẫu nhiên (ít hơn vì map nhỏ)
        for (let i = 0; i < 30; i++) {
            const x = Math.floor(Math.random() * (this.mapSize - 4)) + 2;
            const y = Math.floor(Math.random() * (this.mapSize - 6)) + 2;
            
            // Tránh vùng player (bottom center)
            if (y > this.mapSize - 5 && x > this.mapSize/2 - 3 && x < this.mapSize/2 + 3) continue;
            
            // Tránh vùng enemy spawn (top)
            if (y < 3 && (x < 4 || x > this.mapSize - 4 || (x > this.mapSize/2 - 3 && x < this.mapSize/2 + 3))) continue;
            
            this.tiles[y][x] = 1; // brick wall
        }
        
        // Tạo tường thép
        for (let i = 0; i < 10; i++) {
            const x = Math.floor(Math.random() * (this.mapSize - 4)) + 2;
            const y = Math.floor(Math.random() * (this.mapSize - 6)) + 2;
            
            if (y > this.mapSize - 5 && x > this.mapSize/2 - 3 && x < this.mapSize/2 + 3) continue;
            if (y < 3 && (x < 4 || x > this.mapSize - 4 || (x > this.mapSize/2 - 3 && x < this.mapSize/2 + 3))) continue;
            
            this.tiles[y][x] = 2; // steel wall
        }
        
        // Tạo sông
        const riverY = Math.floor(this.mapSize / 2);
        for (let x = 3; x < this.mapSize - 3; x++) {
            this.tiles[riverY][x] = 3; // water
        }
        
        // Tạo bụi cây
        for (let i = 0; i < 8; i++) {
            const x = Math.floor(Math.random() * this.mapSize);
            const y = Math.floor(Math.random() * (this.mapSize - 5));
            
            if (y > this.mapSize - 5 && x > this.mapSize/2 - 3 && x < this.mapSize/2 + 3) continue;
            
            this.tiles[y][x] = 4; // bush
        }
    }
    
    createBase() {
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;
        
        // ĐẠI BÀNG (Eagle Base)
        this.tiles[baseY][baseX] = 5;
        
        // Clear area around base
        for (let dx = -3; dx <= 3; dx++) {
            for (let dy = -3; dy <= 1; dy++) {
                const x = baseX + dx;
                const y = baseY + dy;
                if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                    if (this.tiles[y][x] !== 5) {
                        this.tiles[y][x] = 0;
                    }
                }
            }
        }
        
        // Tạo tường bảo vệ 2 lớp gạch theo specs
        this.createBaseWalls();
        this.saveOriginalBaseWalls();
    }
    
    createBaseWalls() {
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;
        
        const wallType = this.baseProtected ? 2 : 1; // steel if protected, brick if not
        
        // Tường bảo vệ xung quanh đại bàng
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                if (dx === 0 && dy === 0) continue; // skip eagle center
                
                const x = baseX + dx;
                const y = baseY + dy;
                
                if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                    this.tiles[y][x] = wallType;
                }
            }
        }
        
        // Lớp tường thứ 2 (specs yêu cầu 2 lớp)
        const secondLayerPositions = [
            {x: baseX-2, y: baseY-1}, {x: baseX-2, y: baseY}, {x: baseX-2, y: baseY+1},
            {x: baseX+2, y: baseY-1}, {x: baseX+2, y: baseY}, {x: baseX+2, y: baseY+1},
            {x: baseX-1, y: baseY-2}, {x: baseX, y: baseY-2}, {x: baseX+1, y: baseY-2}
        ];
        
        for (let pos of secondLayerPositions) {
            if (pos.x >= 0 && pos.x < this.mapSize && pos.y >= 0 && pos.y < this.mapSize) {
                if (this.tiles[pos.y][pos.x] === 0) { // only if empty
                    this.tiles[pos.y][pos.x] = wallType;
                }
            }
        }
    }
    
    saveOriginalBaseWalls() {
        // Lưu trạng thái tường gốc để restore khi hết shovel
        this.originalBaseWalls = [];
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;
        
        for (let dx = -2; dx <= 2; dx++) {
            for (let dy = -2; dy <= 1; dy++) {
                const x = baseX + dx;
                const y = baseY + dy;
                
                if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                    this.originalBaseWalls.push({
                        x: x,
                        y: y,
                        type: this.tiles[y][x]
                    });
                }
            }
        }
    }
    
    protectBase(duration = 20000) { // 20 giây theo specs
        this.baseProtected = true;
        this.baseProtectionTime = duration;
        
        // Biến tường thành thép và tự lành
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;
        
        for (let dx = -2; dx <= 2; dx++) {
            for (let dy = -2; dy <= 1; dy++) {
                if (dx === 0 && dy === 0 && dx === 0 && dy === 0) continue;
                
                const x = baseX + dx;
                const y = baseY + dy;
                
                if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                    // Tự lành tường (restore từ original)
                    const original = this.originalBaseWalls.find(w => w.x === x && w.y === y);
                    if (original && (original.type === 1 || original.type === 2)) {
                        this.tiles[y][x] = 2; // biến thành steel
                    }
                }
            }
        }
    }
    
    update() {
        if (this.baseProtected) {
            this.baseProtectionTime -= 16;
            if (this.baseProtectionTime <= 0) {
                this.baseProtected = false;
                this.restoreBaseWalls();
            }
        }
    }
    
    restoreBaseWalls() {
        // Restore về tường gạch 2 lớp khi hết shovel
        for (let wall of this.originalBaseWalls) {
            if (wall.type === 1 || wall.type === 2) {
                this.tiles[wall.y][wall.x] = 1; // về gạch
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
                this.tiles[tileY][tileX] = 0;
                return true;
                
            case 2: // steel wall
                if (bullet.power >= 3) {
                    this.tiles[tileY][tileX] = 0;
                }
                return true;
                
            case 5: // eagle base
                this.tiles[tileY][tileX] = 6; // destroyed eagle
                return 'eagle_destroyed';
                
            case 3: // water
                return false;
                
            case 4: // bush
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
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, this.tileSize, this.tileSize);
        
        // Brick pattern
        const brickW = this.tileSize / 4;
        const brickH = this.tileSize / 4;
        for (let by = 0; by < 4; by++) {
            for (let bx = 0; bx < 4; bx++) {
                ctx.strokeRect(x + bx * brickW, y + by * brickH, brickW, brickH);
            }
        }
    }
    
    drawSteel(ctx, x, y) {
        ctx.fillStyle = '#C0C0C0';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        ctx.strokeStyle = '#808080';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, this.tileSize, this.tileSize);
        
        // Steel pattern
        ctx.strokeStyle = '#606060';
        ctx.lineWidth = 1;
        for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(x + i * this.tileSize/4, y);
            ctx.lineTo(x + i * this.tileSize/4, y + this.tileSize);
            ctx.moveTo(x, y + i * this.tileSize/4);
            ctx.lineTo(x + this.tileSize, y + i * this.tileSize/4);
            ctx.stroke();
        }
    }
    
    drawWater(ctx, x, y) {
        const time = Date.now() * 0.003;
        const blue = Math.floor(150 + 105 * Math.sin(time + x * 0.01));
        ctx.fillStyle = `rgb(0, 50, ${blue})`;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Wave effect
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        for (let i = 0; i < 3; i++) {
            const waveY = y + this.tileSize/3 * i + 8 * Math.sin(time * 2 + x * 0.05 + i);
            ctx.fillRect(x, waveY, this.tileSize, 4);
        }
    }
    
    drawBush(ctx, x, y) {
        ctx.fillStyle = '#228B22';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        ctx.fillStyle = '#006400';
        for (let i = 0; i < 20; i++) {
            const px = x + Math.random() * this.tileSize;
            const py = y + Math.random() * this.tileSize;
            ctx.fillRect(px, py, 4, 4);
        }
        
        ctx.fillStyle = '#90EE90';
        for (let i = 0; i < 10; i++) {
            const px = x + Math.random() * this.tileSize;
            const py = y + Math.random() * this.tileSize;
            ctx.fillRect(px, py, 2, 2);
        }
    }
    
    drawEagle(ctx, x, y) {
        // Eagle base background
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        ctx.fillStyle = '#FF6B35';
        ctx.fillRect(x + 5, y + 5, this.tileSize - 10, this.tileSize - 10);
        
        // Eagle symbol
        ctx.fillStyle = '#FFD700';
        ctx.font = `${this.tileSize/2}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText('🦅', x + this.tileSize/2, y + this.tileSize - 8);
        ctx.textAlign = 'left';
    }
    
    drawDeadEagle(ctx, x, y) {
        // Dead eagle
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        ctx.fillStyle = '#000000';
        ctx.font = `${this.tileSize/2}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText('💥', x + this.tileSize/2, y + this.tileSize - 8);
        ctx.textAlign = 'left';
    }
    
    isEagleDestroyed() {
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;
        return this.tiles[baseY][baseX] === 6;
    }
}