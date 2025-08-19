class Tank {
    constructor(x, y, isPlayer = false, tankType = 'basic') {
        this.x = x;
        this.y = y;
        this.isPlayer = isPlayer;
        this.tankType = tankType;
        this.size = 30;
        this.direction = 'down'; // Enemy luôn bắt đầu đi xuống như game 1990
        this.speed = isPlayer ? 3 : 1.5; // Enemy chậm hơn nhiều như game gốc
        this.lastShot = 0;
        this.shotCooldown = this.isPlayer ? 300 : 1200; // Enemy bắn chậm hơn nhiều
        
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
        
        // CLASSIC 1990 AI properties
        if (!isPlayer) {
            this.aiDirection = 'down'; // Luôn bắt đầu đi xuống
            this.aiTimer = 0;
            this.aiChangeTime = Math.random() * 3000 + 2000; // 2-5 giây đổi hướng
            
            // Pattern-based movement như game 1990
            this.movementPattern = this.generateMovementPattern();
            this.patternIndex = 0;
            this.patternTimer = 0;
            this.patternStepTime = Math.random() * 2000 + 1000; // 1-3 giây mỗi bước
            
            // Simple behavior
            this.stuckTimer = 0;
            this.lastX = this.x;
            this.lastY = this.y;
            
            // Shooting behavior
            this.shootTimer = Math.random() * 2000; // Random initial delay
            this.shootInterval = Math.random() * 3000 + 2000; // 2-5 giây bắn 1 lần
        }
        
        this.active = true;
        this.invulnerable = false;
        this.invulnerabilityTime = 0;
    }
    
    // Tạo pattern di chuyển như game 1990
    generateMovementPattern() {
        const patterns = [
            ['down', 'down', 'left', 'up', 'right'], // Hình chữ L
            ['down', 'right', 'up', 'left'], // Hình vuông
            ['down', 'down', 'right', 'right', 'up'], // Hình zic-zac
            ['left', 'down', 'right', 'up'], // Xoay vòng
            ['down', 'left', 'down', 'right'], // Đi xuống rồi ngang
            ['right', 'down', 'left', 'down'], // Đi ngang rồi xuống
            ['up', 'right', 'down', 'left'], // Ngẫu nhiên
            ['down', 'down', 'down'] // Chỉ đi thẳng xuống (đơn giản)
        ];
        
        return patterns[Math.floor(Math.random() * patterns.length)];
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
            this.updateClassic1990AI(gameMap, enemies);
        }
    }
    
    updateClassic1990AI(gameMap, enemies) {
        this.aiTimer += 16;
        this.patternTimer += 16;
        this.shootTimer += 16;
        this.stuckTimer += 16;
        
        // Check if stuck (đơn giản)
        const moved = Math.abs(this.x - this.lastX) > 1 || Math.abs(this.y - this.lastY) > 1;
        if (moved) {
            this.stuckTimer = 0;
            this.lastX = this.x;
            this.lastY = this.y;
        }
        
        // PATTERN-BASED MOVEMENT như Tank 1990
        let shouldMove = true;
        
        // Follow movement pattern
        if (this.patternTimer >= this.patternStepTime) {
            this.patternIndex = (this.patternIndex + 1) % this.movementPattern.length;
            this.aiDirection = this.movementPattern[this.patternIndex];
            this.patternTimer = 0;
            this.patternStepTime = Math.random() * 2500 + 1500; // 1.5-4 giây
        }
        
        // If stuck for too long, change direction
        if (this.stuckTimer > 1500) {
            const directions = ['up', 'down', 'left', 'right'];
            const currentIndex = directions.indexOf(this.aiDirection);
            
            // Try next direction in sequence
            this.aiDirection = directions[(currentIndex + 1) % directions.length];
            this.stuckTimer = 0;
            
            // Generate new pattern if really stuck
            if (this.stuckTimer > 3000) {
                this.movementPattern = this.generateMovementPattern();
                this.patternIndex = 0;
            }
        }
        
        // Try to move in current direction
        if (shouldMove) {
            if (!this.move(this.aiDirection, gameMap, enemies)) {
                // If blocked, try random direction (như game 1990)
                const directions = ['up', 'down', 'left', 'right'];
                const randomDir = directions[Math.floor(Math.random() * directions.length)];
                
                if (this.move(randomDir, gameMap, enemies)) {
                    this.aiDirection = randomDir;
                } else {
                    // Try all directions
                    for (let dir of directions) {
                        if (this.move(dir, gameMap, enemies)) {
                            this.aiDirection = dir;
                            break;
                        }
                    }
                }
            }
        }
        
        // RANDOM SHOOTING như game 1990 (không nhắm player)
        if (this.shootTimer >= this.shootInterval && this.canShoot()) {
            // Random chance to shoot (không quan tâm player ở đâu)
            if (Math.random() < 0.3) { // 30% chance mỗi lần check
                this.shootTimer = 0;
                this.shootInterval = Math.random() * 4000 + 2000; // 2-6 giây
                return this.shoot();
            }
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
        
        // Vẽ tank body - màu đơn giản như game 1990
        if (this.isPlayer) {
            ctx.fillStyle = '#FFD700'; // Vàng cho player như game gốc
        } else {
            ctx.fillStyle = this.tankType === 'armored' ? '#C0C0C0' : '#90EE90'; // Xám và xanh lá như game gốc
        }
        
        ctx.fillRect(this.x, this.y, this.size, this.size);
        
        // Vẽ border đơn giản
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.size, this.size);
        
        // Vẽ nòng pháo đơn giản
        ctx.fillStyle = '#000000';
        const cannonLength = 15;
        const cannonWidth = 3;
        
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
        
        // Vẽ sao cho armored tank như game 1990
        if (!this.isPlayer && this.tankType === 'armored') {
            ctx.fillStyle = '#FF0000';
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('★', centerX, centerY + 4);
            ctx.textAlign = 'left';
        }
        
        // Vẽ power level cho player
        if (this.isPlayer && this.power > 1) {
            ctx.fillStyle = '#000000';
            ctx.font = 'bold 10px Arial';
            ctx.fillText(`${this.power}`, this.x + 2, this.y + 12);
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