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

    initializeMap() {
        // Initialize empty map
        for (let y = 0; y < this.mapSize; y++) {
            this.tiles[y] = [];
            for (let x = 0; x < this.mapSize; x++) {
                this.tiles[y][x] = 0;
            }
        }

        // Create smart map layout
        this.reserveSpawnAreas();
        this.generateRandomMap();
        this.createBase();
    }

    reserveSpawnAreas() {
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

        // Enemy spawn areas
        const enemySpawns = [{x: 2, y: 2}, {x: 7, y: 2}, {x: 12, y: 2}];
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

    generateRandomMap() {
        console.log('Generating modern 2025 map...');
        this.generateRandomWater();
        this.generateRandomBushes();
        this.generateRandomBricks();
        this.generateRandomSteels();
        console.log('Modern map generated!');
    }

    generateRandomWater() {
        const numWaterPatches = Math.floor(Math.random() * 15) + 10;

        for (let patch = 0; patch < numWaterPatches; patch++) {
            const centerX = Math.floor(Math.random() * this.mapSize);
            const centerY = Math.floor(Math.random() * this.mapSize);

            if (this.canPlaceTile(centerX, centerY)) {
                this.tiles[centerY][centerX] = 3;
                
                // Create water patterns
                const patchType = Math.floor(Math.random() * 4);
                switch(patchType) {
                    case 1: // Cross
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
    }

    generateRandomBushes() {
        const numBushPatches = Math.floor(Math.random() * 20) + 15;

        for (let patch = 0; patch < numBushPatches; patch++) {
            const centerX = Math.floor(Math.random() * this.mapSize);
            const centerY = Math.floor(Math.random() * this.mapSize);

            if (this.canPlaceTile(centerX, centerY)) {
                this.tiles[centerY][centerX] = 4;

                // Create bush clusters
                const clusterSize = Math.floor(Math.random() * 5) + 1;
                for (let i = 0; i < clusterSize; i++) {
                    const offsetX = Math.floor(Math.random() * 3) - 1;
                    const offsetY = Math.floor(Math.random() * 3) - 1;
                    const bushX = centerX + offsetX;
                    const bushY = centerY + offsetY;

                    if (this.canPlaceTile(bushX, bushY)) {
                        this.tiles[bushY][bushX] = 4;
                    }
                }
            }
        }
    }

    generateRandomBricks() {
        const numBricks = Math.floor(Math.random() * 11) + 15;

        for (let i = 0; i < numBricks; i++) {
            let attempts = 0;
            let placed = false;

            while (!placed && attempts < 50) {
                const x = Math.floor(Math.random() * this.mapSize);
                const y = Math.floor(Math.random() * this.mapSize);

                if (this.canPlaceTile(x, y)) {
                    this.tiles[y][x] = 1;
                    placed = true;

                    // Create small formations
                    if (Math.random() < 0.3) {
                        const formation = Math.floor(Math.random() * 3);
                        switch(formation) {
                            case 0: // Line
                                const direction = Math.random() < 0.5 ? 'horizontal' : 'vertical';
                                const lineLength = Math.floor(Math.random() * 3) + 1;
                                for (let j = 1; j < lineLength; j++) {
                                    const lineX = direction === 'horizontal' ? x + j : x;
                                    const lineY = direction === 'vertical' ? y + j : y;
                                    if (this.canPlaceTile(lineX, lineY)) {
                                        this.tiles[lineY][lineX] = 1;
                                    }
                                }
                                break;
                            case 1: // L
                                if (this.canPlaceTile(x + 1, y)) this.tiles[y][x + 1] = 1;
                                if (this.canPlaceTile(x, y + 1)) this.tiles[y + 1][x] = 1;
                                break;
                            case 2: // Single extra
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
        const numSteels = Math.floor(Math.random() * 6) + 4;

        for (let i = 0; i < numSteels; i++) {
            let attempts = 0;
            let placed = false;

            while (!placed && attempts < 50) {
                const x = Math.floor(Math.random() * this.mapSize);
                const y = Math.floor(Math.random() * this.mapSize);

                if (this.canPlaceTile(x, y)) {
                    this.tiles[y][x] = 2;
                    placed = true;

                    // Rarely create steel pairs
                    if (Math.random() < 0.1) {
                        if (this.canPlaceTile(x + 1, y)) this.tiles[y][x + 1] = 2;
                    }
                }
                attempts++;
            }
        }
    }

    createBase() {
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;

        // Clear spawn areas
        for (let dx = -4; dx <= 4; dx++) {
            for (let dy = -4; dy <= 1; dy++) {
                const x = baseX + dx;
                const y = baseY + dy;
                if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                    this.tiles[y][x] = 0;
                }
            }
        }

        // Clear enemy spawns
        const enemySpawns = [{x: 2, y: 2}, {x: 7, y: 2}, {x: 12, y: 2}];
        for (let spawn of enemySpawns) {
            for (let dx = -2; dx <= 2; dx++) {
                for (let dy = -2; dy <= 2; dy++) {
                    const x = spawn.x + dx;
                    const y = spawn.y + dy;
                    if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                        this.tiles[y][x] = 0;
                    }
                }
            }
        }

        // Place eagle
        this.tiles[baseY][baseX] = 5;
        this.createBaseWalls();
        this.saveOriginalBaseWalls();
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
                    this.originalBaseWalls.push({x, y, type: this.tiles[y][x]});
                }
            }
        }
    }

    canPlaceTile(x, y) {
        if (x < 0 || x >= this.mapSize || y < 0 || y >= this.mapSize) return false;
        if (this.tiles[y][x] === 99) return false; // Reserved
        if (this.tiles[y][x] !== 0) return false; // Occupied
        return true;
    }

    isAreaClearForTank(centerX, centerY, radius = 2) {
        for (let dx = -radius; dx <= radius; dx++) {
            for (let dy = -radius; dy <= radius; dy++) {
                const x = centerX + dx;
                const y = centerY + dy;
                if (x < 0 || x >= this.mapSize || y < 0 || y >= this.mapSize) return false;
                const tile = this.tiles[y][x];
                if (tile !== 0 && tile !== 5) return false;
            }
        }
        return true;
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
                if (tx < 0 || tx >= this.mapSize || ty < 0 || ty >= this.mapSize) return true;
                const tile = this.tiles[ty][tx];
                if (tile === 1 || tile === 2 || tile === 3 || tile === 5) return true;
            }
        }
        return false;
    }

    bulletCollision(bullet) {
        const tileX = Math.floor(bullet.x / this.tileSize);
        const tileY = Math.floor(bullet.y / this.tileSize);

        if (tileX < 0 || tileX >= this.mapSize || tileY < 0 || tileY >= this.mapSize) return false;

        const tile = this.tiles[tileY][tileX];
        switch(tile) {
            case 1:
                this.tiles[tileY][tileX] = 0;
                return true;
            case 2:
                if (bullet.power >= 3) this.tiles[tileY][tileX] = 0;
                return true;
            case 5:
                this.tiles[tileY][tileX] = 6;
                return 'eagle_destroyed';
            case 3: // water - bullets pass through
            case 4: // bush - bullets pass through
                return false;
        }
        return false;
    }

    isCoveredByBush(worldX, worldY) {
        const tileX = Math.floor(worldX / this.tileSize);
        const tileY = Math.floor(worldY / this.tileSize);
        if (tileX >= 0 && tileX < this.mapSize && tileY >= 0 && tileY < this.mapSize) {
            return this.tiles[tileY][tileX] === 4;
        }
        return false;
    }

    isEagleDestroyed() {
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;
        return this.tiles[baseY][baseX] === 6;
    }

    draw(ctx) {
        for (let y = 0; y < this.mapSize; y++) {
            for (let x = 0; x < this.mapSize; x++) {
                const tile = this.tiles[y][x];
                const drawX = x * this.tileSize;
                const drawY = y * this.tileSize;

                switch(tile) {
                    case 1: this.drawBrick(ctx, drawX, drawY); break;
                    case 2: this.drawSteel(ctx, drawX, drawY); break;
                    case 3: this.drawWater(ctx, drawX, drawY); break;
                    case 4: this.drawBush(ctx, drawX, drawY); break;
                    case 5: this.drawEagle(ctx, drawX, drawY); break;
                    case 6: this.drawDeadEagle(ctx, drawX, drawY); break;
                }
            }
        }
    }

    // 🧱 ULTRA MODERN 2025 BRICK DESIGN
    drawBrick(ctx, x, y) {
        const brickImg = this.assetManager.getImage('brick');
        if (brickImg) {
            ctx.drawImage(brickImg, x, y, this.tileSize, this.tileSize);
        } else {
            ctx.save();

            // Modern vibrant gradient
            const gradient = ctx.createLinearGradient(x, y, x, y + this.tileSize);
            gradient.addColorStop(0, '#FF6B35');
            gradient.addColorStop(0.3, '#F7931E');
            gradient.addColorStop(0.7, '#FF8C00');
            gradient.addColorStop(1, '#E85D04');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, this.tileSize, this.tileSize);

            // Modern brick pattern
            const brickRows = 4;
            const brickHeight = this.tileSize / brickRows;

            for (let row = 0; row < brickRows; row++) {
                const brickY = y + row * brickHeight;
                const bricksPerRow = row % 2 === 0 ? 2 : 3;
                const brickWidth = this.tileSize / bricksPerRow;

                for (let i = 0; i < bricksPerRow; i++) {
                    const brickX = x + i * brickWidth + (row % 2 === 0 ? 0 : -brickWidth/2);
                    if (brickX < x || brickX + brickWidth > x + this.tileSize) continue;

                    // Highlight
                    const highlight = ctx.createLinearGradient(brickX, brickY, brickX + brickWidth, brickY + brickHeight);
                    highlight.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
                    highlight.addColorStop(0.3, 'rgba(255, 255, 255, 0.2)');
                    highlight.addColorStop(1, 'rgba(255, 255, 255, 0.0)');

                    ctx.fillStyle = highlight;
                    ctx.fillRect(brickX, brickY, brickWidth, brickHeight * 0.4);

                    // Shadow
                    ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
                    ctx.fillRect(brickX, brickY + brickHeight * 0.7, brickWidth, brickHeight * 0.3);

                    // Border
                    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
                    ctx.lineWidth = 0.5;
                    ctx.strokeRect(brickX, brickY, brickWidth, brickHeight);
                }
            }

            // Outer glow
            ctx.shadowColor = '#FF6B35';
            ctx.shadowBlur = 8;
            ctx.strokeStyle = 'rgba(255, 107, 53, 0.6)';
            ctx.lineWidth = 2;
            ctx.strokeRect(x + 1, y + 1, this.tileSize - 2, this.tileSize - 2);

            ctx.restore();
        }
    }

    // 🔩 ULTRA MODERN 2025 STEEL DESIGN
    drawSteel(ctx, x, y) {
        const steelImg = this.assetManager.getImage('steel');
        if (steelImg) {
            ctx.drawImage(steelImg, x, y, this.tileSize, this.tileSize);
        } else {
            ctx.save();

            // Metallic gradient
            const gradient = ctx.createRadialGradient(
                x + this.tileSize * 0.3, y + this.tileSize * 0.3, 0,
                x + this.tileSize/2, y + this.tileSize/2, this.tileSize/2
            );
            gradient.addColorStop(0, '#F8FAFC');
            gradient.addColorStop(0.2, '#E2E8F0');
            gradient.addColorStop(0.5, '#94A3B8');
            gradient.addColorStop(0.8, '#64748B');
            gradient.addColorStop(1, '#334155');

            ctx.fillStyle = gradient;
            ctx.fillRect(x, y, this.tileSize, this.tileSize);

            // Panel design
            const panelSize = this.tileSize / 3;
            for (let row = 0; row < 3; row++) {
                for (let col = 0; col < 3; col++) {
                    const panelX = x + col * panelSize;
                    const panelY = y + row * panelSize;

                    // Panel highlight
                    const panelGradient = ctx.createLinearGradient(panelX, panelY, panelX + panelSize, panelY + panelSize);
                    panelGradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
                    panelGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
                    panelGradient.addColorStop(1, 'rgba(0, 0, 0, 0.1)');

                    ctx.fillStyle = panelGradient;
                    ctx.fillRect(panelX + 1, panelY + 1, panelSize - 2, panelSize - 2);

                    // Rivets
                    if ((row + col) % 2 === 0) {
                        const rivetX = panelX + panelSize/2;
                        const rivetY = panelY + panelSize/2;
                        const rivetGradient = ctx.createRadialGradient(rivetX - 1, rivetY - 1, 0, rivetX, rivetY, 3);
                        rivetGradient.addColorStop(0, '#CBD5E1');
                        rivetGradient.addColorStop(0.7, '#64748B');
                        rivetGradient.addColorStop(1, '#1E293B');

                        ctx.fillStyle = rivetGradient;
                        ctx.beginPath();
                        ctx.arc(rivetX, rivetY, 3, 0, Math.PI * 2);
                        ctx.fill();

                        // Rivet highlight
                        ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                        ctx.beginPath();
                        ctx.arc(rivetX - 1, rivetY - 1, 1, 0, Math.PI * 2);
                        ctx.fill();
                    }

                    // Panel border
                    ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
                    ctx.lineWidth = 0.5;
                    ctx.strokeRect(panelX, panelY, panelSize, panelSize);
                }
            }

            // Outer glow
            ctx.shadowColor = '#64748B';
            ctx.shadowBlur = 12;
            ctx.strokeStyle = 'rgba(100, 116, 139, 0.8)';
            ctx.lineWidth = 3;
            ctx.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);

            ctx.restore();
        }
    }

    // 💧 ULTRA MODERN 2025 WATER DESIGN
    drawWater(ctx, x, y) {
        const time = Date.now() * 0.001;
        ctx.save();

        // Vibrant water gradient
        const gradient = ctx.createRadialGradient(
            x + this.tileSize * 0.3, y + this.tileSize * 0.3, 0,
            x + this.tileSize/2, y + this.tileSize/2, this.tileSize/2
        );
        gradient.addColorStop(0, '#0EA5E9');
        gradient.addColorStop(0.3, '#0284C7');
        gradient.addColorStop(0.6, '#0369A1');
        gradient.addColorStop(1, '#1E3A8A');

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);

        // Modern waves
        const waves = [
            {amplitude: 4, frequency: 0.1, speed: 2, color: 'rgba(56, 189, 248, 0.6)', width: 2},
            {amplitude: 3, frequency: 0.15, speed: -1.5, color: 'rgba(125, 211, 252, 0.4)', width: 1.5},
            {amplitude: 2, frequency: 0.2, speed: 2.5, color: 'rgba(186, 230, 253, 0.3)', width: 1}
        ];

        waves.forEach(wave => {
            ctx.strokeStyle = wave.color;
            ctx.lineWidth = wave.width;
            for (let i = 0; i <= 6; i++) {
                const waveY = y + (this.tileSize / 6) * i;
                const waveOffset = wave.amplitude * Math.sin(time * wave.speed + x * wave.frequency + i * 0.8);
                ctx.beginPath();
                ctx.moveTo(x, waveY + waveOffset);
                for (let j = 1; j <= 4; j++) {
                    const waveX = x + (this.tileSize / 4) * j;
                    const curveOffset = wave.amplitude * Math.sin(time * wave.speed + waveX * wave.frequency + i * 0.8);
                    ctx.lineTo(waveX, waveY + curveOffset);
                }
                ctx.stroke();
            }
        });

        // Ripples
        const rippleCenter = {x: x + this.tileSize/2, y: y + this.tileSize/2};
        for (let i = 0; i < 4; i++) {
            const ripplePhase = time * 2 + i * 1.5;
            const maxRadius = this.tileSize * 0.4;
            const radius = (Math.sin(ripplePhase) * 0.5 + 0.5) * maxRadius;
            const alpha = 0.4 * (1 - (radius / maxRadius)) * (0.5 + 0.5 * Math.sin(ripplePhase * 2));

            if (alpha > 0.1) {
                ctx.globalAlpha = alpha;
                ctx.strokeStyle = '#38BDF8';
                ctx.lineWidth = 1.5;
                ctx.setLineDash([3, 2]);
                ctx.lineDashOffset = time * 20;
                ctx.beginPath();
                ctx.arc(rippleCenter.x, rippleCenter.y, radius, 0, Math.PI * 2);
                ctx.stroke();
            }
        }

        // Sparkles
        const sparklePositions = [
            {x: 0.25, y: 0.25}, {x: 0.75, y: 0.25}, {x: 0.25, y: 0.75}, {x: 0.75, y: 0.75},
            {x: 0.5, y: 0.4}, {x: 0.3, y: 0.6}, {x: 0.7, y: 0.3}, {x: 0.4, y: 0.8}
        ];

        sparklePositions.forEach((pos, index) => {
            const sparkleTime = time * 4 + index * 0.8;
            const sparkleX = x + pos.x * this.tileSize;
            const sparkleY = y + pos.y * this.tileSize;
            const opacity = 0.3 + 0.7 * Math.sin(sparkleTime);

            if (opacity > 0.6) {
                ctx.globalAlpha = opacity;
                ctx.fillStyle = '#F0F9FF';
                ctx.shadowColor = '#0EA5E9';
                ctx.shadowBlur = 6;
                const sparkleSize = 2 + Math.sin(sparkleTime * 2) * 1;
                ctx.fillRect(sparkleX - sparkleSize, sparkleY - 0.5, sparkleSize * 2, 1);
                ctx.fillRect(sparkleX - 0.5, sparkleY - sparkleSize, 1, sparkleSize * 2);
            }
        });

        // Edge glow
        ctx.globalAlpha = 1;
        ctx.shadowColor = '#0EA5E9';
        ctx.shadowBlur = 8;
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.6)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, this.tileSize - 2, this.tileSize - 2);

        ctx.restore();
    }

    // 🌿 SLEEK MODERN 2025 GRASS DESIGN
    drawBush(ctx, x, y) {
        const time = Date.now() * 0.002;
        ctx.save();

        // Vibrant grass gradient
        const gradient = ctx.createRadialGradient(
            x + this.tileSize/2, y + this.tileSize/2, 0,
            x + this.tileSize/2, y + this.tileSize/2, this.tileSize/2
        );
        gradient.addColorStop(0, '#84CC16');
        gradient.addColorStop(0.4, '#65A30D');
        gradient.addColorStop(0.7, '#4D7C0F');
        gradient.addColorStop(1, '#365314');

        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);

        // Modern grass blades
        const bladePositions = [
            {x: 0.5, y: 0.5, height: 12, width: 3, color: '#A3E635'},
            {x: 0.4, y: 0.6, height: 10, width: 2, color: '#84CC16'},
            {x: 0.6, y: 0.4, height: 11, width: 2.5, color: '#65A30D'},
            {x: 0.2, y: 0.3, height: 8, width: 2, color: '#A3E635'},
            {x: 0.8, y: 0.2, height: 9, width: 2, color: '#84CC16'},
            {x: 0.15, y: 0.8, height: 7, width: 1.5, color: '#65A30D'},
            {x: 0.85, y: 0.75, height: 8, width: 2, color: '#A3E635'},
            {x: 0.3, y: 0.7, height: 6, width: 1.5, color: '#84CC16'},
            {x: 0.7, y: 0.6, height: 7, width: 2, color: '#A3E635'},
            {x: 0.25, y: 0.45, height: 5, width: 1, color: '#65A30D'},
            {x: 0.75, y: 0.35, height: 6, width: 1.5, color: '#84CC16'}
        ];

        bladePositions.forEach((blade, index) => {
            const bladeX = x + blade.x * this.tileSize;
            const bladeY = y + blade.y * this.tileSize;
            const windOffset = Math.sin(time * 2 + index * 0.5) * 2;

            ctx.save();
            ctx.translate(bladeX, bladeY);
            ctx.rotate(windOffset * 0.1);

            const bladeGradient = ctx.createLinearGradient(0, -blade.height, 0, 0);
            bladeGradient.addColorStop(0, blade.color);
            bladeGradient.addColorStop(0.5, this.darkenColor(blade.color, 0.8));
            bladeGradient.addColorStop(1, this.darkenColor(blade.color, 0.6));

            ctx.fillStyle = bladeGradient;
            ctx.beginPath();
            ctx.moveTo(-blade.width/2, 0);
            ctx.quadraticCurveTo(-blade.width/4, -blade.height/2, 0, -blade.height);
            ctx.quadraticCurveTo(blade.width/4, -blade.height/2, blade.width/2, 0);
            ctx.closePath();
            ctx.fill();

            // Highlight
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.beginPath();
            ctx.moveTo(-blade.width/4, -blade.height * 0.8);
            ctx.quadraticCurveTo(0, -blade.height, blade.width/4, -blade.height * 0.8);
            ctx.quadraticCurveTo(0, -blade.height * 0.9, -blade.width/4, -blade.height * 0.8);
            ctx.fill();

            ctx.restore();
        });

        // Sparkles
        const sparkles = [{x: 0.2, y: 0.3}, {x: 0.8, y: 0.2}, {x: 0.3, y: 0.8}, 
                         {x: 0.7, y: 0.7}, {x: 0.5, y: 0.4}, {x: 0.6, y: 0.6}];

        sparkles.forEach((sparkle, index) => {
            const sparkleX = x + sparkle.x * this.tileSize;
            const sparkleY = y + sparkle.y * this.tileSize;
            const opacity = 0.4 + 0.6 * Math.sin(time * 4 + index * 2);

            if (opacity > 0.7) {
                ctx.globalAlpha = opacity;
                ctx.fillStyle = '#F7FEE7';
                ctx.shadowColor = '#84CC16';
                ctx.shadowBlur = 4;
                ctx.beginPath();
                ctx.moveTo(sparkleX, sparkleY - 2);
                ctx.lineTo(sparkleX + 2, sparkleY);
                ctx.lineTo(sparkleX, sparkleY + 2);
                ctx.lineTo(sparkleX - 2, sparkleY);
                ctx.closePath();
                ctx.fill();
            }
        });

        // Edge glow
        ctx.globalAlpha = 1;
        ctx.shadowColor = '#84CC16';
        ctx.shadowBlur = 6;
        ctx.strokeStyle = 'rgba(132, 204, 22, 0.4)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, this.tileSize - 2, this.tileSize - 2);

        ctx.restore();
    }

    // 🦅 SLEEK MODERN 2025 EAGLE DESIGN
    drawEagle(ctx, x, y) {
        const time = Date.now() * 0.003;
        const centerX = x + this.tileSize/2;
        const centerY = y + this.tileSize/2;

        ctx.save();

        // Golden gradient background
        const bgGradient = ctx.createRadialGradient(centerX - 8, centerY - 8, 0, centerX, centerY, this.tileSize/2);
        bgGradient.addColorStop(0, '#FEF3C7');
        bgGradient.addColorStop(0.3, '#FDE047');
        bgGradient.addColorStop(0.7, '#EAB308');
        bgGradient.addColorStop(1, '#CA8A04');

        ctx.fillStyle = bgGradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);

        // Animated pulse
        const pulseIntensity = 0.4 + 0.3 * Math.sin(time * 2);
        ctx.shadowColor = '#EAB308';
        ctx.shadowBlur = 15 * pulseIntensity;
        ctx.strokeStyle = `rgba(234, 179, 8, ${pulseIntensity})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 3, y + 3, this.tileSize - 6, this.tileSize - 6);

        // Sleek eagle body
        const bodyGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 12);
        bodyGradient.addColorStop(0, '#92400E');
        bodyGradient.addColorStop(0.5, '#B45309');
        bodyGradient.addColorStop(1, '#78350F');

        ctx.fillStyle = bodyGradient;
        ctx.beginPath();
        ctx.ellipse(centerX, centerY + 2, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Modern wings
        const wingGradient = ctx.createLinearGradient(centerX - 15, centerY, centerX + 15, centerY);
        wingGradient.addColorStop(0, '#D97706');
        wingGradient.addColorStop(0.5, '#B45309');
        wingGradient.addColorStop(1, '#D97706');

        ctx.fillStyle = wingGradient;

        // Left wing
        ctx.beginPath();
        ctx.moveTo(centerX - 5, centerY);
        ctx.lineTo(centerX - 15, centerY - 8);
        ctx.lineTo(centerX - 18, centerY + 4);
        ctx.lineTo(centerX - 8, centerY + 6);
        ctx.closePath();
        ctx.fill();

        // Right wing
        ctx.beginPath();
        ctx.moveTo(centerX + 5, centerY);
        ctx.lineTo(centerX + 15, centerY - 8);
        ctx.lineTo(centerX + 18, centerY + 4);
        ctx.lineTo(centerX + 8, centerY + 6);
        ctx.closePath();
        ctx.fill();

        // Sleek head
        const headGradient = ctx.createRadialGradient(centerX - 1, centerY - 10, 0, centerX, centerY - 8, 8);
        headGradient.addColorStop(0, '#FFFFFF');
        headGradient.addColorStop(0.6, '#F3F4F6');
        headGradient.addColorStop(1, '#E5E7EB');

        ctx.fillStyle = headGradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY - 8, 7, 0, Math.PI * 2);
        ctx.fill();

        // Modern beak
        const beakGradient = ctx.createLinearGradient(centerX - 6, centerY - 8, centerX - 2, centerY - 6);
        beakGradient.addColorStop(0, '#F59E0B');
        beakGradient.addColorStop(1, '#D97706');

        ctx.fillStyle = beakGradient;
        ctx.beginPath();
        ctx.moveTo(centerX - 2, centerY - 9);
        ctx.lineTo(centerX - 7, centerY - 7);
        ctx.lineTo(centerX - 2, centerY - 5);
        ctx.closePath();
        ctx.fill();

        // Eye with glow
        ctx.shadowColor = '#3B82F6';
        ctx.shadowBlur = 4;
        ctx.fillStyle = '#1E40AF';
        ctx.beginPath();
        ctx.arc(centerX + 2, centerY - 10, 2, 0, Math.PI * 2);
        ctx.fill();

        // Eye highlight
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(centerX + 3, centerY - 11, 1, 0, Math.PI * 2);
        ctx.fill();

        // Wing details
        ctx.strokeStyle = 'rgba(120, 53, 15, 0.8)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(centerX - 10, centerY - 4);
        ctx.lineTo(centerX - 6, centerY - 2);
        ctx.moveTo(centerX - 12, centerY);
        ctx.lineTo(centerX - 8, centerY + 2);
        ctx.moveTo(centerX + 10, centerY - 4);
        ctx.lineTo(centerX + 6, centerY - 2);
        ctx.moveTo(centerX + 12, centerY);
        ctx.lineTo(centerX + 8, centerY + 2);
        ctx.stroke();

        // Animated aura
        const auraRadius = 20 + 3 * Math.sin(time * 3);
        ctx.strokeStyle = `rgba(234, 179, 8, ${0.2 + 0.3 * Math.sin(time * 2)})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.lineDashOffset = time * 20;
        ctx.beginPath();
        ctx.arc(centerX, centerY, auraRadius, 0, Math.PI * 2);
        ctx.stroke();

        // Protection shield
        if (this.baseProtected) {
            const shieldRadius = this.tileSize/2 - 4;
            const pulseIntensity = 0.6 + 0.4 * Math.sin(time * 4);

            ctx.strokeStyle = `rgba(6, 182, 212, ${pulseIntensity})`;
            ctx.lineWidth = 3;
            ctx.shadowColor = '#06B6D4';
            ctx.shadowBlur = 15 * pulseIntensity;
            ctx.setLineDash([]);

            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const angle = (i / 6) * Math.PI * 2;
                const pointX = centerX + Math.cos(angle) * shieldRadius;
                const pointY = centerY + Math.sin(angle) * shieldRadius;
                if (i === 0) ctx.moveTo(pointX, pointY);
                else ctx.lineTo(pointX, pointY);
            }
            ctx.closePath();
            ctx.stroke();

            // Shield particles
            for (let i = 0; i < 6; i++) {
                const angle = (i / 6) * Math.PI * 2 + time;
                const particleX = centerX + Math.cos(angle) * (shieldRadius + 2);
                const particleY = centerY + Math.sin(angle) * (shieldRadius + 2);
                
                ctx.fillStyle = '#06B6D4';
                ctx.shadowColor = '#06B6D4';
                ctx.shadowBlur = 8;
                ctx.globalAlpha = 0.7 + 0.3 * Math.sin(time * 3 + i);
                
                ctx.beginPath();
                ctx.arc(particleX, particleY, 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        ctx.restore();
    }

    drawDeadEagle(ctx, x, y) {
        const centerX = x + this.tileSize/2;
        const centerY = y + this.tileSize/2;

        // Destruction background
        const destructionGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, this.tileSize/2);
        destructionGradient.addColorStop(0, '#7F1D1D');
        destructionGradient.addColorStop(0.5, '#991B1B');
        destructionGradient.addColorStop(1, '#450A0A');

        ctx.fillStyle = destructionGradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);

        // Explosion fragments
        const fragments = [
            {x: -8, y: -6, size: 4, color: '#DC2626'},
            {x: 6, y: -8, size: 3, color: '#EF4444'},
            {x: -5, y: 8, size: 5, color: '#B91C1C'},
            {x: 8, y: 5, size: 3, color: '#F87171'},
            {x: 0, y: -10, size: 4, color: '#DC2626'},
            {x: -10, y: 2, size: 2, color: '#EF4444'}
        ];

        fragments.forEach(fragment => {
            ctx.fillStyle = fragment.color;
            ctx.shadowColor = fragment.color;
            ctx.shadowBlur = 6;
            ctx.beginPath();
            ctx.arc(centerX + fragment.x, centerY + fragment.y, fragment.size, 0, Math.PI * 2);
            ctx.fill();
        });

        // Central explosion
        ctx.fillStyle = '#450A0A';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
        ctx.fill();

        // Crack pattern
        ctx.strokeStyle = '#1F2937';
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(centerX + Math.cos(angle) * 15, centerY + Math.sin(angle) * 15);
            ctx.stroke();
        }
    }

    darkenColor(color, factor) {
        if (color.startsWith('#')) {
            const hex = color.substring(1);
            const r = Math.floor(parseInt(hex.substr(0, 2), 16) * factor);
            const g = Math.floor(parseInt(hex.substr(2, 2), 16) * factor);
            const b = Math.floor(parseInt(hex.substr(4, 2), 16) * factor);
            return `rgb(${r}, ${g}, ${b})`;
        }
        return color;
    }
}