class Tank {
    constructor(x, y, isPlayer = false, tankType = 'basic') {
        this.x = x;
        this.y = y;
        this.isPlayer = isPlayer;
        this.tankType = tankType;
        this.size = 30;
        this.direction = 'up';
        this.speed = isPlayer ? 3 : 2; // Giảm tốc độ enemy xuống
        this.lastShot = 0;
        this.shotCooldown = this.isPlayer ? 300 : 700; // Giảm tốc độ bắn
        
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
        
        // MEDIUM AI properties - Đơn giản hóa
        if (!isPlayer) {
            this.aiDirection = this.direction;
            this.aiTimer = 0;
            this.aiChangeDirectionTime = Math.random() * 2000 + 1000; // Chậm lại
            
            // Simplified targeting
            this.targetX = Math.random() * 720 + 15;
            this.targetY = Math.random() * 720 + 15;
            
            // Movement behavior - Đơn giản
            this.stuckTime = 0;
            this.lastPosition = {x: this.x, y: this.y};
            this.consecutiveDirectionTime = 0;
            
            // Medium combat behavior
            this.detectionRange = 200; // Giảm tầm nhìn
            this.shootAccuracy = 0.4; // Giảm độ chính xác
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
            this.updateMediumAI(gameMap, playerTank, enemies, bullets);
        }
    }
    
    updateMediumAI(gameMap, playerTank, enemies, bullets) {
        this.aiTimer += 16;
        this.consecutiveDirectionTime += 16;
        
        // Check if stuck (đơn giản hóa)
        if (Math.abs(this.x - this.lastPosition.x) < 2 && Math.abs(this.y - this.lastPosition.y) < 2) {
            this.stuckTime += 16;
        } else {
            this.stuckTime = 0;
            this.lastPosition = {x: this.x, y: this.y};
        }
        
        // SIMPLE AI BEHAVIOR
        let shouldChangeDirection = false;
        let newDirection = this.aiDirection;
        
        if (playerTank) {
            const distanceToPlayer = this.getDistanceToPlayer(playerTank);
            const canSeePlayer = this.canSeePlayer(playerTank, gameMap);
            
            // Simple player detection
            if (canSeePlayer && distanceToPlayer < this.detectionRange && Math.random() < 0.3) {
                // 30% chance to move towards player
                newDirection = this.getDirectionToPlayer(playerTank);
                shouldChangeDirection = true;
            }
        }
        
        // Change direction periodically or if stuck
        if (this.stuckTime > 800 || this.consecutiveDirectionTime > this.aiChangeDirectionTime) {
            if (this.stuckTime > 800) {
                // If stuck, try perpendicular directions
                const perpDirs = this.getPerpendicularDirections(this.aiDirection);
                newDirection = perpDirs[Math.floor(Math.random() * perpDirs.length)];
            } else {
                // Regular direction change - prefer straight or slight turns
                const directions = ['up', 'down', 'left', 'right'];
                const weights = directions.map(dir => {
                    if (dir === this.aiDirection) return 3; // Prefer continuing
                    if (this.getPerpendicularDirections(this.aiDirection).includes(dir)) return 2; // Then perpendicular
                    return 1; // Then opposite
                });
                
                newDirection = this.weightedRandomChoice(directions, weights);
            }
            shouldChangeDirection = true;
        }
        
        // Try to move
        if (shouldChangeDirection || !this.move(this.aiDirection, gameMap, enemies)) {
            // Try new direction
            if (this.move(newDirection, gameMap, enemies)) {
                this.aiDirection = newDirection;
                this.consecutiveDirectionTime = 0;
                this.stuckTime = 0;
            } else {
                // Try any direction that works
                const directions = ['up', 'down', 'left', 'right'];
                const shuffled = this.shuffleArray(directions);
                
                for (let dir of shuffled) {
                    if (this.move(dir, gameMap, enemies)) {
                        this.aiDirection = dir;
                        this.consecutiveDirectionTime = 0;
                        this.stuckTime = 0;
                        break;
                    }
                }
            }
            
            this.aiTimer = 0;
            this.aiChangeDirectionTime = Math.random() * 2500 + 1000;
        }
        
        // Simple shooting
        if (playerTank && this.shouldShoot(playerTank, gameMap)) {
            return this.shoot();
        }
        
        return null;
    }
    
    getDirectionToPlayer(playerTank) {
        const dx = playerTank.x - this.x;
        const dy = playerTank.y - this.y;
        
        // Simple direction choice
        if (Math.abs(dx) > Math.abs(dy)) {
            return dx > 0 ? 'right' : 'left';
        } else {
            return dy > 0 ? 'down' : 'up';
        }
    }
    
    shouldShoot(playerTank, gameMap) {
        if (!this.canShoot()) return false;
        
        // Simple line of sight in current direction
        const playerCenterX = playerTank.x + playerTank.size / 2;
        const playerCenterY = playerTank.y + playerTank.size / 2;
        const myCenterX = this.x + this.size / 2;
        const myCenterY = this.y + this.size / 2;
        
        const tolerance = 50; // Wider tolerance
        
        let inLineOfFire = false;
        switch(this.direction) {
            case 'up':
                inLineOfFire = playerCenterY < myCenterY && Math.abs(playerCenterX - myCenterX) < tolerance;
                break;
            case 'down':
                inLineOfFire = playerCenterY > myCenterY && Math.abs(playerCenterX - myCenterX) < tolerance;
                break;
            case 'left':
                inLineOfFire = playerCenterX < myCenterX && Math.abs(playerCenterY - myCenterY) < tolerance;
                break;
            case 'right':
                inLineOfFire = playerCenterX > myCenterX && Math.abs(playerCenterY - myCenterY) < tolerance;
                break;
        }
        
        if (!inLineOfFire) {
            // Sometimes turn to face player before shooting
            if (Math.random() < 0.1) {
                this.direction = this.getDirectionToPlayer(playerTank);
            }
            return false;
        }
        
        // Shoot with medium frequency
        return Math.random() < this.shootAccuracy * 0.01;
    }
    
    // HELPER METHODS - Simplified
    getDistanceToPlayer(playerTank) {
        const dx = playerTank.x - this.x;
        const dy = playerTank.y - this.y;
        return Math.sqrt(dx * dx + dy * dy);
    }
    
    canSeePlayer(playerTank, gameMap) {
        // Simplified line of sight - just check a few points
        const steps = 10;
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
    
    getPerpendicularDirections(direction) {
        const perpMap = {
            'up': ['left', 'right'],
            'down': ['left', 'right'],
            'left': ['up', 'down'],
            'right': ['up', 'down']
        };
        return perpMap[direction] || [];
    }
    
    weightedRandomChoice(choices, weights) {
        const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
        let random = Math.random() * totalWeight;
        
        for (let i = 0; i < choices.length; i++) {
            random -= weights[i];
            if (random <= 0) {
                return choices[i];
            }
        }
        
        return choices[0];
    }
    
    shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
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
        
        // Vẽ tank body
        if (this.isPlayer) {
            ctx.fillStyle = '#4ecdc4';
        } else {
            ctx.fillStyle = this.tankType === 'armored' ? '#e74c3c' : '#e67e22';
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