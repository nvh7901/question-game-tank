class Bullet {
    constructor(x, y, direction, power, isPlayerBullet) {
        this.x = x;
        this.y = y;
        this.direction = direction;
        this.power = power;
        this.isPlayerBullet = isPlayerBullet;
        this.speed = 8;
        this.size = 6;
        this.active = true;
        this.trail = [];
        this.maxTrailLength = 8;
        
        // Modern visual effects
        this.glowIntensity = 1;
        this.sparkles = [];
        this.age = 0;
    }
    
    update() {
        if (!this.active) return;
        
        this.age++;
        
        // Store trail positions
        this.trail.push({x: this.x, y: this.y});
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }
        
        // Move bullet
        switch(this.direction) {
            case 'up':
                this.y -= this.speed;
                break;
            case 'down':
                this.y += this.speed;
                break;
            case 'left':
                this.x -= this.speed;
                break;
            case 'right':
                this.x += this.speed;
                break;
        }
        
        // Create sparkle effects
        if (this.age % 2 === 0) {
            this.sparkles.push({
                x: this.x + (Math.random() - 0.5) * this.size,
                y: this.y + (Math.random() - 0.5) * this.size,
                life: 10,
                maxLife: 10,
                size: Math.random() * 2 + 1
            });
        }
        
        // Update sparkles
        this.sparkles = this.sparkles.filter(sparkle => {
            sparkle.life--;
            return sparkle.life > 0;
        });
        
        // Check bounds
        if (this.x < 0 || this.x > 750 || this.y < 0 || this.y > 750) {
            this.active = false;
        }
        
        // Update glow effect
        this.glowIntensity = 0.8 + 0.4 * Math.sin(this.age * 0.3);
    }
    
    draw(ctx) {
        if (!this.active) return;
        
        ctx.save();
        
        // Draw trail
        this.drawTrail(ctx);
        
        // Draw sparkles
        this.drawSparkles(ctx);
        
        // Main bullet with modern effects
        this.drawModernBullet(ctx);
        
        ctx.restore();
    }
    
    drawTrail(ctx) {
        if (this.trail.length < 2) return;
        
        const color = this.isPlayerBullet ? '#3B82F6' : '#EF4444';
        
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.6;
        
        ctx.beginPath();
        ctx.moveTo(this.trail[0].x, this.trail[0].y);
        
        for (let i = 1; i < this.trail.length; i++) {
            const alpha = i / this.trail.length * 0.6;
            ctx.globalAlpha = alpha;
            ctx.lineTo(this.trail[i].x, this.trail[i].y);
        }
        
        ctx.stroke();
        ctx.globalAlpha = 1;
    }
    
    drawSparkles(ctx) {
        const sparkleColor = this.isPlayerBullet ? '#87CEEB' : '#FFB3BA';
        
        this.sparkles.forEach(sparkle => {
            const alpha = sparkle.life / sparkle.maxLife;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = sparkleColor;
            ctx.shadowColor = sparkleColor;
            ctx.shadowBlur = 4;
            
            ctx.beginPath();
            ctx.arc(sparkle.x, sparkle.y, sparkle.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });
    }
    
    drawModernBullet(ctx) {
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2;
        
        // Outer glow
        ctx.save();
        const glowColor = this.isPlayerBullet ? '#3B82F6' : '#EF4444';
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 15 * this.glowIntensity;
        
        // Bullet gradient
        const gradient = ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, this.size
        );
        
        if (this.isPlayerBullet) {
            gradient.addColorStop(0, '#87CEEB');
            gradient.addColorStop(0.7, '#3B82F6');
            gradient.addColorStop(1, '#1E40AF');
        } else {
            gradient.addColorStop(0, '#FFB3BA');
            gradient.addColorStop(0.7, '#EF4444');
            gradient.addColorStop(1, '#DC2626');
        }
        
        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY, this.size/2, 0, Math.PI * 2);
        ctx.fill();
        
        // Inner highlight
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
        ctx.beginPath();
        ctx.arc(centerX - 1, centerY - 1, this.size/4, 0, Math.PI * 2);
        ctx.fill();
        
        // Power level indicator
        if (this.power > 1) {
            ctx.strokeStyle = '#FFD700';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(centerX, centerY, this.size/2 + 2, 0, Math.PI * 2);
            ctx.stroke();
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
}