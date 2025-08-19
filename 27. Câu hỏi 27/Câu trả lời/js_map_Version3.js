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

        // 🎯 FIX: Create guaranteed paths FIRST
        this.createGuaranteedPaths();
        this.reserveSpawnAreas();
        this.generateRandomMapWithPaths(); // New method
        this.createBase();
    }

    // 🛣️ NEW: Create guaranteed paths for tank movement
    createGuaranteedPaths() {
        console.log('Creating guaranteed paths for tank movement...');
        
        // Main vertical paths - NEVER blocked
        const mainVerticalPaths = [3, 7, 11]; // Left, Center, Right corridors
        
        mainVerticalPaths.forEach(x => {
            for (let y = 0; y < this.mapSize; y++) {
                this.tiles[y][x] = -1; // Special marker for "NEVER BLOCK"
            }
        });

        // Main horizontal paths - NEVER blocked  
        const mainHorizontalPaths = [3, 7, 11];
        
        mainHorizontalPaths.forEach(y => {
            for (let x = 0; x < this.mapSize; x++) {
                this.tiles[y][x] = -1; // Special marker for "NEVER BLOCK"
            }
        });

        // 🎯 CRITICAL: Player path from bottom to top (center route)
        // This ensures player can ALWAYS move from spawn to top
        for (let y = 10; y < this.mapSize; y++) {
            this.tiles[y][6] = -1; // Left of center
            this.tiles[y][7] = -1; // Center
            this.tiles[y][8] = -1; // Right of center
        }

        // Additional safety paths (cross-connections)
        for (let x = 5; x <= 9; x++) {
            this.tiles[5][x] = -1; // Horizontal connector at y=5
            this.tiles[9][x] = -1; // Horizontal connector at y=9
        }

        console.log('Guaranteed paths created - Player can always reach top!');
    }

    reserveSpawnAreas() {
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;

        // Player spawn area - EXTRA LARGE to ensure movement
        for (let dx = -4; dx <= 4; dx++) {
            for (let dy = -5; dy <= 2; dy++) { // 🎯 Extended upward
                const x = baseX + dx;
                const y = baseY + dy;
                if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                    this.tiles[y][x] = 99; // Reserved - NEVER place obstacles here
                }
            }
        }

        // Enemy spawn areas - also protected
        const enemySpawns = [{x: 2, y: 2}, {x: 7, y: 2}, {x: 12, y: 2}];
        for (let spawn of enemySpawns) {
            for (let dx = -2; dx <= 2; dx++) {
                for (let dy = -2; dy <= 3; dy++) { // 🎯 Extended downward
                    const x = spawn.x + dx;
                    const y = spawn.y + dy;
                    if (x >= 0 && x < this.mapSize && y >= 0 && y < this.mapSize) {
                        this.tiles[y][x] = 99; // Reserved
                    }
                }
            }
        }
    }

    // 🎯 NEW: Generate map while respecting paths
    generateRandomMapWithPaths() {
        console.log('Generating smart map with guaranteed paths...');
        
        this.generateSmartWater();
        this.generateSmartBushes();
        this.generateSmartBricks();
        this.generateSmartSteels();
        
        console.log('Smart map generated - all paths preserved!');
    }

    generateSmartWater() {
        const numWaterPatches = Math.floor(Math.random() * 12) + 8; // Reduced slightly

        for (let patch = 0; patch < numWaterPatches; patch++) {
            const centerX = Math.floor(Math.random() * this.mapSize);
            const centerY = Math.floor(Math.random() * this.mapSize);

            // 🎯 SMART: Only place if safe
            if (this.canPlaceObstacle(centerX, centerY)) {
                this.tiles[centerY][centerX] = 3;
                
                // Create smaller water patterns to avoid blocking
                const patchType = Math.floor(Math.random() * 3); // Reduced types
                switch(patchType) {
                    case 1: // Small cross
                        if (this.canPlaceObstacle(centerX + 1, centerY)) this.tiles[centerY][centerX + 1] = 3;
                        if (this.canPlaceObstacle(centerX - 1, centerY)) this.tiles[centerY][centerX - 1] = 3;
                        if (this.canPlaceObstacle(centerX, centerY + 1)) this.tiles[centerY + 1][centerX] = 3;
                        if (this.canPlaceObstacle(centerX, centerY - 1)) this.tiles[centerY - 1][centerX] = 3;
                        break;
                    case 2: // Small L
                        if (this.canPlaceObstacle(centerX + 1, centerY)) this.tiles[centerY][centerX + 1] = 3;
                        if (this.canPlaceObstacle(centerX, centerY + 1)) this.tiles[centerY + 1][centerX] = 3;
                        break;
                    // No large rectangles that might block paths
                }
            }
        }
    }

    generateSmartBushes() {
        const numBushPatches = Math.floor(Math.random() * 15) + 10; // Slightly reduced

        for (let patch = 0; patch < numBushPatches; patch++) {
            const centerX = Math.floor(Math.random() * this.mapSize);
            const centerY = Math.floor(Math.random() * this.mapSize);

            if (this.canPlaceObstacle(centerX, centerY)) {
                this.tiles[centerY][centerX] = 4;

                // Smaller bush clusters to avoid path blocking
                const clusterSize = Math.floor(Math.random() * 3) + 1; // Max 4 bushes per cluster
                for (let i = 0; i < clusterSize; i++) {
                    const offsetX = Math.floor(Math.random() * 3) - 1;
                    const offsetY = Math.floor(Math.random() * 3) - 1;
                    const bushX = centerX + offsetX;
                    const bushY = centerY + offsetY;

                    if (this.canPlaceObstacle(bushX, bushY)) {
                        this.tiles[bushY][bushX] = 4;
                    }
                }
            }
        }
    }

    generateSmartBricks() {
        const numBricks = Math.floor(Math.random() * 8) + 10; // Reduced to avoid blocking

        for (let i = 0; i < numBricks; i++) {
            let attempts = 0;
            let placed = false;

            while (!placed && attempts < 30) { // Reduced attempts
                const x = Math.floor(Math.random() * this.mapSize);
                const y = Math.floor(Math.random() * this.mapSize);

                if (this.canPlaceObstacle(x, y)) {
                    this.tiles[y][x] = 1;
                    placed = true;

                    // Only small formations to avoid blocking
                    if (Math.random() < 0.2) { // Reduced probability
                        const formation = Math.floor(Math.random() * 2); // Only 2 types
                        switch(formation) {
                            case 0: // Single extra brick
                                const directions = [{x: 1, y: 0}, {x: -1, y: 0}, {x: 0, y: 1}, {x: 0, y: -1}];
                                const dir = directions[Math.floor(Math.random() * 4)];
                                if (this.canPlaceObstacle(x + dir.x, y + dir.y)) {
                                    this.tiles[y + dir.y][x + dir.x] = 1;
                                }
                                break;
                            case 1: // Tiny L
                                if (this.canPlaceObstacle(x + 1, y) && this.canPlaceObstacle(x, y + 1)) {
                                    this.tiles[y][x + 1] = 1;
                                    this.tiles[y + 1][x] = 1;
                                }
                                break;
                        }
                    }
                }
                attempts++;
            }
        }
    }

    generateSmartSteels() {
        const numSteels = Math.floor(Math.random() * 4) + 3; // Reduced

        for (let i = 0; i < numSteels; i++) {
            let attempts = 0;
            let placed = false;

            while (!placed && attempts < 30) {
                const x = Math.floor(Math.random() * this.mapSize);
                const y = Math.floor(Math.random() * this.mapSize);

                if (this.canPlaceObstacle(x, y)) {
                    this.tiles[y][x] = 2;
                    placed = true;
                    // No steel pairs to avoid blocking
                }
                attempts++;
            }
        }
    }

    // 🎯 SMART: Can we place obstacle without blocking paths?
    canPlaceObstacle(x, y) {
        // Check bounds
        if (x < 0 || x >= this.mapSize || y < 0 || y >= this.mapSize) return false;
        
        // NEVER block guaranteed paths (marked as -1)
        if (this.tiles[y][x] === -1) return false;
        
        // NEVER block reserved spawn areas (marked as 99)
        if (this.tiles[y][x] === 99) return false;
        
        // Don't place on already occupied tiles
        if (this.tiles[y][x] !== 0) return false;
        
        // 🎯 EXTRA SAFETY: Don't place near main paths
        const mainPaths = [3, 7, 11];
        if (mainPaths.includes(x) || mainPaths.includes(y)) return false;
        
        // Don't place in player corridor (x = 6, 7, 8 for y > 10)
        if (y >= 10 && x >= 6 && x <= 8) return false;
        
        return true;
    }

    createBase() {
        const baseX = Math.floor(this.mapSize / 2);
        const baseY = this.mapSize - 1;

        // Clear spawn areas (convert -1 and 99 back to 0)
        for (let y = 0; y < this.mapSize; y++) {
            for (let x = 0; x < this.mapSize; x++) {
                if (this.tiles[y][x] === -1 || this.tiles[y][x] === 99) {
                    this.tiles[y][x] = 0; // Clear guaranteed paths and spawn areas
                }
            }
        }

        // Place eagle
        this.tiles[baseY][baseX] = 5;
        this.createBaseWalls();
        this.saveOriginalBaseWalls();
    }

    // ... rest of the methods remain the same from previous code ...
}