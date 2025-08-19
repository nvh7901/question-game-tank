class PowerUp {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.type = type; // 'star' hoặc 'shovel'
        this.size = 30;
        this.active = true;
        this.animationTime = 0;
        this.lifeTime = 10000; // 10 giây
        this.createdAt = Date.now();
        this.blinkTime = 0;
    }
    
    update() {
        this.animationTime += 0.1;
        this.blinkTime += 0.2;
        
        // Kiểm tra thời gian sống
        if (Date.now() - this.createdAt > this.lifeTime) {
            this.active = false;
        }
    }
    
    draw(ctx) {
        if (!this.active) return;
        
        ctx.save();
        
        // Hiệu ứng nhấp nháy khi sắp hết hạn
        if (Date.now() - this.createdAt > this.lifeTime - 3000) {
            ctx.globalAlpha = 0.5 + 0.5 * Math.sin(this.blinkTime * 10);
        }
        
        ctx.translate(this.x + this.size/2, this.y + this.size/2);
        ctx.rotate(this.animationTime);
        
        if (this.type === 'star') {
            this.drawStar(ctx);
        } else if (this.type === 'shovel') {
            this.drawShovel(ctx);
        }
        
        ctx.restore();
    }
    
    drawStar(ctx) {
        const spikes = 5;
        const outerRadius = this.size / 2;
        const innerRadius = outerRadius * 0.4;
        
        ctx.beginPath();
        ctx.fillStyle = '#ffd700';
        ctx.strokeStyle = '#ffaa00';
        ctx.lineWidth = 2;
        
        for (let i = 0; i < spikes * 2; i++) {
            const angle = (i * Math.PI) / spikes;
            const radius = i % 2 === 0 ? outerRadius : innerRadius;
            const x = Math.cos(angle) * radius;
            const y = Math.sin(angle) * radius;
            
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }
    
    drawShovel(ctx) {
        // Handle
        ctx.fillStyle = '#8b4513';
        ctx.fillRect(-this.size/4, -this.size/2, this.size/2, this.size/3);
        
        // Blade
        ctx.fillStyle = '#654321';
        ctx.fillRect(-this.size/8, -this.size/6, this.size/4, this.size/2);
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