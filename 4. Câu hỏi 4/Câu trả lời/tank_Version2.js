class Tank {
    constructor(x, y, isPlayer = false, tankType = 'basic') {
        this.x = x;
        this.y = y;
        this.isPlayer = isPlayer;
        this.tankType = tankType;
        this.size = 30;
        this.direction = 'up';
        this.speed = isPlayer ? 3 : 2; // Player di chuyển nhanh hơn một chút
        this.lastShot = 0;
        this.shotCooldown = this.isPlayer ? 300 : 800;
        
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
        
        // AI properties
        if (!isPlayer) {
            this.aiDirection = this.direction;
            this.aiTimer = 0;
            this.aiChangeDirectionTime = Math.random() * 2000 + 1000;
            this.targetX = Math.random() * 720 + 15;
            this.targetY = Math.random() * 720 + 15;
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
            this.updateAI(gameMap, playerTank, enemies, bullets);
        }
    }
    
    updateAI(gameMap, playerTank, enemies, bullets) {
        this.aiTimer += 16;
        
        // Thay đổi hướng ngẫu nhiên
        if (this.aiTimer > this.aiChangeDirectionTime) {
            const directions = ['up', 'down', 'left', 'right'];
            this.aiDirection = directions[Math.floor(Math.random() * directions.length)];
            this.aiTimer = 0;
            this.aiChangeDirectionTime = Math.random() * 3000 + 1000;
        }
        
        // Di chuyển
        this.move(this.aiDirection, gameMap, enemies);
        
        // Bắn ngẫu nhiên
        if (Math.random() < 0.005 && this.canShoot()) {
            // Đôi khi nhắm về phía player
            if (playerTank && Math.random() < 0.3) {
                if (Math.abs(playerTank.x - this.x) > Math.abs(playerTank.y - this.y)) {
                    this.direction = playerTank.x > this.x ? 'right' : 'left';
                } else {
                    this.direction = playerTank.y > this.y ? 'down' : 'up';
                }
            }
            return this.shoot();
        }
        
        return null;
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
        
        // Kiểm tra va chạm với tank khác
        for (let tank of otherTanks) {
            if (tank !== this && tank.active) {
                if (this.checkCollision(newX, newY, tank.x, tank.y, this.size, this.size)) {
                    return false;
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