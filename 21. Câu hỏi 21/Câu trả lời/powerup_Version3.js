class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type; // 'star', 'shovel', 'helmet', 'clock', 'grenade'
        this.size = 30;
        this.active = true;
        this.lifeTime = 15000; // 15 seconds
        this.spawnTime = Date.now();
        
        // Modern effects
        this.floatOffset = Math.random() * Math.PI * 2;
        this.rotationSpeed = 0.02;
        this.rotation = 0;
        this.pulsePhase = Math.random() * Math.PI * 2;
        this.sparkles = [];
        this.aura = [];
    }
    
    update() {
        if (!this.active) return;
        
        // Check lifetime
        if (Date.now() - this.spawnTime > this.lifeTime) {
            this.active = false;
            return;
        }
        
        // Update visual effects
        this.rotation += this.rotationSpeed;
        this.floatOffset += 0.05;
        this.pulsePhase += 0.1;
        
        // Create sparkle effects
        if (Math.random() < 0.3) {
            this.sparkles.push({
                x: this.x + Math.random() * this.size,
                y: this.y + Math.random() * this.size,
                vx: (Math.random() - 0.5) * 2,
                vy: (Math.random() - 0.5) * 2,
                life: 30,
                maxLife: 30,
                size: Math.random() * 3 + 1,
                color: this.getSparkleColor()
            });
        }
        
        // Update sparkles
        this.sparkles.forEach(sparkle => {
            sparkle.x += sparkle.vx;
            sparkle.y += sparkle.vy;
            sparkle.life--;
            sparkle.vy += 0.1; // gravity
        });
        
        this.sparkles = this.sparkles.filter(sparkle => sparkle.life > 0);
        
        // Create aura effect
        if (Math.random() < 0.5) {
            const angle = Math.random() * Math.PI * 2;
            const distance = 20 + Math.random() * 10;
            this.aura.push({
                x: this.x + this.size/2 + Math.cos(angle) * distance,
                y: this.y + this.size/2 + Math.sin(angle) * distance,
                life: 20,
                maxLife: 20,
                angle: angle,
                distance: distance
            });
        }
        
        // Update aura
        this.aura.forEach(particle => {
            particle.life--;
            particle.distance += 0.5;
            particle.x = this.x + this.size/2 + Math.cos(particle.angle) * particle.distance;
            particle.y = this.y + this.size/2 + Math.sin(particle.angle) * particle.distance;
        });
        
        this.aura = this.aura.filter(particle => particle.life > 0);
    }
    
    draw(ctx) {
        if (!this.active) return;
        
        ctx.save();
        
        // Floating animation
        const floatY = this.y + Math.sin(this.floatOffset) * 3;
        
        // Draw aura
        this.drawAura(ctx, floatY);
        
        // Draw sparkles
        this.drawSparkles(ctx);
        
        // Main power-up
        this.drawPowerUp(ctx, floatY);
        
        // Lifetime indicator
        this.drawLifetimeIndicator(ctx, floatY);
        
        ctx.restore();
    }
    
    drawAura(ctx, floatY) {
        const centerX = this.x + this.size/2;
        const centerY = floatY + this.size/2;
        
        // Pulsing aura
        const auraSize = this.size + 20 + 10 * Math.sin(this.pulsePhase);
        const auraGradient = ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, auraSize
        );
        
        const auraColor = this.getAuraColor();
        auraGradient.addColorStop(0, auraColor.replace('1)', '0.3)'));
        auraGradient.addColorStop(0.5, auraColor.replace('1)', '0.1)'));
        auraGradient.addColorStop(1, auraColor.replace('1)', '0)'));
        
        ctx.fillStyle = auraGradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, auraSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw aura particles
        this.aura.forEach(particle => {
            const alpha = particle.life / particle.maxLife;
            ctx.save();
            ctx.globalAlpha = alpha * 0.6;
            ctx.fillStyle = this.getTypeColor();
            ctx.beginPath();
            ctx.arc(particle.x, particle.y, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }
    
    drawSparkles(ctx) {
        this.sparkles.forEach(sparkle => {
            const alpha = sparkle.life / sparkle.maxLife;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = sparkle.color;
            ctx.shadowColor = sparkle.color;
            ctx.shadowBlur = 6;
            
            // Star sparkle
            const sparkleX = sparkle.x;
            const sparkleY = sparkle.y;
            const size = sparkle.size;
            
            ctx.beginPath();
            for (let i = 0; i < 4; i++) {
                const angle = (i / 4) * Math.PI * 2;
                const radius = i % 2 === 0 ? size : size * 0.5;
                const x = sparkleX + Math.cos(angle) * radius;
                const y = sparkleY + Math.sin(angle) * radius;
                
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        });
    }
    
    drawPowerUp(ctx, floatY) {
        const centerX = this.x + this.size/2;
        const centerY = floatY + this.size/2;
        
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(this.rotation);
        
        // Background circle with gradient
        const bgGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, this.size/2);
        const typeColor = this.getTypeColor();
        
        bgGradient.addColorStop(0, typeColor);
        bgGradient.addColorStop(0.7, this.darkenColor(typeColor, 0.7));
        bgGradient.addColorStop(1, this.darkenColor(typeColor, 0.4));
        
        ctx.fillStyle = bgGradient;
        ctx.shadowColor = typeColor;
        ctx.shadowBlur = 15;
        
        ctx.beginPath();
        ctx.arc(0, 0, this.size/2 - 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Border glow
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.8;
        ctx.stroke();
        
        // Draw type-specific icon
        this.drawTypeIcon(ctx);
        
        ctx.restore();
    }
    
    drawTypeIcon(ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1;
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        switch(this.type) {
            case 'star':
                // 5-point star
                ctx.beginPath();
                for (let i = 0; i < 5; i++) {
                    const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
                    const x = Math.cos(angle) * 8;
                    const y = Math.sin(angle) * 8;
                    
                    if (i === 0) ctx.moveTo(x, y);
                    else ctx.lineTo(x, y);
                    
                    // Inner point
                    const innerAngle = ((i + 0.5) / 5) * Math.PI * 2 - Math.PI / 2;
                    const innerX = Math.cos(innerAngle) * 4;
                    const innerY = Math.sin(innerAngle) * 4;
                    ctx.lineTo(innerX, innerY);
                }
                ctx.closePath();
                ctx.fill();
                ctx.stroke();
                break;
                
            case 'shovel':
                // Shovel icon
                ctx.fillStyle = '#8B4513';
                ctx.fillRect(-2, -8, 4, 12);
                ctx.fillStyle = '#C0C0C0';
                ctx.fillRect(-6, -10, 12, 6);
                ctx.strokeRect(-6, -10, 12, 6);
                break;
                
            case 'helmet':
                // Helmet icon
                ctx.fillStyle = '#228B22';
                ctx.beginPath();
                ctx.arc(0, -2, 8, 0, Math.PI, true);
                ctx.fill();
                ctx.stroke();
                ctx.fillRect(-10, -2, 20, 4);
                break;
                
            case 'clock':
                // Clock icon
                ctx.beginPath();
                ctx.arc(0, 0, 8, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                
                ctx.strokeStyle = '#000000';
                ctx.lineWidth = 2;
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(0, -6);
                ctx.moveTo(0, 0);
                ctx.lineTo(4, 0);
                ctx.stroke();
                break;
                
            case 'grenade':
                // Grenade icon
                ctx.fillStyle = '#228B22';
                ctx.beginPath();
                ctx.arc(0, 2, 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.stroke();
                
                ctx.fillStyle = '#FFD700';
                ctx.fillRect(-1, -8, 2, 6);
                break;
        }
        
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
    }
    
    drawLifetimeIndicator(ctx, floatY) {
        const remainingTime = this.lifeTime - (Date.now() - this.spawnTime);
        const timeRatio = remainingTime / this.lifeTime;
        
        if (timeRatio < 0.3) {
            // Warning indicator when time is running out
            const warningIntensity = Math.sin(Date.now() * 0.01) * 0.5 + 0.5;
            
            ctx.save();
            ctx.strokeStyle = `rgba(255, 0, 0, ${warningIntensity})`;
            ctx.lineWidth = 3;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            ctx.arc(this.x + this.size/2, floatY + this.size/2, this.size/2 + 5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }
        
        // Time bar
        const barWidth = this.size;
        const barHeight = 3;
        const barX = this.x;
        const barY = floatY + this.size + 5;
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        const timeColor = timeRatio > 0.5 ? '#00FF00' : timeRatio > 0.2 ? '#FFFF00' : '#FF0000';
        ctx.fillStyle = timeColor;
        ctx.fillRect(barX, barY, barWidth * timeRatio, barHeight);
    }
    
    getTypeColor() {
        switch(this.type) {
            case 'star': return '#FFD700';
            case 'shovel': return '#8B4513';
            case 'helmet': return '#228B22';
            case 'clock': return '#FF6347';
            case 'grenade': return '#32CD32';
            default: return '#FFFFFF';
        }
    }
    
    getAuraColor() {
        switch(this.type) {
            case 'star': return 'rgba(255, 215, 0, 1)';
            case 'shovel': return 'rgba(139, 69, 19, 1)';
            case 'helmet': return 'rgba(34, 139, 34, 1)';
            case 'clock': return 'rgba(255, 99, 71, 1)';
            case 'grenade': return 'rgba(50, 205, 50, 1)';
            default: return 'rgba(255, 255, 255, 1)';
        }
    }
    
    getSparkleColor() {
        switch(this.type) {
            case 'star': return '#FFFF99';
            case 'shovel': return '#DEB887';
            case 'helmet': return '#90EE90';
            case 'clock': return '#FFA07A';
            case 'grenade': return '#98FB98';
            default: return '#FFFFFF';
        }
    }
    
    darkenColor(color, factor) {
        if (color.startsWith('rgba')) {
            return color.replace(/[\d.]+\)$/, `${factor})`);
        }
        return color;
    }
    
    getBounds() {
        return {
            x: this.x,
            y: this.y,
            width: this.size,
            height: this.size
        };
    }
}