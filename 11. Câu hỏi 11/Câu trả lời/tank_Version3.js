class Tank {
    constructor(x, y, isPlayer = false, tankType = 'basic') {
        this.x = x;
        this.y = y;
        this.isPlayer = isPlayer;
        this.tankType = tankType;
        this.size = 30;
        this.direction = 'up';
        this.speed = isPlayer ? 3 : 2.5; // Enemy faster
        this.lastShot = 0;
        this.shotCooldown = this.isPlayer ? 300 : 600; // Enemy shoots more frequently
        
        // Thiết lập armor và power theo loại tank
        if (isPlayer) {
            this.maxArmor = 3;
            this.armor = 3;
            this.power = 1;
        } else {
            this.maxArmor = tankType === 'armored' ? 3 : 1;
            this.armor = this.maxArmor;
            this.power = tankType === 'armored' ? 2 : 1;
        }
        
        // ENHANCED AI properties
        if (!isPlayer) {
            this.aiState = 'hunting'; // 'hunting', 'wandering', 'attacking', 'avoiding'
            this.aiDirection = this.direction;
            this.aiTimer = 0;
            this.aiChangeDirectionTime = Math.random() * 1000 + 500; // Faster direction changes
            
            // Smart targeting
            this.targetX = Math.random() * 720 + 15;
            this.targetY = Math.random() * 720 + 15;
            this.lastPlayerPosition = {x: 0, y: 0};
            this.playerLostTime = 0;
            
            // Movement behavior
            this.stuckTime = 0;
            this.lastPosition = {x: this.x, y: this.y};
            this.movementHistory = [];
            
            // Combat behavior
            this.aggressiveness = Math.random() * 0.5 + 0.3; // 0.3 to 0.8
            this.detectionRange = tankType === 'armored' ? 300 : 250;
            this.shootAccuracy = tankType === 'armored' ? 0.8 : 0.6;
        }
        
        this.active = true;
        this.invulnerable = false;
        this.invulnerabilityTime = 0;
    }
    
    update(gameMap, playerTank = null, enemies = [], bullets = []) {
        if (!this.active) return;
        
        // Cập nhật invulnerability
        if (this.invulnerable) {
            this.invulnerabilityTime -= 16;
            if (this.invulnerabilityTime <= 0) {
                this.invulnerable = false;
            }
        }
        
        if (!this.isPlayer) {
            this.updateEnhancedAI(gameMap, playerTank, enemies, bullets);
        }
    }
    
    updateEnhancedAI(gameMap, playerTank, enemies, bullets) {
        this.aiTimer += 16;
        
        // Update movement history for stuck detection
        if (this.aiTimer % 500 === 0) {
            this.movementHistory.push({x: this.x, y: this.y, time: Date.now()});
            if (this.movementHistory.length > 4) {
                this.movementHistory.shift();
            }
        }
        
        // Check if stuck
        if (Math.abs(this.x - this.lastPosition.x) < 5 && Math.abs(this.y - this.lastPosition.y) < 5) {
            this.stuckTime += 16;
        } else {
            this.stuckTime = 0;
            this.lastPosition = {x: this.x, y: this.y};
        }
        
        // SMART AI STATE MACHINE
        if (playerTank) {
            const distanceToPlayer = this.getDistanceToPlayer(playerTank);
            const canSeePlayer = this.canSeePlayer(playerTank, gameMap);
            
            // Update AI state based on situation
            if (canSeePlayer && distanceToPlayer < this.detectionRange) {
                this.aiState = 'attacking';
                this.lastPlayerPosition = {x: playerTank.x, y: playerTank.y};
                this.playerLostTime = 0;
            } else if (this.playerLostTime < 2000) {
                this.aiState = 'hunting'; // Hunt last known position
                this.playerLostTime += 16;
            } else {
                this.aiState = 'wandering';
            }
            
            // Avoid incoming bullets
            if (this.shouldAvoidBullets(bullets)) {
                this.aiState = 'avoiding';
            }
            
            // Execute behavior based on state
            switch(this.aiState) {
                case 'attacking':
                    this.attackBehavior(playerTank, gameMap, enemies);
                    break;
                case 'hunting':
                    this.huntBehavior(gameMap, enemies);
                    break;
                case 'avoiding':
                    this.avoidBehavior(bullets, gameMap, enemies);
                    break;
                case 'wandering':
                    this.wanderBehavior(gameMap, enemies);
                    break;
            }
            
            // Smart shooting
            if (this.shouldShoot(playerTank, gameMap)) {
                return this.shoot();
            }
        } else {
            // No player, just wander
            this.wanderBehavior(gameMap, enemies);
        }
        
        return null;
    }
    
    attackBehavior(playerTank, gameMap, enemies) {
        const dx = playerTank.x - this.x;
        const dy = playerTank.y - this.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        // Get optimal direction to player
        let targetDirection;
        if (Math.abs(dx) > Math.abs(dy)) {
            targetDirection = dx > 0 ? 'right' : 'left';
        } else {
            targetDirection = dy > 0 ? 'down' : 'up';
        }
        
        // Try to flank player sometimes
        if (Math.random() < 0.2 && distance < 200) {
            const flankDirections = this.getFlankDirections(targetDirection);
            if (flankDirections.length > 0) {
                targetDirection = flankDirections[Math.floor(Math.random() * flankDirections.length)];
            }
        }
        
        // Move towards player or try alternative routes if blocked
        if (!this.move(targetDirection, gameMap, enemies)) {
            const alternatives = this.getAlternativeDirections(targetDirection);
            for (let altDir of alternatives) {
                if (this.move(altDir, gameMap, enemies)) {
                    break;
                }
            }
        }
        
        // Face player for shooting
        this.faceTarget(playerTank.x + playerTank.size/2, playerTank.y + playerTank.size/2);
    }
    
    huntBehavior(gameMap, enemies) {
        // Move towards last known player position
        const dx = this.lastPlayerPosition.x - this.x;
        const dy = this.lastPlayerPosition.y - this.y;
        
        let targetDirection;
        if (Math.abs(dx) > Math.abs(dy)) {
            targetDirection = dx > 0 ? 'right' : 'left';
        } else {
            targetDirection = dy > 0 ? 'down' : 'up';
        }
        
        if (!this.move(targetDirection, gameMap, enemies)) {
            // If blocked, try alternatives
            const alternatives = this.getAlternativeDirections(targetDirection);
            for (let altDir of alternatives) {
                if (this.move(altDir, gameMap, enemies)) {
                    break;
                }
            }
        }
        
        // If reached last known position, start wandering
        if (Math.abs(dx) < 50 && Math.abs(dy) < 50) {
            this.aiState = 'wandering';
        }
    }
    
    avoidBehavior(bullets, gameMap, enemies) {
        // Find safest direction
        const directions = ['up', 'down', 'left', 'right'];
        let safestDirection = null;
        let maxSafety = -1;
        
        for (let dir of directions) {
            const safety = this.calculateDirectionSafety(dir, bullets, gameMap);
            if (safety > maxSafety) {
                maxSafety = safety;
                safestDirection = dir;
            }
        }
        
        if (safestDirection && this.move(safestDirection, gameMap, enemies)) {
            // Successfully avoided
        } else {
            // Can't avoid, try random direction
            this.wanderBehavior(gameMap, enemies);
        }
    }
    
    wanderBehavior(gameMap, enemies) {
        // Intelligent wandering - avoid getting stuck
        if (this.stuckTime > 1000 || this.aiTimer > this.aiChangeDirectionTime) {
            // If stuck, try all directions
            if (this.stuckTime > 1000) {
                const directions = ['up', 'down', 'left', 'right'];
                const currentDirIndex = directions.indexOf(this.aiDirection);
                
                // Try perpendicular directions first
                const perpendicularDirs = this.getPerpendicularDirections(this.aiDirection);
                for (let dir of perpendicularDirs) {
                    if (this.move(dir, gameMap, enemies)) {
                        this.aiDirection = dir;
                        this.stuckTime = 0;
                        return;
                    }
                }
                
                // Try opposite direction
                const oppositeDir = this.getOppositeDirection(this.aiDirection);
                if (this.move(oppositeDir, gameMap, enemies)) {
                    this.aiDirection = oppositeDir;
                    this.stuckTime = 0;
                    return;
                }
            } else {
                // Regular direction change
                const directions = ['up', 'down', 'left', 'right'];
                // Prefer continuing straight or slight turns
                const preferredDirs = [this.aiDirection, ...this.getPerpendicularDirections(this.aiDirection)];
                
                for (let dir of preferredDirs) {
                    if (this.move(dir, gameMap, enemies)) {
                        this.aiDirection = dir;
                        break;
                    }
                }
            }
            
            this.aiTimer = 0;
            this.aiChangeDirectionTime = Math.random() * 1500 + 500;
        } else {
            // Continue current direction
            if (!this.move(this.aiDirection, gameMap, enemies)) {
                // Blocked, change direction immediately
                this.aiTimer = this.aiChangeDirectionTime;
            }
        }
    }
    
    shouldShoot(playerTank, gameMap) {
        if (!this.canShoot()) return false;
        
        // Check if player is in line of sight and in shooting direction
        const inLineOfSight = this.isInLineOfSight(playerTank, gameMap);
        if (!inLineOfSight) return false;
        
        // Random shooting based on aggressiveness and accuracy
        const shootChance = this.aggressiveness * this.shootAccuracy;
        return Math.random() < shootChance * 0.02; // Adjust frequency
    }
    
    // HELPER METHODS
    getDistanceToPlayer(playerTank) {
        const dx = playerTank.x - this.x;
        const dy = playerTank.y - this.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    canSeePlayer(playerTank, gameMap) {
        // Simple line of sight check
        const steps = 20;
        const dx = (playerTank.x - this.x) / steps;
        const dy = (playerTank.y - this.y) / steps;
        
        for (let i = 1; i < steps; i++) {
            const checkX = this.x + dx * i;
            const checkY = this.y + dy * i;
            
            if (gameMap.checkCollision(checkX, checkY, 5, 5)) {
                return false;
            }
        }
        return true;
    }
    
    isInLineOfSight(playerTank, gameMap) {
        const playerCenterX = playerTank.x + playerTank.size / 2;
        const playerCenterY = playerTank.y + playerTank.size / 2;
        const myCenterX = this.x + this.size / 2;
        const myCenterY = this.y + this.size / 2;
        
        const tolerance = 40; // Shooting tolerance
        
        switch(this.direction) {
            case 'up':
                return playerCenterY < myCenterY && Math.abs(playerCenterX - myCenterX) < tolerance;
            case 'down':
                return playerCenterY > myCenterY && Math.abs(playerCenterX - myCenterX) < tolerance;
            case 'left':
                return playerCenterX < myCenterX && Math.abs(playerCenterY - myCenterY) < tolerance;
            case 'right':
                return playerCenterX > myCenterX && Math.abs(playerCenterY - myCenterY) < tolerance;
        }
        return false;
    }
    
    shouldAvoidBullets(bullets) {
        for (let bullet of bullets) {
            if (bullet.isPlayerBullet && this.isBulletThreatening(bullet)) {
                return true;
            }
        }
        return false;
    }
    
    isBulletThreatening(bullet) {
        const futureX = bullet.x + bullet.speed * 20 * (bullet.direction === 'left' ? -1 : bullet.direction === 'right' ? 1 : 0);
        const futureY = bullet.y + bullet.speed * 20 * (bullet.direction === 'up' ? -1 : bullet.direction === 'down' ? 1 : 0);
        
        const distance = Math.sqrt((futureX - this.x) ** 2 + (futureY - this.y) ** 2);
        return distance < 80;
    }
    
    calculateDirectionSafety(direction, bullets, gameMap) {
        const testX = this.x + (direction === 'left' ? -30 : direction === 'right' ? 30 : 0);
        const testY = this.y + (direction === 'up' ? -30 : direction === 'down' ? 30 : 0);
        
        // Check if direction is blocked
        if (gameMap.checkCollision(testX, testY, this.size, this.size)) {
            return -1;
        }
        
        // Calculate safety based on bullet positions
        let safety = 100;
        for (let bullet of bullets) {
            if (bullet.isPlayerBullet) {
                const distance = Math.sqrt((bullet.x - testX) ** 2 + (bullet.y - testY) ** 2);
                safety -= Math.max(0, 100 - distance);
            }
        }
        
        return safety;
    }
    
    faceTarget(targetX, targetY) {
        const dx = targetX - (this.x + this.size/2);
        const dy = targetY - (this.y + this.size/2);
        
        if (Math.abs(dx) > Math.abs(dy)) {
            this.direction = dx > 0 ? 'right' : 'left';
        } else {
            this.direction = dy > 0 ? 'down' : 'up';
        }
    }
    
    getFlankDirections(targetDirection) {
        const flankMap = {
            'up': ['left', 'right'],
            'down': ['left', 'right'],
            'left': ['up', 'down'],
            'right': ['up', 'down']
        };
        return flankMap[targetDirection] || [];
    }
    
    getAlternativeDirections(preferredDirection) {
        const allDirections = ['up', 'down', 'left', 'right'];
        const alternatives = allDirections.filter(dir => dir !== preferredDirection);
        
        // Sort by preference (perpendicular first, then opposite)
        const perpendicular = this.getPerpendicularDirections(preferredDirection);
        const opposite = this.getOppositeDirection(preferredDirection);
        
        return [...perpendicular, opposite];
    }
    
    getPerpendicularDirections(direction) {
        const perpMap = {
            'up': ['left', 'right'],
            'down': ['left', 'right'],
            'left': ['up', 'down'],
            'right': ['up', 'down']
        };
        return perpMap[direction] || [];
    }
    
    getOppositeDirection(direction) {
        const oppositeMap = {
            'up': 'down',
            'down': 'up',
            'left': 'right',
            'right': 'left'
        };
        return oppositeMap[direction];
    }
    
    move(direction, gameMap, otherTanks = []) {
        const oldX = this.x;
        const oldY = this.y;
        
        // Set direction first
        this.direction = direction;
        
        let newX = this.x;
        let newY = this.y;
        
        switch(direction) {
            case 'up': 
                newY -= this.speed; 
                break;
            case 'down': 
                newY += this.speed; 
                break;
            case 'left': 
                newX -= this.speed; 
                break;
            case 'right': 
                newX += this.speed; 
                break;
        }
        
        // Kiểm tra biên màn hình
        if (newX < 0 || newX + this.size > 750 || newY < 0 || newY + this.size > 750) {
            return false;
        }
        
        // Kiểm tra va chạm với map
        if (gameMap && gameMap.checkCollision(newX, newY, this.size, this.size)) {
            return false;
        }
        
        // Kiểm tra va chạm với tank khác (chỉ enemy vs enemy)
        if (!this.isPlayer) {
            for (let tank of otherTanks) {
                if (tank !== this && tank.active && !tank.isPlayer) {
                    if (this.checkCollision(newX, newY, tank.x, tank.y, this.size, this.size)) {
                        return false;
                    }
                }
            }
        }
        
        // Nếu không có va chạm, cập nhật vị trí
        this.x = newX;
        this.y = newY;
        
        return true;
    }
    
    shoot() {
        if (!this.canShoot()) return null;
        
        this.lastShot = Date.now();
        
        let bulletX = this.x + this.size/2;
        let bulletY = this.y + this.size/2;
        
        // Điều chỉnh vị trí đạn theo hướng
        switch(this.direction) {
            case 'up': 
                bulletY = this.y; 
                break;
            case 'down': 
                bulletY = this.y + this.size; 
                break;
            case 'left': 
                bulletX = this.x; 
                break;
            case 'right': 
                bulletX = this.x + this.size; 
                break;
        }
        
        return new Bullet(bulletX, bulletY, this.direction, this.power, this.isPlayer);
    }
    
    canShoot() {
        return Date.now() - this.lastShot > this.shotCooldown;
    }
    
    takeDamage(damage) {
        if (this.invulnerable) return false;
        
        this.armor -= damage;
        
        if (this.armor <= 0) {
            if (this.isPlayer) {
                // Player mất 1 mạng, respawn với armor đầy
                this.armor = this.maxArmor;
                this.invulnerable = true;
                this.invulnerabilityTime = 2000;
                return 'respawn';
            } else {
                this.active = false;
                return 'destroyed';
            }
        } else {
            this.invulnerable = true;
            this.invulnerabilityTime = 500;
            return 'hit';
        }
    }
    
    draw(ctx) {
        if (!this.active) return;
        
        ctx.save();
        
        // Hiệu ứng nhấp nháy khi invulnerable
        if (this.invulnerable) {
            ctx.globalAlpha = 0.5 + 0.5 * Math.sin(Date.now() * 0.01);
        }
        
        // Vẽ tank body với màu theo AI state
        if (this.isPlayer) {
            ctx.fillStyle = '#4ecdc4';
        } else {
            // Different colors based on AI state for debugging
            let baseColor = this.tankType === 'armored' ? '#e74c3c' : '#e67e22';
            
            // Subtle state indication
            switch(this.aiState) {
                case 'attacking':
                    baseColor = this.tankType === 'armored' ? '#c0392b' : '#d35400'; // Darker when attacking
                    break;
                case 'hunting':
                    baseColor = this.tankType === 'armored' ? '#e74c3c' : '#e67e22'; // Normal
                    break;
                case 'avoiding':
                    baseColor = this.tankType === 'armored' ? '#f39c12' : '#f39c12'; // Yellow when avoiding
                    break;
            }
            ctx.fillStyle = baseColor;
        }
        
        ctx.fillRect(this.x, this.y, this.size, this.size);
        
        // Vẽ armor indicators
        const armorBarWidth = this.size;
        const armorBarHeight = 4;
        ctx.fillStyle = '#2d3436';
        ctx.fillRect(this.x, this.y - 8, armorBarWidth, armorBarHeight);
        
        ctx.fillStyle = '#00b894';
        const armorRatio = this.armor / this.maxArmor;
        ctx.fillRect(this.x, this.y - 8, armorBarWidth * armorRatio, armorBarHeight);
        
        // Vẽ nòng pháo
        ctx.fillStyle = '#2d3436';
        const cannonLength = 20;
        const cannonWidth = 4;
        
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2;
        
        switch(this.direction) {
            case 'up':
                ctx.fillRect(centerX - cannonWidth/2, this.y - cannonLength/2, cannonWidth, cannonLength);
                break;
            case 'down':
                ctx.fillRect(centerX - cannonWidth/2, this.y + this.size - cannonLength/2, cannonWidth, cannonLength);
                break;
            case 'left':
                ctx.fillRect(this.x - cannonLength/2, centerY - cannonWidth/2, cannonLength, cannonWidth);
                break;
            case 'right':
                ctx.fillRect(this.x + this.size - cannonLength/2, centerY - cannonWidth/2, cannonLength, cannonWidth);
                break;
        }
        
        // Vẽ power level cho player
        if (this.isPlayer && this.power > 1) {
            ctx.fillStyle = '#ffd700';
            ctx.font = '12px Arial';
            ctx.fillText(`P${this.power}`, this.x, this.y - 12);
        }
        
        ctx.restore();
    }
    
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.size,
            height: this.size
        };
    }
    
    checkCollision(x1, y1, x2, y2, w, h) {
        return x1 < x2 + w && x1 + w > x2 && y1 < y2 + h && y1 + h > y2;
    }
}