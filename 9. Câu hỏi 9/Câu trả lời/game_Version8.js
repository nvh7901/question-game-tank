// ... (giữ nguyên phần đầu của game.js) ...

    spawnEnemies() {
        if (this.enemies.length >= this.maxEnemiesOnScreen) return;
        if (this.basicTanksRemaining <= 0 && this.armoredTanksRemaining <= 0) return;
        
        // Fixed spawn positions with guaranteed clear areas
        const spawnPositions = [
            {x: 2, y: 2},   // Top left - map coordinates
            {x: 7, y: 2},   // Top center  
            {x: 12, y: 2}   // Top right
        ];
        
        for (let pos of spawnPositions) {
            if (this.enemies.length >= this.maxEnemiesOnScreen) break;
            if (this.basicTanksRemaining <= 0 && this.armoredTanksRemaining <= 0) break;
            
            // Convert map coordinates to pixel coordinates
            const pixelX = pos.x * this.map.tileSize;
            const pixelY = pos.y * this.map.tileSize;
            
            // Check if any existing enemy is too close
            let canSpawn = true;
            for (let enemy of this.enemies) {
                if (Math.abs(enemy.x - pixelX) < 100 && Math.abs(enemy.y - pixelY) < 100) {
                    canSpawn = false;
                    break;
                }
            }
            
            // Double check that the area is completely clear using map method
            if (canSpawn && this.map.isAreaClearForTank(pos.x, pos.y, 2)) {
                let tankType = 'basic';
                if (this.armoredTanksRemaining > 0 && (this.basicTanksRemaining === 0 || Math.random() < 0.5)) {
                    tankType = 'armored';
                    this.armoredTanksRemaining--;
                } else if (this.basicTanksRemaining > 0) {
                    tankType = 'basic';
                    this.basicTanksRemaining--;
                } else {
                    continue;
                }
                
                const enemy = new Tank(pixelX, pixelY, false, tankType);
                this.enemies.push(enemy);
                console.log(`Enemy spawned immediately: ${tankType} at CLEAR area (${pixelX}, ${pixelY})`);
                break; // Spawn one at a time
            } else {
                console.log(`Spawn blocked at (${pixelX}, ${pixelY}) - area not clear`);
            }
        }
    }

// ... (giữ nguyên phần còn lại của game.js) ...