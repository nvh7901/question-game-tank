// Add this method to Game class to debug tank info
spawnEnemies() {
    if (this.enemies.length >= this.maxEnemiesOnScreen) return;
    if (this.basicTanksRemaining <= 0 && this.armoredTanksRemaining <= 0) return;

    const spawnPositions = [
        {x: 2, y: 2},
        {x: 7, y: 2},
        {x: 12, y: 2}
    ];

    for (let pos of spawnPositions) {
        if (this.enemies.length >= this.maxEnemiesOnScreen) break;
        if (this.basicTanksRemaining <= 0 && this.armoredTanksRemaining <= 0) break;

        const pixelX = pos.x * this.map.tileSize;
        const pixelY = pos.y * this.map.tileSize;

        let canSpawn = true;
        for (let enemy of this.enemies) {
            if (Math.abs(enemy.x - pixelX) < 100 && Math.abs(enemy.y - pixelY) < 100) {
                canSpawn = false;
                break;
            }
        }

        if (canSpawn && this.map.isAreaClearForTank(pos.x, pos.y, 2)) {
            let tankType = 'basic';
            if (this.armoredTanksRemaining > 0 && (this.basicTanksRemaining === 0 || Math.random() < 0.5)) {
                tankType = 'armored';
                this.armoredTanksRemaining--;
                console.log(`🛡️ Spawning ARMORED tank with 3 HP at (${pixelX}, ${pixelY})`);
            } else if (this.basicTanksRemaining > 0) {
                tankType = 'basic';
                this.basicTanksRemaining--;
                console.log(`⚪ Spawning BASIC tank with 1 HP at (${pixelX}, ${pixelY})`);
            } else {
                continue;
            }

            const enemy = new Tank(pixelX, pixelY, false, tankType);
            this.enemies.push(enemy);
            console.log(`Tank spawned: Type=${tankType}, MaxArmor=${enemy.maxArmor}, CurrentArmor=${enemy.armor}`);
            break;
        }
    }
}