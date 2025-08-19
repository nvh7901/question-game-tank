class GameMap {
    constructor() {
        this.tileSize = 50;
        this.mapSize = 15;
        this.tiles = [];
        this.baseProtected = false;
        this.baseProtectionTime = 0;
        this.originalBaseWalls = [];
        
        this.initializeMap();
    }
    
    initializeMap() {
        for (let y = 0; y < this.mapSize; y++) {
            this.tiles[y] = [];
            for (let x = 0; x < this.mapSize; x++) {
                this.tiles[y][x] = 0;
            }
        }
        
        this.createBase();
        this.generateRandomMap();
    }
    
    createBase() {
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;
        
        this.tiles[baseY][baseX] = 5;
        
        // Clear large area around base for player movement
        for (let dx = -4; dx <= 4; dx++) {
            for (let dy = -4; dy <= 1; dy++) {
                const x = baseX + dx;
                const y = baseY + dy;
                if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                    if (this.tiles[y][x] !== 5) {
                        this.tiles[y][x] = 0;
                    }
                }
            }
        }
        
        // Clear enemy spawn areas
        this.clearSpawnArea(2, 2, 2, 2);
        this.clearSpawnArea(7, 2, 2, 2);
        this.clearSpawnArea(12, 2, 2, 2);
        
        this.createBaseWalls();
        this.saveOriginalBaseWalls();
    }
    
    clearSpawnArea(centerX, centerY, width, height) {
        for (let dx = -width; dx <= width; dx++) {
            for (let dy = -height; dy <= height; dy++) {
                const x = centerX + dx;
                const y = centerY + dy;
                if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                    this.tiles[y][x] = 0;
                }
            }
        }
    }
    
    generateRandomMap() {
        console.log('Generating random map with water and bushes everywhere...');
        
        // RANDOM TOÀN MAP: Nước và cỏ có thể ở bất kỳ đâu
        this.generateRandomWaterEverywhere();
        this.generateRandomBushesEverywhere();
        this.generateRandomBricks();
        this.generateRandomSteels();
        
        console.log('Random map with full coverage generated!');
    }
    
    generateRandomWaterEverywhere() {
        // Random water patches throughout the entire map
        const numWaterPatches = Math.floor(Math.random() * 15) + 10; // 10-24 water areas
        
        for (let patch = 0; patch < numWaterPatches; patch++) {
            const centerX = Math.floor(Math.random() * this.mapSize);
            const centerY = Math.floor(Math.random() * this.mapSize);
            
            if (this.canPlaceTile(centerX, centerY)) {
                this.tiles[centerY][centerX] = 3; // water
                
                // Create water patches of different shapes
                const patchType = Math.floor(Math.random() * 4);
                
                switch(patchType) {
                    case 0: // Single tile
                        break;
                        
                    case 1: // Small cross
                        if (this.canPlaceTile(centerX + 1, centerY)) this.tiles[centerY][centerX + 1] = 3;
                        if (this.canPlaceTile(centerX - 1, centerY)) this.tiles[centerY][centerX - 1] = 3;
                        if (this.canPlaceTile(centerX, centerY + 1)) this.tiles[centerY + 1][centerX] = 3;
                        if (this.canPlaceTile(centerX, centerY - 1)) this.tiles[centerY - 1][centerX] = 3;
                        break;
                        
                    case 2: // L-shape
                        const lLength = Math.floor(Math.random() * 3) + 2;
                        for (let i = 1; i < lLength; i++) {
                            if (this.canPlaceTile(centerX + i, centerY)) this.tiles[centerY][centerX + i] = 3;
                            if (this.canPlaceTile(centerX, centerY + i)) this.tiles[centerY + i][centerX] = 3;
                        }
                        break;
                        
                    case 3: // Rectangle
                        const width = Math.floor(Math.random() * 3) + 1;
                        const height = Math.floor(Math.random() * 3) + 1;
                        for (let dx = 0; dx < width; dx++) {
                            for (let dy = 0; dy < height; dy++) {
                                if (this.canPlaceTile(centerX + dx, centerY + dy)) {
                                    this.tiles[centerY + dy][centerX + dx] = 3;
                                }
                            }
                        }
                        break;
                }
            }
        }
        
        // Add some rivers across the map
        const numRivers = Math.floor(Math.random() * 3) + 1;
        for (let river = 0; river < numRivers; river++) {
            if (Math.random() < 0.5) {
                // Horizontal river
                const riverY = Math.floor(Math.random() * this.mapSize);
                const startX = Math.floor(Math.random() * 5);
                const endX = this.mapSize - Math.floor(Math.random() * 5);
                
                for (let x = startX; x < endX; x++) {
                    if (this.canPlaceTile(x, riverY)) {
                        this.tiles[riverY][x] = 3;
                    }
                }
            } else {
                // Vertical river
                const riverX = Math.floor(Math.random() * this.mapSize);
                const startY = Math.floor(Math.random() * 3);
                const endY = this.mapSize - Math.floor(Math.random() * 5);
                
                for (let y = startY; y < endY; y++) {
                    if (this.canPlaceTile(riverX, y)) {
                        this.tiles[y][riverX] = 3;
                    }
                }
            }
        }
    }
    
    generateRandomBushesEverywhere() {
        // Random bushes scattered across the entire map
        const numBushPatches = Math.floor(Math.random() * 20) + 15; // 15-34 bush areas
        
        for (let patch = 0; patch < numBushPatches; patch++) {
            const centerX = Math.floor(Math.random() * this.mapSize);
            const centerY = Math.floor(Math.random() * this.mapSize);
            
            if (this.canPlaceTile(centerX, centerY)) {
                this.tiles[centerY][centerX] = 4; // bush
                
                // Create bush clusters
                const clusterSize = Math.floor(Math.random() * 8) + 1; // 1-8 bushes per cluster
                
                for (let i = 0; i < clusterSize; i++) {
                    const offsetX = Math.floor(Math.random() * 5) - 2; // -2 to +2
                    const offsetY = Math.floor(Math.random() * 5) - 2;
                    const bushX = centerX + offsetX;
                    const bushY = centerY + offsetY;
                    
                    if (this.canPlaceTile(bushX, bushY)) {
                        this.tiles[bushY][bushX] = 4;
                    }
                }
            }
        }
        
        // Add some bush lines (hedgerows)
        const numHedgerows = Math.floor(Math.random() * 3) + 1;
        for (let hedge = 0; hedge < numHedgerows; hedge++) {
            const isHorizontal = Math.random() < 0.5;
            
            if (isHorizontal) {
                const startY = Math.floor(Math.random() * this.mapSize);
                const startX = Math.floor(Math.random() * 8);
                const length = Math.floor(Math.random() * 8) + 3;
                
                for (let i = 0; i < length; i++) {
                    const x = startX + i;
                    if (this.canPlaceTile(x, startY)) {
                        this.tiles[startY][x] = 4;
                        
                        // Random gaps in hedgerow
                        if (Math.random() < 0.3) {
                            i++; // Skip next tile to create gap
                        }
                    }
                }
            } else {
                const startX = Math.floor(Math.random() * this.mapSize);
                const startY = Math.floor(Math.random() * 8);
                const length = Math.floor(Math.random() * 8) + 3;
                
                for (let i = 0; i < length; i++) {
                    const y = startY + i;
                    if (this.canPlaceTile(startX, y)) {
                        this.tiles[y][startX] = 4;
                        
                        if (Math.random() < 0.3) {
                            i++;
                        }
                    }
                }
            }
        }
    }
    
    generateRandomBricks() {
        const numBricks = Math.floor(Math.random() * 11) + 20; // 20-30 bricks
        
        for (let i = 0; i < numBricks; i++) {
            let attempts = 0;
            let placed = false;
            
            while (!placed && attempts < 50) {
                const x = Math.floor(Math.random() * this.mapSize);
                const y = Math.floor(Math.random() * this.mapSize);
                
                if (this.canPlaceTile(x, y)) {
                    this.tiles[y][x] = 1;
                    placed = true;
                    
                    // Sometimes create wall formations
                    if (Math.random() < 0.4) {
                        const formation = Math.floor(Math.random() * 3);
                        
                        switch(formation) {
                            case 0: // Line
                                const direction = Math.random() < 0.5 ? 'horizontal' : 'vertical';
                                const lineLength = Math.floor(Math.random() * 4) + 2;
                                for (let j = 1; j < lineLength; j++) {
                                    const lineX = direction === 'horizontal' ? x + j : x;
                                    const lineY = direction === 'vertical' ? y + j : y;
                                    if (this.canPlaceTile(lineX, lineY)) {
                                        this.tiles[lineY][lineX] = 1;
                                    }
                                }
                                break;
                                
                            case 1: // Square
                                for (let dx = 0; dx < 2; dx++) {
                                    for (let dy = 0; dy < 2; dy++) {
                                        if (this.canPlaceTile(x + dx, y + dy)) {
                                            this.tiles[y + dy][x + dx] = 1;
                                        }
                                    }
                                }
                                break;
                                
                            case 2: // T-shape
                                if (this.canPlaceTile(x + 1, y)) this.tiles[y][x + 1] = 1;
                                if (this.canPlaceTile(x - 1, y)) this.tiles[y][x - 1] = 1;
                                if (this.canPlaceTile(x, y + 1)) this.tiles[y + 1][x] = 1;
                                break;
                        }
                    }
                }
                attempts++;
            }
        }
    }
    
    generateRandomSteels() {
        const numSteels = Math.floor(Math.random() * 8) + 6; // 6-13 steels
        
        for (let i = 0; i < numSteels; i++) {
            let attempts = 0;
            let placed = false;
            
            while (!placed && attempts < 50) {
                const x = Math.floor(Math.random() * this.mapSize);
                const y = Math.floor(Math.random() * this.mapSize);
                
                if (this.canPlaceTile(x, y)) {
                    this.tiles[y][x] = 2;
                    placed = true;
                    
                    // Sometimes create steel fortress
                    if (Math.random() < 0.15) {
                        const fortSize = Math.floor(Math.random() * 2) + 2; // 2x2 or 3x3
                        for (let dx = 0; dx < fortSize; dx++) {
                            for (let dy = 0; dy < fortSize; dy++) {
                                if (this.canPlaceTile(x + dx, y + dy)) {
                                    this.tiles[y + dy][x + dx] = 2;
                                }
                            }
                        }
                    }
                }
                attempts++;
            }
        }
    }
    
    canPlaceTile(x, y) {
        if (x < 0 || x >= this.mapSize || y < 0 || y >= this.mapSize) {
            return false;
        }
        
        if (this.tiles[y][x] !== 0) {
            return false;
        }
        
        // Less strict spawn area protection - allow water and bushes closer
        if (this.isInStrictSpawnArea(x, y)) {
            return false;
        }
        
        return true;
    }
    
    isInStrictSpawnArea(x, y) {
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;
        
        // Only protect immediate base area (smaller zone)
        if (Math.abs(x - baseX) <= 2 && Math.abs(y - baseY) <= 2) {
            return true;
        }
        
        // Only protect immediate enemy spawn areas (smaller zones)
        const enemySpawns = [
            {x: 2, y: 2},
            {x: 7, y: 2},
            {x: 12, y: 2}
        ];
        
        for (let spawn of enemySpawns) {
            if (Math.abs(x - spawn.x) <= 1 && Math.abs(y - spawn.y) <= 1) {
                return true;
            }
        }
        
        return false;
    }
    
    createBaseWalls() {
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;
        
        const wallType = this.baseProtected ? 2 : 1;
        
        // Base protection walls
        for (let dx = -1; dx <= 1; dx++) {
            for (let dy = -1; dy <= 1; dy++) {
                if (dx === 0 && dy === 0) continue;
                
                const x = baseX + dx;
                const y = baseY + dy;
                
                if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                    this.tiles[y][x] = wallType;
                }
            }
        }
        
        // Second layer walls
        const secondLayerPositions = [
            {x: baseX-2, y: baseY-1}, {x: baseX-2, y: baseY}, {x: baseX-2, y: baseY+1},
            {x: baseX+2, y: baseY-1}, {x: baseX+2, y: baseY}, {x: baseX+2, y: baseY+1},
            {x: baseX-1, y: baseY-2}, {x: baseX, y: baseY-2}, {x: baseX+1, y: baseY-2}
        ];
        
        for (let pos of secondLayerPositions) {
            if (pos.x >= 0 && pos.x < this.mapSize && pos.y >= 0 && pos.y < this.mapSize) {
                if (this.tiles[pos.y][pos.x] === 0) {
                    this.tiles[pos.y][pos.x] = wallType;
                }
            }
        }
    }
    
    saveOriginalBaseWalls() {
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
    
    protectBase(duration = 20000) {
        this.baseProtected = true;
        this.baseProtectionTime = duration;
        
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;
        
        for (let dx = -2; dx <= 2; dx++) {
            for (let dy = -2; dy <= 1; dy++) {
                if (dx === 0 && dy === 0) continue;
                
                const x = baseX + dx;
                const y = baseY + dy;
                
                if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                    const original = this.originalBaseWalls.find(w => w.x === x && w.y === y);
                    if (original && (original.type === 1 || original.type === 2)) {
                        this.tiles[y][x] = 2;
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
        for (let wall of this.originalBaseWalls) {
            if (wall.type === 1 || wall.type === 2) {
                this.tiles[wall.y][wall.x] = 1;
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
            case 1:
                this.tiles[tileY][tileX] = 0;
                return true;
                
            case 2:
                if (bullet.power >= 3) {
                    this.tiles[tileY][tileX] = 0;
                }
                return true;
                
            case 5:
                this.tiles[tileY][tileX] = 6;
                return 'eagle_destroyed';
                
            case 3:
                return false;
                
            case 4:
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
        
        const brickW = this.tileSize / 4;
        const brickH = this.tileSize / 4;
        ctx.strokeStyle = '#5D4037';
        ctx.lineWidth = 1;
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
        
        ctx.fillStyle = '#A0A0A0';
        const rivetSize = 4;
        for (let i = 1; i < 4; i++) {
            for (let j = 1; j < 4; j++) {
                const rx = x + (this.tileSize / 4) * i;
                const ry = y + (this.tileSize / 4) * j;
                ctx.fillRect(rx - rivetSize/2, ry - rivetSize/2, rivetSize, rivetSize);
            }
        }
    }
    
    drawWater(ctx, x, y) {
        const time = Date.now() * 0.003;
        
        const blue1 = Math.floor(180 + 75 * Math.sin(time + x * 0.01));
        const blue2 = Math.floor(120 + 60 * Math.sin(time + y * 0.015));
        ctx.fillStyle = `rgb(0, ${Math.floor((blue1 + blue2) / 6)}, ${Math.floor((blue1 + blue2) / 2)})`;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
        for (let i = 0; i < 4; i++) {
            const waveOffset = 8 * Math.sin(time * (2 + i * 0.5) + x * 0.05 + y * 0.03);
            const waveY = y + (this.tileSize / 5) * (i + 1) + waveOffset;
            ctx.fillRect(x, waveY, this.tileSize, 3);
        }
        
        if (Math.random() < 0.1) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            const sparkleX = x + Math.random() * this.tileSize;
            const sparkleY = y + Math.random() * this.tileSize;
            ctx.fillRect(sparkleX, sparkleY, 2, 2);
        }
    }
    
    drawBush(ctx, x, y) {
        const bushColors = ['#228B22', '#32CD32', '#006400', '#90EE90', '#7CFC00'];
        
        ctx.fillStyle = '#228B22';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        for (let i = 0; i < 30; i++) {
            ctx.fillStyle = bushColors[Math.floor(Math.random() * bushColors.length)];
            const px = x + Math.random() * this.tileSize;
            const py = y + Math.random() * this.tileSize;
            const size = Math.random() * 6 + 2;
            ctx.fillRect(px, py, size, size);
        }
        
        ctx.fillStyle = '#006400';
        for (let i = 0; i < 15; i++) {
            const px = x + Math.random() * this.tileSize;
            const py = y + Math.random() * this.tileSize;
            const size = Math.random() * 4 + 1;
            ctx.fillRect(px, py, size, size);
        }
        
        ctx.fillStyle = 'rgba(144, 238, 144, 0.6)';
        for (let i = 0; i < 8; i++) {
            const px = x + Math.random() * this.tileSize;
            const py = y + Math.random() * this.tileSize;
            ctx.fillRect(px, py, 3, 3);
        }
    }
    
    drawEagle(ctx, x, y) {
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        ctx.fillStyle = '#FF6B35';
        ctx.fillRect(x + 8, y + 8, this.tileSize - 16, this.tileSize - 16);
        
        ctx.fillStyle = '#FFD700';
        ctx.font = `${this.tileSize/2}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText('🦅', x + this.tileSize/2, y + this.tileSize - 10);
        ctx.textAlign = 'left';
        
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 10;
        ctx.strokeStyle = '#FF6B35';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 5, y + 5, this.tileSize - 10, this.tileSize - 10);
        ctx.shadowBlur = 0;
    }
    
    drawDeadEagle(ctx, x, y) {
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        ctx.fillStyle = '#000000';
        ctx.font = `${this.tileSize/2}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText('💥', x + this.tileSize/2, y + this.tileSize - 10);
        ctx.textAlign = 'left';
        
        ctx.fillStyle = 'rgba(128, 128, 128, 0.5)';
        for (let i = 0; i < 10; i++) {
            const smokeX = x + Math.random() * this.tileSize;
            const smokeY = y + Math.random() * this.tileSize;
            ctx.fillRect(smokeX, smokeY, 4, 4);
        }
    }
    
    isEagleDestroyed() {
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;
        return this.tiles[baseY][baseX] === 6;
    }
}