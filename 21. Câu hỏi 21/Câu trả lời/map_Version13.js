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
        // Initialize empty map
        this.tiles = Array(this.mapSize).fill().map(() => Array(this.mapSize).fill(0));
        
        // Create smart map layout with guaranteed paths
        this.createSmartLayout();
        
        // Store original base walls for protection restoration
        this.storeOriginalBaseWalls();
    }
    
    createSmartLayout() {
        // STEP 1: Create main paths (guaranteed tank movement)
        this.createMainPaths();
        
        // STEP 2: Add strategic walls
        this.addStrategicWalls();
        
        // STEP 3: Add environmental elements (water, bushes)
        this.addEnvironmentalElements();
        
        // STEP 4: Create base area
        this.createBaseArea();
        
        // STEP 5: Verify and fix paths
        this.verifyAndFixPaths();
    }
    
    createMainPaths() {
        // Vertical main paths (left, center, right)
        const verticalPaths = [3, 7, 11];
        verticalPaths.forEach(x => {
            for (let y = 0; y < this.mapSize; y++) {
                this.tiles[y][x] = 0; // Keep clear
            }
        });
        
        // Horizontal main paths
        const horizontalPaths = [3, 7, 11];
        horizontalPaths.forEach(y => {
            for (let x = 0; x < this.mapSize; x++) {
                this.tiles[y][x] = 0; // Keep clear
            }
        });
        
        // Player path from bottom to top (center)
        for (let y = 10; y < this.mapSize; y++) {
            this.tiles[y][7] = 0;
            this.tiles[y][6] = 0;
            this.tiles[y][8] = 0;
        }
    }
    
    addStrategicWalls() {
        // Add brick walls in strategic locations
        const wallPositions = [
            // Corner fortifications
            {x: 1, y: 1, w: 2, h: 2, type: 1},
            {x: 12, y: 1, w: 2, h: 2, type: 1},
            {x: 1, y: 12, w: 2, h: 2, type: 1},
            {x: 12, y: 12, w: 2, h: 2, type: 1},
            
            // Mid-map obstacles
            {x: 5, y: 5, w: 2, h: 1, type: 1},
            {x: 8, y: 5, w: 2, h: 1, type: 1},
            {x: 5, y: 9, w: 2, h: 1, type: 1},
            {x: 8, y: 9, w: 2, h: 1, type: 1},
            
            // Steel walls (harder to destroy)
            {x: 6, y: 2, w: 3, h: 1, type: 2},
            {x: 2, y: 6, w: 1, h: 3, type: 2},
            {x: 12, y: 6, w: 1, h: 3, type: 2}
        ];
        
        wallPositions.forEach(wall => {
            this.placeWallBlock(wall.x, wall.y, wall.w, wall.h, wall.type);
        });
    }
    
    addEnvironmentalElements() {
        // Add water obstacles (can't pass through)
        const waterAreas = [
            {x: 0, y: 5, w: 2, h: 2},
            {x: 13, y: 5, w: 2, h: 2},
            {x: 0, y: 8, w: 2, h: 2},
            {x: 13, y: 8, w: 2, h: 2}
        ];
        
        waterAreas.forEach(water => {
            this.placeEnvironmentBlock(water.x, water.y, water.w, water.h, 3);
        });
        
        // Add bushes (can hide tanks) - only in safe locations
        const bushPositions = [
            {x: 4, y: 4}, {x: 10, y: 4},
            {x: 4, y: 10}, {x: 10, y: 10},
            {x: 1, y: 7}, {x: 13, y: 7},
            {x: 7, y: 1}, {x: 7, y: 2}
        ];
        
        bushPositions.forEach(bush => {
            if (this.tiles[bush.y][bush.x] === 0) { // Only if empty
                this.tiles[bush.y][bush.x] = 4;
            }
        });
    }
    
    createBaseArea() {
        // Eagle at bottom center
        this.tiles[13][7] = 5;
        
        // Protective walls around eagle
        const baseWalls = [
            {x: 6, y: 12}, {x: 7, y: 12}, {x: 8, y: 12},
            {x: 6, y: 13}, {x: 8, y: 13},
            {x: 6, y: 14}, {x: 7, y: 14}, {x: 8, y: 14}
        ];
        
        baseWalls.forEach(wall => {
            if (wall.y < this.mapSize && wall.x >= 0 && wall.x < this.mapSize) {
                this.tiles[wall.y][wall.x] = 1;
            }
        });
    }
    
    verifyAndFixPaths() {
        // Ensure player spawn area is clear
        for (let y = 11; y < this.mapSize; y++) {
            for (let x = 5; x <= 9; x++) {
                if (this.tiles[y] && this.tiles[y][x] !== 5) {
                    this.tiles[y][x] = 0;
                }
            }
        }
        
        // Ensure enemy spawn areas are clear
        const spawnAreas = [
            {x: 0, y: 0, w: 3, h: 3},
            {x: 6, y: 0, w: 3, h: 3},
            {x: 12, y: 0, w: 3, h: 3}
        ];
        
        spawnAreas.forEach(area => {
            for (let y = area.y; y < area.y + area.h; y++) {
                for (let x = area.x; x < area.x