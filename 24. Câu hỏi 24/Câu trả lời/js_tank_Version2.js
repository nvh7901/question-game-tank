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

        // Modern 2025 Animation & Effects
        this.animationTimer = 0;
        this.trackOffset = 0;
        this.exhaustParticles = [];
        this.sparkEffects = [];
        this.glowIntensity = 1;
        this.rotationAngle = 0;
        this.hoverOffset = 0;
        this.energyField = [];
        this.shieldPulse = 0;
        this.engineHum = 0;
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

        // Update modern animations
        this.updateModernEffects();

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

    updateModernEffects() {
        this.animationTimer += 16;
        this.engineHum += 0.1;
        this.shieldPulse += 0.08;
        this.hoverOffset = Math.sin(Date.now() * 0.003) * 1;
        
        // Update track animation
        if (this.animationTimer > 100) {
            this.trackOffset = (this.trackOffset + 2) % 8;
            this.animationTimer = 0;
        }

        // Create exhaust particles
        if (Math.random() < 0.3) {
            this.createExhaustParticle();
        }

        // Create spark effects when moving
        if (Math.random() < 0.1) {
            this.createSparkEffect();
        }

        // Update energy field
        this.updateEnergyField();

        // Update particles
        this.updateParticles();

        // Update glow intensity
        this.glowIntensity = 0.8 + 0.4 * Math.sin(Date.now() * 0.005);
    }

    createExhaustParticle() {
        let exhaustX, exhaustY;
        
        switch(this.direction) {
            case 'up':
                exhaustX = this.x + this.size/2 + (Math.random() - 0.5) * 8;
                exhaustY = this.y + this.size;
                break;
            case 'down':
                exhaustX = this.x + this.size/2 + (Math.random() - 0.5) * 8;
                exhaustY = this.y;
                break;
            case 'left':
                exhaustX = this.x + this.size;
                exhaustY = this.y + this.size/2 + (Math.random() - 0.5) * 8;
                break;
            case 'right':
                exhaustX = this.x;
                exhaustY = this.y + this.size/2 + (Math.random() - 0.5) * 8;
                break;
        }

        this.exhaustParticles.push({
            x: exhaustX,
            y: exhaustY,
            vx: (Math.random() - 0.5) * 2,
            vy: (Math.random() - 0.5) * 2,
            life: 20,
            maxLife: 20,
            size: Math.random() * 3 + 1,
            color: this.isPlayer ? '#3B82F6' : '#22C55E',
            active: true
        });
    }

    createSparkEffect() {
        this.sparkEffects.push({
            x: this.x + Math.random() * this.size,
            y: this.y + Math.random() * this.size,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 5,
            life: 15,
            maxLife: 15,
            size: Math.random() * 2 + 1,
            color: '#FFD700',
            active: true
        });
    }

    updateEnergyField() {
        // Create energy field particles around tank
        if (Math.random() < 0.2) {
            const angle = Math.random() * Math.PI * 2;
            const distance = this.size/2 + 5 + Math.random() * 10;
            
            this.energyField.push({
                x: this.x + this.size/2 + Math.cos(angle) * distance,
                y: this.y + this.size/2 + Math.sin(angle) * distance,
                angle: angle,
                life: 30,
                maxLife: 30,
                size: Math.random() * 2 + 1,
                active: true
            });
        }

        // Update energy field
        this.energyField.forEach(particle => {
            particle.life--;
            particle.angle += 0.05;
            const distance = this.size/2 + 5 + (1 - particle.life/particle.maxLife) * 10;
            particle.x = this.x + this.size/2 + Math.cos(particle.angle) * distance;
            particle.y = this.y + this.size/2 + Math.sin(particle.angle) * distance;
        });

        this.energyField = this.energyField.filter(p => p.life > 0);
    }

    updateParticles() {
        // Update exhaust particles
        this.exhaustParticles.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
            particle.vx *= 0.95;
            particle.vy *= 0.95;
        });
        this.exhaustParticles = this.exhaustParticles.filter(p => p.life > 0);

        // Update spark effects
        this.sparkEffects.forEach(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
            particle.vy += 0.2; // gravity
        });
        this.sparkEffects = this.sparkEffects.filter(p => p.life > 0);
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

        // Draw particles first (behind tank)
        this.drawParticleEffects(ctx);

        if (this.isPlayer) {
            this.drawUltraModernPlayerTank(ctx);
        } else {
            this.drawUltraModernEnemyTank(ctx);
        }

        // Draw energy field
        this.drawEnergyField(ctx);

        // Draw health bar for player
        if (this.isPlayer) {
            this.drawUltraModernHealthBar(ctx);
        }

        ctx.restore();
    }

    // 🚀 ULTRA MODERN PLAYER TANK DESIGN 2025
    drawUltraModernPlayerTank(ctx) {
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2 + this.hoverOffset;
        const time = Date.now() * 0.002;

        ctx.save();

        // Outer energy shield
        ctx.save();
        ctx.shadowColor = '#3B82F6';
        ctx.shadowBlur = 20 * this.glowIntensity;
        ctx.strokeStyle = `rgba(59, 130, 246, ${0.4 + 0.2 * Math.sin(this.shieldPulse)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.size/2 + 8, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Main hull with advanced gradients
        const hullGradient = ctx.createRadialGradient(
            centerX - 5, centerY - 5, 0,
            centerX, centerY, this.size/2
        );
        hullGradient.addColorStop(0, '#87CEEB');    // Light blue center
        hullGradient.addColorStop(0.3, '#4A90E2'); // Medium blue
        hullGradient.addColorStop(0.7, '#2E5BBA'); // Blue
        hullGradient.addColorStop(1, '#1E40AF');   // Dark blue edge

        ctx.fillStyle = hullGradient;
        ctx.beginPath();
        this.roundRect(ctx, this.x + 2, centerY - this.size/2 + 2, this.size - 4, this.size - 4, 4);
        ctx.fill();

        // Metallic highlights
        const highlightGradient = ctx.createLinearGradient(
            this.x, centerY - this.size/2,
            this.x + this.size, centerY - this.size/2 + this.size/3
        );
        highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
        highlightGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.3)');
        highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0.1)');

        ctx.fillStyle = highlightGradient;
        ctx.beginPath();
        this.roundRect(ctx, this.x + 2, centerY - this.size/2 + 2, this.size - 4, this.size/3, 2);
        ctx.fill();

        // Advanced corner lights
        this.drawCornerLights(ctx, centerX, centerY, '#FFFFFF');

        // Central HUD system
        this.drawHUDSystem(ctx, centerX, centerY, time);

        // Ultra-modern tracks
        this.drawUltraModernTracks(ctx, centerX, centerY, '#E8F4FD');

        // Advanced cannon system
        this.drawAdvancedCannon(ctx, centerX, centerY, '#1E40AF', '#FFFFFF');

        // Power core indicator
        this.drawPowerCore(ctx, centerX, centerY, time);

        // Hull details
        this.drawHullDetails(ctx, centerX, centerY);

        ctx.restore();
    }

    // 🤖 ULTRA MODERN ENEMY TANK DESIGN 2025
    drawUltraModernEnemyTank(ctx) {
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2 + this.hoverOffset;
        const time = Date.now() * 0.002;

        ctx.save();

        let mainColors, glowColor, accentColor;
        
        if (this.tankType === 'armored') {
            // Elite armored tank - Chrome/Red theme
            mainColors = {
                primary: '#E5E7EB',
                secondary: '#9CA3AF', 
                tertiary: '#6B7280',
                dark: '#374151'
            };
            glowColor = '#DC2626';
            accentColor = '#EF4444';
        } else {
            // Basic enemy tank - Military green theme
            mainColors = {
                primary: '#86EFAC',
                secondary: '#4ADE80',
                tertiary: '#22C55E', 
                dark: '#15803D'
            };
            glowColor = '#22C55E';
            accentColor = '#FBBF24';
        }

        // Enemy energy signature
        ctx.save();
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 15 * this.glowIntensity;
        ctx.strokeStyle = `rgba(${this.tankType === 'armored' ? '220, 38, 38' : '34, 197, 94'}, ${0.3 + 0.2 * Math.sin(this.shieldPulse)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.size/2 + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // Advanced hull design
        const hullGradient = ctx.createRadialGradient(
            centerX - 3, centerY - 3, 0,
            centerX, centerY, this.size/2
        );
        hullGradient.addColorStop(0, mainColors.primary);
        hullGradient.addColorStop(0.4, mainColors.secondary);
        hullGradient.addColorStop(0.8, mainColors.tertiary);
        hullGradient.addColorStop(1, mainColors.dark);

        ctx.fillStyle = hullGradient;
        ctx.beginPath();
        this.roundRect(ctx, this.x + 2, centerY - this.size/2 + 2, this.size - 4, this.size - 4, 3);
        ctx.fill();

        // Armor plating details
        this.drawArmorPlating(ctx, centerX, centerY, mainColors.dark);

        // AI status indicators
        this.drawAIStatusIndicators(ctx, centerX, centerY, accentColor, time);

        // Ultra-modern tracks
        this.drawUltraModernTracks(ctx, centerX, centerY, accentColor);

        // Advanced cannon
        this.drawAdvancedCannon(ctx, centerX, centerY, '#000000', accentColor);

        // Type-specific enhancements
        this.drawEnemyTypeIndicator(ctx, centerX, centerY, accentColor, time);

        ctx.restore();
    }

    drawCornerLights(ctx, centerX, centerY, color) {
        const lightPositions = [
            {x: this.x + 4, y: centerY - this.size/2 + 4},
            {x: this.x + this.size - 4, y: centerY - this.size/2 + 4},
            {x: this.x + 4, y: centerY + this.size/2 - 4},
            {x: this.x + this.size - 4, y: centerY + this.size/2 - 4}
        ];

        lightPositions.forEach((pos, index) => {
            ctx.save();
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
            ctx.fillStyle = color;
            ctx.globalAlpha = 0.8 + 0.4 * Math.sin(Date.now() * 0.005 + index);
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    drawHUDSystem(ctx, centerX, centerY, time) {
        // Rotating HUD rings
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.lineWidth = 1;
        ctx.translate(centerX, centerY);

        // Outer ring
        ctx.rotate(time);
        ctx.beginPath();
        ctx.arc(0, 0, 10, 0, Math.PI * 2);
        ctx.stroke();

        // Inner crosshairs
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2;
            ctx.moveTo(Math.cos(angle) * 6, Math.sin(angle) * 6);
            ctx.lineTo(Math.cos(angle) * 8, Math.sin(angle) * 8);
        }
        ctx.stroke();

        ctx.restore();
    }

    drawUltraModernTracks(ctx, centerX, centerY, color) {
        const trackWidth = 4;
        const segmentLength = 6;
        const time = Date.now() * 0.005;

        ctx.save();
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 4;

        // Left track with glow effect
        for (let i = 0; i < this.size; i += segmentLength) {
            const offset = (i + time * 30) % (segmentLength * 2);
            if (offset < segmentLength) {
                const segmentHeight = Math.min(segmentLength - 1, this.size - i);
                const alpha = 0.7 + 0.3 * Math.sin(time * 2 + i * 0.1);
                
                ctx.globalAlpha = alpha;
                ctx.beginPath();
                this.roundRect(ctx, this.x, centerY - this.size/2 + i, trackWidth, segmentHeight, 1);
                ctx.fill();
            }
        }

        // Right track with glow effect
        for (let i = 0; i < this.size; i += segmentLength) {
            const offset = (i + time * 30) % (segmentLength * 2);
            if (offset < segmentLength) {
                const segmentHeight = Math.min(segmentLength - 1, this.size - i);
                const alpha = 0.7 + 0.3 * Math.sin(time * 2 + i * 0.1);
                
                ctx.globalAlpha = alpha;
                ctx.beginPath();
                this.roundRect(ctx, this.x + this.size - trackWidth, centerY - this.size/2 + i, trackWidth, segmentHeight, 1);
                ctx.fill();
            }
        }

        ctx.restore();
    }

    drawAdvancedCannon(ctx, centerX, centerY, mainColor, accentColor) {
        const cannonLength = 22;
        const cannonWidth = 6;

        ctx.save();

        // Cannon with advanced gradient
        const cannonGradient = ctx.createLinearGradient(0, 0, cannonWidth, 0);
        cannonGradient.addColorStop(0, mainColor);
        cannonGradient.addColorStop(0.5, accentColor);
        cannonGradient.addColorStop(1, mainColor);

        ctx.fillStyle = cannonGradient;
        ctx.shadowColor = accentColor;
        ctx.shadowBlur = 8;

        switch(this.direction) {
            case 'up':
                // Cannon tube
                ctx.beginPath();
                this.roundRect(ctx, centerX - cannonWidth/2, centerY - this.size/2 - cannonLength/2, cannonWidth, cannonLength, 2);
                ctx.fill();
                
                // Muzzle brake
                ctx.fillStyle = accentColor;
                ctx.beginPath();
                this.roundRect(ctx, centerX - 4, centerY - this.size/2 - cannonLength/2, 8, 4, 2);
                ctx.fill();
                break;

            case 'down':
                ctx.beginPath();
                this.roundRect(ctx, centerX - cannonWidth/2, centerY + this.size/2 - cannonLength/2, cannonWidth, cannonLength, 2);
                ctx.fill();
                
                ctx.fillStyle = accentColor;
                ctx.beginPath();
                this.roundRect(ctx, centerX - 4, centerY + this.size/2 + cannonLength/2 - 4, 8, 4, 2);
                ctx.fill();
                break;

            case 'left':
                ctx.beginPath();
                this.roundRect(ctx, centerX - this.size/2 - cannonLength/2, centerY - cannonWidth/2, cannonLength, cannonWidth, 2);
                ctx.fill();
                
                ctx.fillStyle = accentColor;
                ctx.beginPath();
                this.roundRect(ctx, centerX - this.size/2 - cannonLength/2, centerY - 4, 4, 8, 2);
                ctx.fill();
                break;

            case 'right':
                ctx.beginPath();
                this.roundRect(ctx, centerX + this.size/2 - cannonLength/2, centerY - cannonWidth/2, cannonLength, cannonWidth, 2);
                ctx.fill();
                
                ctx.fillStyle = accentColor;
                ctx.beginPath();
                this.roundRect(ctx, centerX + this.size/2 + cannonLength/2 - 4, centerY - 4, 4, 8, 2);
                ctx.fill();
                break;
        }

        ctx.restore();
    }

    drawPowerCore(ctx, centerX, centerY, time) {
        if (this.power > 1) {
            ctx.save();
            
            const coreGradient = ctx.createRadialGradient(
                centerX + 8, centerY - 8, 0,
                centerX + 8, centerY - 8, 6
            );
            coreGradient.addColorStop(0, '#FFD700');
            coreGradient.addColorStop(0.7, '#FFA500');
            coreGradient.addColorStop(1, '#FF8C00');

            ctx.fillStyle = coreGradient;
            ctx.shadowColor = '#FFD700';
            ctx.shadowBlur = 12;

            ctx.beginPath();
            ctx.arc(centerX + 8, centerY - 8, 4, 0, Math.PI * 2);
            ctx.fill();

            // Power level indicators
            ctx.fillStyle = '#FFFFFF';
            ctx.font = 'bold 8px monospace';
            ctx.textAlign = 'center';
            ctx.fillText(this.power.toString(), centerX + 8, centerY - 5);
            
            ctx.restore();
        }
    }

    drawHullDetails(ctx, centerX, centerY) {
        // Advanced hull panel lines
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 1;

        // Panel separation lines
        ctx.beginPath();
        ctx.moveTo(this.x + 6, centerY - this.size/2 + 6);
        ctx.lineTo(this.x + this.size - 6, centerY - this.size/2 + 6);
        
        ctx.moveTo(this.x + 6, centerY + this.size/2 - 6);
        ctx.lineTo(this.x + this.size - 6, centerY + this.size/2 - 6);
        
        ctx.moveTo(this.x + 6, centerY - this.size/2 + 6);
        ctx.lineTo(this.x + 6, centerY + this.size/2 - 6);
        
        ctx.moveTo(this.x + this.size - 6, centerY - this.size/2 + 6);
        ctx.lineTo(this.x + this.size - 6, centerY + this.size/2 - 6);
        
        ctx.stroke();
        ctx.restore();
    }

    drawArmorPlating(ctx, centerX, centerY, darkColor) {
        ctx.save();
        ctx.fillStyle = darkColor;

        // Armor plates
        const platePositions = [
            {x: this.x + 3, y: centerY - this.size/2 + 3, w: 6, h: 6},
            {x: this.x + this.size - 9, y: centerY - this.size/2 + 3, w: 6, h: 6},
            {x: this.x + 3, y: centerY + this.size/2 - 9, w: 6, h: 6},
            {x: this.x + this.size - 9, y: centerY + this.size/2 - 9, w: 6, h: 6}
        ];

        platePositions.forEach(plate => {
            ctx.beginPath();
            this.roundRect(ctx, plate.x, plate.y, plate.w, plate.h, 2);
            ctx.fill();
        });

        // Center reinforcement
        ctx.beginPath();
        this.roundRect(ctx, centerX - 3, centerY - 3, 6, 6, 1);
        ctx.fill();

        ctx.restore();
    }

    drawAIStatusIndicators(ctx, centerX, centerY, accentColor, time) {
        // AI behavior indicator
        const statusColors = {
            'patrol': '#4ADE80',
            'alert': '#FBBF24', 
            'combat': '#EF4444',
            'hunting': '#F97316'
        };

        const currentStatus = 'patrol'; // Simplified for demo
        const statusColor = statusColors[currentStatus] || '#4ADE80';

        ctx.save();
        ctx.fillStyle = statusColor;
        ctx.shadowColor = statusColor;
        ctx.shadowBlur = 6;
        ctx.globalAlpha = 0.6 + 0.4 * Math.sin(time * 4);

        ctx.beginPath();
        ctx.arc(centerX + 10, centerY - 10, 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    drawEnemyTypeIndicator(ctx, centerX, centerY, accentColor, time) {
        if (this.tankType === 'armored') {
            // Advanced star for armored units
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(time * 2);
            
            ctx.fillStyle = accentColor;
            ctx.shadowColor = accentColor;
            ctx.shadowBlur = 10;

            // 6-point star
            ctx.beginPath();
            for (let i = 0; i < 6; i++) {
                const angle = (i / 6) * Math.PI * 2 - Math.PI / 2;
                const x = Math.cos(angle) * 6;
                const y = Math.sin(angle) * 6;
                
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
                
                // Inner point
                const innerAngle = ((i + 0.5) / 6) * Math.PI * 2 - Math.PI / 2;
                const innerX = Math.cos(innerAngle) * 3;
                const innerY = Math.sin(innerAngle) * 3;
                ctx.lineTo(innerX, innerY);
            }
            ctx.closePath();
            ctx.fill();

            ctx.restore();
        } else {
            // Pulsing dot for basic units
            ctx.save();
            ctx.fillStyle = accentColor;
            ctx.shadowColor = accentColor;
            ctx.shadowBlur = 8;

            const pulseSize = 2 + Math.sin(time * 3) * 1;
            ctx.beginPath();
            ctx.arc(centerX, centerY, pulseSize, 0, Math.PI * 2);
            ctx.fill();

            ctx.restore();
        }
    }

    drawParticleEffects(ctx) {
        // Draw exhaust particles
        this.exhaustParticles.forEach(particle => {
            const alpha = particle.life / particle.maxLife;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = particle.color;
            ctx.shadowColor = particle.color;
            ctx.shadowBlur = 6;

            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // Draw spark effects
        this.sparkEffects.forEach(particle => {
            const alpha = particle.life / particle.maxLife;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = particle.color;
            ctx.shadowColor = particle.color;
            ctx.shadowBlur = 4;

            // Star sparkle
            ctx.beginPath();
            for (let i = 0; i < 4; i++) {
                const angle = (i / 4) * Math.PI * 2;
                const radius = i % 2 === 0 ? particle.size : particle.size * 0.5;
                const x = particle.x + Math.cos(angle) * radius;
                const y = particle.y + Math.sin(angle) * radius;
                
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        });
    }

    drawEnergyField(ctx) {
        this.energyField.forEach(particle => {
            const alpha = (particle.life / particle.maxLife) * 0.5;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = this.isPlayer ? '#3B82F6' : '#22C55E';
            ctx.shadowColor = this.isPlayer ? '#3B82F6' : '#22C55E';
            ctx.shadowBlur = 4;

            ctx.beginPath();
            ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }

    drawUltraModernHealthBar(ctx) {
        const barWidth = this.size + 8;
        const barHeight = 8;
        const barY = this.y - 18;
        const barX = this.x - 4;

        ctx.save();

        // Modern background with gradient
        const bgGradient = ctx.createLinearGradient(barX, barY, barX, barY + barHeight);
        bgGradient.addColorStop(0, '#1E293B');
        bgGradient.addColorStop(1, '#0F172A');

        ctx.fillStyle = bgGradient;
        ctx.beginPath();
        this.roundRect(ctx, barX, barY, barWidth, barHeight, 4);
        ctx.fill();

        // Glowing border
        ctx.strokeStyle = '#3B82F6';
        ctx.lineWidth = 1;
        ctx.shadowColor = '#3B82F6';
        ctx.shadowBlur = 4;
        ctx.stroke();

        // Health segments with modern gradients
        const segmentWidth = (barWidth - 4) / this.maxArmor;
        for (let i = 0; i < this.maxArmor; i++) {
            const segmentX = barX + 2 + i * segmentWidth;

            if (i < this.armor) {
                let healthGradient = ctx.createLinearGradient(segmentX, barY, segmentX, barY + barHeight);

                if (this.armor === this.maxArmor) {
                    healthGradient.addColorStop(0, '#10B981');
                    healthGradient.addColorStop(1, '#059669');
                } else if (this.armor === 2) {
                    healthGradient.addColorStop(0, '#F59E0B');
                    healthGradient.addColorStop(1, '#D97706');
                } else {
                    healthGradient.addColorStop(0, '#EF4444');
                    healthGradient.addColorStop(1, '#DC2626');
                }

                ctx.fillStyle = healthGradient;
                ctx.shadowBlur = 6;
                ctx.shadowColor = this.armor === this.maxArmor ? '#10B981' : 
                                  this.armor === 2 ? '#F59E0B' : '#EF4444';

                ctx.beginPath();
                this.roundRect(ctx, segmentX, barY + 2, segmentWidth - 2, barHeight - 4, 2);
                ctx.fill();
            }

            // Segment separators
            if (i < this.maxArmor - 1) {
                ctx.strokeStyle = '#1E293B';
                ctx.lineWidth = 1;
                ctx.shadowBlur = 0;
                ctx.beginPath();
                ctx.moveTo(segmentX + segmentWidth, barY + 1);
                ctx.lineTo(segmentX + segmentWidth, barY + barHeight - 1);
                ctx.stroke();
            }
        }

        // Critical health pulse effect
        if (this.invulnerable && this.invulnerabilityTime > 1500) {
            const time = Date.now() * 0.01;
            const pulseIntensity = 0.5 + 0.5 * Math.sin(time);

            ctx.shadowColor = '#EF4444';
            ctx.shadowBlur = 15 * pulseIntensity;
            ctx.strokeStyle = `rgba(239, 68, 68, ${pulseIntensity})`;
            ctx.lineWidth = 3;
            ctx.beginPath();
            this.roundRect(ctx, barX - 2, barY - 2, barWidth + 4, barHeight + 4, 6);
            ctx.stroke();
        }

        ctx.restore();
    }

    isHiddenByBush(gameMap) {
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2;

        // Check multiple points of the tank
        const checkPoints = [
            {x: this.x + 5, y: this.y + 5},
            {x: this.x + this.size - 5, y: this.y + 5},
            {x: this.x + 5, y: this.y + this.size - 5},
            {x: this.x + this.size - 5, y: this.y + this.size - 5},
            {x: centerX, y: centerY}
        ];

        let hiddenPoints = 0;
        for (let point of checkPoints) {
            if (gameMap.isCoveredByBush(point.x, point.y)) {
                hiddenPoints++;
            }
        }

        return hiddenPoints >= 3;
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

    // Utility function for rounded rectangles
    roundRect(ctx, x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
    }
}