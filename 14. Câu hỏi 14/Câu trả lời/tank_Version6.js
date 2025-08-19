class Tank {
    constructor(x, y, isPlayer = false, tankType = 'basic') {
        this.x = x;
        this.y = y;
        this.isPlayer = isPlayer;
        this.tankType = tankType;
        this.size = 30;
        this.direction = 'down';
        this.speed = isPlayer ? 3 : 1.5;
        this.lastShot = 0;
        this.shotCooldown = this.isPlayer ? 300 : 1200;
        
        if (isPlayer) {
            this.maxArmor = 3;
            this.armor = 3;
            this.power = 1;
        } else {
            this.maxArmor = tankType === 'armored' ? 3 : 1;
            this.armor = this.maxArmor;
            this.power = tankType === 'armored' ? 2 : 1;
        }
        
        // Classic 1990 AI properties
        if (!isPlayer) {
            this.aiDirection = 'down';
            this.aiTimer = 0;
            this.aiChangeTime = Math.random() * 3000 + 2000;
            
            this.movementPattern = this.generateMovementPattern();
            this.patternIndex = 0;
            this.patternTimer = 0;
            this.patternStepTime = Math.random() * 2000 + 1000;
            
            this.stuckTimer = 0;
            this.lastX = this.x;
            this.lastY = this.y;
            
            this.shootTimer = Math.random() * 2000;
            this.shootInterval = Math.random() * 3000 + 2000;
        }
        
        this.active = true;
        this.invulnerable = false;
        this.invulnerabilityTime = 0;
        
        // Animation properties
        this.animationTimer = 0;
        this.trackOffset = 0;
    }
    
    generateMovementPattern() {
        const patterns = [
            ['down', 'down', 'left', 'up', 'right'],
            ['down', 'right', 'up', 'left'],
            ['down', 'down', 'right', 'right', 'up'],
            ['left', 'down', 'right', 'up'],
            ['down', 'left', 'down', 'right'],
            ['right', 'down', 'left', 'down'],
            ['up', 'right', 'down', 'left'],
            ['down', 'down', 'down']
        ];
        
        return patterns[Math.floor(Math.random() * patterns.length)];
    }
    
    update(gameMap, playerTank = null, enemies = [], bullets = []) {
        if (!this.active) return;
        
        // Update animation
        this.animationTimer += 16;
        if (this.animationTimer > 100) {
            this.trackOffset = (this.trackOffset + 2) % 8;
            this.animationTimer = 0;
        }
        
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
        
        const moved = Math.abs(this.x - this.lastX) > 1 || Math.abs(this.y - this.lastY) > 1;
        if (moved) {
            this.stuckTimer = 0;
            this.lastX = this.x;
            this.lastY = this.y;
        }
        
        if (this.patternTimer >= this.patternStepTime) {
            this.patternIndex = (this.patternIndex + 1) % this.movementPattern.length;
            this.aiDirection = this.movementPattern[this.patternIndex];
            this.patternTimer = 0;
            this.patternStepTime = Math.random() * 2500 + 1500;
        }
        
        if (this.stuckTimer > 1500) {
            const directions = ['up', 'down', 'left', 'right'];
            const currentIndex = directions.indexOf(this.aiDirection);
            
            this.aiDirection = directions[(currentIndex + 1) % directions.length];
            this.stuckTimer = 0;
            
            if (this.stuckTimer > 3000) {
                this.movementPattern = this.generateMovementPattern();
                this.patternIndex = 0;
            }
        }
        
        if (!this.move(this.aiDirection, gameMap, enemies)) {
            const directions = ['up', 'down', 'left', 'right'];
            const randomDir = directions[Math.floor(Math.random() * directions.length)];
            
            if (this.move(randomDir, gameMap, enemies)) {
                this.aiDirection = randomDir;
            } else {
                for (let dir of directions) {
                    if (this.move(dir, gameMap, enemies)) {
                        this.aiDirection = dir;
                        break;
                    }
                }
            }
        }
        
        if (this.shootTimer >= this.shootInterval && this.canShoot()) {
            if (Math.random() < 0.3) {
                this.shootTimer = 0;
                this.shootInterval = Math.random() * 4000 + 2000;
                return this.shoot();
            }
        }
        
        return null;
    }
    
    move(direction, gameMap, otherTanks = []) {
        const oldX = this.x;
        const oldY = this.y;
        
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
        
        if (newX < 0 || newX + this.size > 750 || newY < 0 || newY + this.size > 750) {
            return false;
        }
        
        if (gameMap && gameMap.checkCollision(newX, newY, this.size, this.size)) {
            return false;
        }
        
        if (!this.isPlayer) {
            for (let tank of otherTanks) {
                if (tank !== this && tank.active && !tank.isPlayer) {
                    if (this.checkCollision(newX, newY, tank.x, tank.y, this.size, this.size)) {
                        return false;
                    }
                }
            }
        }
        
        this.x = newX;
        this.y = newY;
        
        return true;
    }
    
    shoot() {
        if (!this.canShoot()) return null;
        
        this.lastShot = Date.now();
        
        let bulletX = this.x + this.size/2;
        let bulletY = this.y + this.size/2;
        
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
            ctx.globalAlpha = 0.5 + 0.5 * Math.sin(Date.now() * 0.015);
        }
        
        if (this.isPlayer) {
            this.drawPlayerTank(ctx);
        } else {
            this.drawEnemyTank(ctx);
        }
        
        // Draw health bar for player
        if (this.isPlayer) {
            this.drawHealthBar(ctx);
        }
        
        ctx.restore();
    }
    
    drawPlayerTank(ctx) {
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2;
        
        // Main body - Blue gradient
        const gradient = ctx.createLinearGradient(this.x, this.y, this.x + this.size, this.y + this.size);
        gradient.addColorStop(0, '#4A90E2'); // Light blue
        gradient.addColorStop(0.5, '#2E5BBA'); // Medium blue
        gradient.addColorStop(1, '#1E3A8A'); // Dark blue
        
        ctx.fillStyle = gradient;
        ctx.fillRect(this.x + 2, this.y + 2, this.size - 4, this.size - 4);
        
        // White accents/details
        ctx.fillStyle = '#FFFFFF';
        // Corner details
        ctx.fillRect(this.x + 1, this.y + 1, 6, 2);
        ctx.fillRect(this.x + this.size - 7, this.y + 1, 6, 2);
        ctx.fillRect(this.x + 1, this.y + this.size - 3, 6, 2);
        ctx.fillRect(this.x + this.size - 7, this.y + this.size - 3, 6, 2);
        
        // Center cross detail
        ctx.fillRect(centerX - 3, centerY - 1, 6, 2);
        ctx.fillRect(centerX - 1, centerY - 3, 2, 6);
        
        // Animated tracks
        this.drawTracks(ctx, '#FFFFFF');
        
        // Main border
        ctx.strokeStyle = '#1A365D';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.size, this.size);
        
        // Inner border highlight
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x + 1, this.y + 1, this.size - 2, this.size - 2);
        
        // Cannon
        this.drawCannon(ctx, '#1A365D', '#FFFFFF');
        
        // Power indicator
        if (this.power > 1) {
            ctx.fillStyle = '#FFD700';
            ctx.fillRect(this.x + this.size - 8, this.y + 2, 6, 6);
            ctx.fillStyle = '#000000';
            ctx.font = 'bold 8px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(this.power.toString(), this.x + this.size - 5, this.y + 7);
            ctx.textAlign = 'left';
        }
    }
    
    drawEnemyTank(ctx) {
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2;
        
        // Different colors for different types
        let mainColor, secondaryColor, accentColor;
        
        if (this.tankType === 'armored') {
            // Silver armored tank
            const gradient = ctx.createLinearGradient(this.x, this.y, this.x + this.size, this.y + this.size);
            gradient.addColorStop(0, '#E5E7EB');
            gradient.addColorStop(0.5, '#9CA3AF');
            gradient.addColorStop(1, '#4B5563');
            mainColor = gradient;
            secondaryColor = '#374151';
            accentColor = '#DC2626'; // Red accent
        } else {
            // Green basic tank
            const gradient = ctx.createLinearGradient(this.x, this.y, this.x + this.size, this.y + this.size);
            gradient.addColorStop(0, '#86EFAC');
            gradient.addColorStop(0.5, '#22C55E');
            gradient.addColorStop(1, '#15803D');
            mainColor = gradient;
            secondaryColor = '#14532D';
            accentColor = '#FBBF24'; // Yellow accent
        }
        
        // Main body
        ctx.fillStyle = mainColor;
        ctx.fillRect(this.x + 2, this.y + 2, this.size - 4, this.size - 4);
        
        // Details
        ctx.fillStyle = secondaryColor;
        // Corner reinforcements
        const cornerSize = 4;
        ctx.fillRect(this.x + 2, this.y + 2, cornerSize, cornerSize);
        ctx.fillRect(this.x + this.size - 6, this.y + 2, cornerSize, cornerSize);
        ctx.fillRect(this.x + 2, this.y + this.size - 6, cornerSize, cornerSize);
        ctx.fillRect(this.x + this.size - 6, this.y + this.size - 6, cornerSize, cornerSize);
        
        // Center detail
        ctx.fillRect(centerX - 2, centerY - 2, 4, 4);
        
        // Tracks
        this.drawTracks(ctx, secondaryColor);
        
        // Main border
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.size, this.size);
        
        // Cannon
        this.drawCannon(ctx, '#000000', secondaryColor);
        
        // Type indicator
        if (this.tankType === 'armored') {
            // Star symbol for armored
            ctx.fillStyle = accentColor;
            ctx.font = 'bold 12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('★', centerX, centerY + 4);
            ctx.textAlign = 'left';
        } else {
            // Dot indicator for basic
            ctx.fillStyle = accentColor;
            ctx.beginPath();
            ctx.arc(centerX, centerY, 3, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    drawTracks(ctx, color) {
        // Animated tank tracks
        const trackWidth = 3;
        const segmentLength = 4;
        
        // Left track
        for (let i = 0; i < this.size; i += segmentLength) {
            const offset = (i + this.trackOffset) % (segmentLength * 2);
            if (offset < segmentLength) {
                ctx.fillStyle = color;
                ctx.fillRect(this.x, this.y + i, trackWidth, Math.min(segmentLength, this.size - i));
            }
        }
        
        // Right track
        for (let i = 0; i < this.size; i += segmentLength) {
            const offset = (i + this.trackOffset) % (segmentLength * 2);
            if (offset < segmentLength) {
                ctx.fillStyle = color;
                ctx.fillRect(this.x + this.size - trackWidth, this.y + i, trackWidth, Math.min(segmentLength, this.size - i));
            }
        }
    }
    
    drawCannon(ctx, mainColor, accentColor) {
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2;
        const cannonLength = 18;
        const cannonWidth = 5;
        
        ctx.fillStyle = mainColor;
        
        switch(this.direction) {
            case 'up':
                // Cannon tube
                ctx.fillRect(centerX - cannonWidth/2, this.y - cannonLength/2, cannonWidth, cannonLength);
                // Cannon tip
                ctx.fillStyle = accentColor;
                ctx.fillRect(centerX - 2, this.y - cannonLength/2, 4, 3);
                break;
            case 'down':
                ctx.fillRect(centerX - cannonWidth/2, this.y + this.size - cannonLength/2, cannonWidth, cannonLength);
                ctx.fillStyle = accentColor;
                ctx.fillRect(centerX - 2, this.y + this.size + cannonLength/2 - 3, 4, 3);
                break;
            case 'left':
                ctx.fillRect(this.x - cannonLength/2, centerY - cannonWidth/2, cannonLength, cannonWidth);
                ctx.fillStyle = accentColor;
                ctx.fillRect(this.x - cannonLength/2, centerY - 2, 3, 4);
                break;
            case 'right':
                ctx.fillRect(this.x + this.size - cannonLength/2, centerY - cannonWidth/2, cannonLength, cannonWidth);
                ctx.fillStyle = accentColor;
                ctx.fillRect(this.x + this.size + cannonLength/2 - 3, centerY - 2, 3, 4);
                break;
        }
    }
    
    drawHealthBar(ctx) {
        const barWidth = this.size;
        const barHeight = 6;
        const barY = this.y - 12;
        
        // Background
        ctx.fillStyle = '#2D3748';
        ctx.fillRect(this.x, barY, barWidth, barHeight);
        
        // Border
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x, barY, barWidth, barHeight);
        
        // Health segments
        const segmentWidth = barWidth / this.maxArmor;
        for (let i = 0; i < this.maxArmor; i++) {
            const segmentX = this.x + i * segmentWidth;
            
            if (i < this.armor) {
                // Active health segment with gradient
                const healthGradient = ctx.createLinearGradient(segmentX, barY, segmentX, barY + barHeight);
                
                if (this.armor === this.maxArmor) {
                    // Full health - green
                    healthGradient.addColorStop(0, '#68D391');
                    healthGradient.addColorStop(1, '#38A169');
                } else if (this.armor === 2) {
                    // Medium health - yellow
                    healthGradient.addColorStop(0, '#F6E05E');
                    healthGradient.addColorStop(1, '#D69E2E');
                } else {
                    // Low health - red
                    healthGradient.addColorStop(0, '#FC8181');
                    healthGradient.addColorStop(1, '#E53E3E');
                }
                
                ctx.fillStyle = healthGradient;
                ctx.fillRect(segmentX + 1, barY + 1, segmentWidth - 2, barHeight - 2);
            }
            
            // Segment separator
            if (i < this.maxArmor - 1) {
                ctx.strokeStyle = '#000000';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(segmentX + segmentWidth, barY);
                ctx.lineTo(segmentX + segmentWidth, barY + barHeight);
                ctx.stroke();
            }
        }
        
        // Glow effect when taking damage
        if (this.invulnerable && this.invulnerabilityTime > 1500) {
            ctx.shadowColor = '#E53E3E';
            ctx.shadowBlur = 10;
            ctx.strokeStyle = '#E53E3E';
            ctx.lineWidth = 2;
            ctx.strokeRect(this.x - 1, barY - 1, barWidth + 2, barHeight + 2);
            ctx.shadowBlur = 0;
        }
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