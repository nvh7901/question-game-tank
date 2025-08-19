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
        
        // FIRST: Reserve spawn areas
        this.reserveSpawnAreas();
        
        // THEN: Generate random map (avoiding reserved areas)
        this.generateRandomMap();
        
        // FINALLY: Create base
        this.createBase();
    }
    
    reserveSpawnAreas() {
        // Mark spawn areas as reserved (using temporary marker 99)
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;
        
        // Player spawn area - large clear zone
        for (let dx = -4; dx <= 4; dx++) {
            for (let dy = -4; dy <= 1; dy++) {
                const x = baseX + dx;
                const y = baseY + dy;
                if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                    this.tiles[y][x] = 99; // Reserved for player
                }
            }
        }
        
        // Enemy spawn areas - clear zones
        const enemySpawns = [
            {x: 2, y: 2},   // Top left
            {x: 7, y: 2},   // Top center  
            {x: 12, y: 2}   // Top right
        ];
        
        for (let spawn of enemySpawns) {
            for (let dx = -2; dx <= 2; dx++) {
                for (let dy = -2; dy <= 2; dy++) {
                    const x = spawn.x + dx;
                    const y = spawn.y + dy;
                    if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                        this.tiles[y][x] = 99; // Reserved for enemies
                    }
                }
            }
        }
    }
    
    createBase() {
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;
        
        // Clear reserved areas and place eagle
        for (let dx = -4; dx <= 4; dx++) {
            for (let dy = -4; dy <= 1; dy++) {
                const x = baseX + dx;
                const y = baseY + dy;
                if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                    this.tiles[y][x] = 0; // Clear area
                }
            }
        }
        
        // Clear enemy spawn areas  
        const enemySpawns = [
            {x: 2, y: 2},
            {x: 7, y: 2},
            {x: 12, y: 2}
        ];
        
        for (let spawn of enemySpawns) {
            for (let dx = -2; dx <= 2; dx++) {
                for (let dy = -2; dy <= 2; dy++) {
                    const x = spawn.x + dx;
                    const y = spawn.y + dy;
                    if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                        this.tiles[y][x] = 0; // Clear area
                    }
                }
            }
        }
        
        // Place eagle
        this.tiles[baseY][baseX] = 5;
        
        this.createBaseWalls();
        this.saveOriginalBaseWalls();
    }
    
    generateRandomMap() {
        console.log('Generating random map with guaranteed spawn areas...');
        
        this.generateRandomWaterEverywhere();
        this.generateRandomBushesEverywhere();
        this.generateRandomBricks();
        this.generateRandomSteels();
        
        console.log('Random map generated with clear spawn zones!');
    }
    
    generateRandomWaterEverywhere() {
        const numWaterPatches = Math.floor(Math.random() * 15) + 10; // 10-24 water areas
        
        for (let patch = 0; patch < numWaterPatches; patch++) {
            const centerX = Math.floor(Math.random() * this.mapSize);
            const centerY = Math.floor(Math.random() * this.mapSize);
            
            if (this.canPlaceTile(centerX, centerY)) {
                this.tiles[centerY][centerX] = 3; // water
                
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
        
        // Add some rivers (avoiding spawn areas)
        const numRivers = Math.floor(Math.random() * 3) + 1;
        for (let river = 0; river < numRivers; river++) {
            if (Math.random() < 0.5) {
                // Horizontal river
                const riverY = Math.floor(Math.random() * this.mapSize);
                
                // Skip if river would cross spawn areas
                if (riverY >= 0 && riverY <= 4) continue; // Top spawn area
                if (riverY >= this.mapSize - 5) continue; // Bottom spawn area
                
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
                
                // Skip if river would cross major spawn areas
                if ((riverX >= 0 && riverX <= 4) || (riverX >= 5 && riverX <= 9) || (riverX >= 10 && riverX <= 14)) {
                    if (Math.random() < 0.7) continue; // 70% chance to skip
                }
                
                const startY = Math.floor(Math.random() * 3) + 5; // Start after enemy spawn
                const endY = this.mapSize - Math.floor(Math.random() * 6) - 1; // End before player spawn
                
                for (let y = startY; y < endY; y++) {
                    if (this.canPlaceTile(riverX, y)) {
                        this.tiles[y][riverX] = 3;
                    }
                }
            }
        }
    }
    
    generateRandomBushesEverywhere() {
        const numBushPatches = Math.floor(Math.random() * 20) + 15; // 15-34 bush areas
        
        for (let patch = 0; patch < numBushPatches; patch++) {
            const centerX = Math.floor(Math.random() * this.mapSize);
            const centerY = Math.floor(Math.random() * this.mapSize);
            
            if (this.canPlaceTile(centerX, centerY)) {
                this.tiles[centerY][centerX] = 4; // bush
                
                // Create bush clusters (smaller to avoid blocking paths)
                const clusterSize = Math.floor(Math.random() * 5) + 1; // 1-5 bushes per cluster
                
                for (let i = 0; i < clusterSize; i++) {
                    const offsetX = Math.floor(Math.random() * 3) - 1; // -1 to +1
                    const offsetY = Math.floor(Math.random() * 3) - 1;
                    const bushX = centerX + offsetX;
                    const bushY = centerY + offsetY;
                    
                    if (this.canPlaceTile(bushX, bushY)) {
                        this.tiles[bushY][bushX] = 4;
                    }
                }
            }
        }
        
        // Add strategic bush lines (avoiding spawn areas)
        const numHedgerows = Math.floor(Math.random() * 3) + 1;
        for (let hedge = 0; hedge < numHedgerows; hedge++) {
            const isHorizontal = Math.random() < 0.5;
            
            if (isHorizontal) {
                const startY = Math.floor(Math.random() * (this.mapSize - 8)) + 4; // Middle area
                const startX = Math.floor(Math.random() * 8) + 2;
                const length = Math.floor(Math.random() * 6) + 3;
                
                for (let i = 0; i < length; i++) {
                    const x = startX + i;
                    if (this.canPlaceTile(x, startY)) {
                        this.tiles[startY][x] = 4;
                        
                        // Random gaps
                        if (Math.random() < 0.4) {
                            i++; // Skip next tile
                        }
                    }
                }
            } else {
                const startX = Math.floor(Math.random() * (this.mapSize - 4)) + 2;
                const startY = Math.floor(Math.random() * 6) + 4;
                const length = Math.floor(Math.random() * 6) + 3;
                
                for (let i = 0; i < length; i++) {
                    const y = startY + i;
                    if (this.canPlaceTile(startX, y)) {
                        this.tiles[y][startX] = 4;
                        
                        if (Math.random() < 0.4) {
                            i++;
                        }
                    }
                }
            }
        }
    }
    
    generateRandomBricks() {
        const numBricks = Math.floor(Math.random() * 11) + 15; // 15-25 bricks
        
        for (let i = 0; i < numBricks; i++) {
            let attempts = 0;
            let placed = false;
            
            while (!placed && attempts < 50) {
                const x = Math.floor(Math.random() * this.mapSize);
                const y = Math.floor(Math.random() * this.mapSize);
                
                if (this.canPlaceTile(x, y)) {
                    this.tiles[y][x] = 1;
                    placed = true;
                    
                    // Create smaller formations to avoid blocking paths
                    if (Math.random() < 0.3) {
                        const formation = Math.floor(Math.random() * 3);
                        
                        switch(formation) {
                            case 0: // Short line
                                const direction = Math.random() < 0.5 ? 'horizontal' : 'vertical';
                                const lineLength = Math.floor(Math.random() * 3) + 1; // 1-3 blocks
                                for (let j = 1; j < lineLength; j++) {
                                    const lineX = direction === 'horizontal' ? x + j : x;
                                    const lineY = direction === 'vertical' ? y + j : y;
                                    if (this.canPlaceTile(lineX, lineY)) {
                                        this.tiles[lineY][lineX] = 1;
                                    }
                                }
                                break;
                                
                            case 1: // Small L
                                if (this.canPlaceTile(x + 1, y)) this.tiles[y][x + 1] = 1;
                                if (this.canPlaceTile(x, y + 1)) this.tiles[y + 1][x] = 1;
                                break;
                                
                            case 2: // Single extra block
                                const directions = [{x: 1, y: 0}, {x: -1, y: 0}, {x: 0, y: 1}, {x: 0, y: -1}];
                                const dir = directions[Math.floor(Math.random() * 4)];
                                if (this.canPlaceTile(x + dir.x, y + dir.y)) {
                                    this.tiles[y + dir.y][x + dir.x] = 1;
                                }
                                break;
                        }
                    }
                }
                attempts++;
            }
        }
    }
    
    generateRandomSteels() {
        const numSteels = Math.floor(Math.random() * 6) + 4; // 4-9 steels
        
        for (let i = 0; i < numSteels; i++) {
            let attempts = 0;
            let placed = false;
            
            while (!placed && attempts < 50) {
                const x = Math.floor(Math.random() * this.mapSize);
                const y = Math.floor(Math.random() * this.mapSize);
                
                if (this.canPlaceTile(x, y)) {
                    this.tiles[y][x] = 2;
                    placed = true;
                    
                    // Very rarely create steel blocks
                    if (Math.random() < 0.1) {
                        if (this.canPlaceTile(x + 1, y)) this.tiles[y][x + 1] = 2;
                    }
                }
                attempts++;
            }
        }
    }
    
    canPlaceTile(x, y) {
        // Check bounds
        if (x < 0 || x >= this.mapSize || y < 0 || y >= this.mapSize) {
            return false;
        }
        
        // Don't place on reserved spawn areas (marked as 99)
        if (this.tiles[y][x] === 99) {
            return false;
        }
        
        // Don't place on already occupied tiles
        if (this.tiles[y][x] !== 0) {
            return false;
        }
        
        return true;
    }
    
    // Method to check if an area is clear for tank spawning
    isAreaClearForTank(centerX, centerY, radius = 2) {
        for (let dx = -radius; dx <= radius; dx++) {
            for (let dy = -radius; dy <= radius; dy++) {
                const x = centerX + dx;
                const y = centerY + dy;
                
                if (x < 0 || x >= this.mapSize || y < 0 || y >= this.mapSize) {
                    return false;
                }
                
                const tile = this.tiles[y][x];
                // Only empty tiles or eagle are OK for tank movement
                if (tile !== 0 && tile !== 5) {
                    return false;
                }
            }
        }
        return true;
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
            {x: baseX-2, y: baseY-1}, {x: baseX-2, y: baseY}, 
            {x: baseX+2, y: baseY-1}, {x: baseX+2, y: baseY}, 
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
                // IMPORTANT: Water and bushes block tank movement!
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