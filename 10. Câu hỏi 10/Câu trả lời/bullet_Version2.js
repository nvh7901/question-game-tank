class Bullet {
    constructor(x, y, direction, power = 1, isPlayerBullet = false) {
        this.x = x;
        this.y = y;
        this.direction = direction;
        this.power = power;
        this.isPlayerBullet = isPlayerBullet;
        this.speed = 8;
        this.size = 4;
        this.active = true;
        
        // FIXED: Đạn có thời gian sống như game 1990
        this.lifeTime = 2000; // 2 giây như game gốc
        this.createdAt = Date.now();
        this.maxDistance = 600; // Hoặc giới hạn khoảng cách
        this.travelDistance = 0;
    }
    
    update() {
        if (!this.active) return;
        
        // Kiểm tra thời gian sống
        if (Date.now() - this.createdAt > this.lifeTime) {
            this.active = false;
            return;
        }
        
        // Kiểm tra khoảng cách đã đi
        if (this.travelDistance > this.maxDistance) {
            this.active = false;
            return;
        }
        
        const oldX = this.x;
        const oldY = this.y;
        
        switch(this.direction) {
            case 'up': this.y -= this.speed; break;
            case 'down': this.y += this.speed; break;
            case 'left': this.x -= this.speed; break;
            case 'right': this.x += this.speed; break;
        }
        
        // Tính khoảng cách đã đi
        const dx = this.x - oldX;
        const dy = this.y - oldY;
        this.travelDistance += Math.sqrt(dx * dx + dy * dy);
        
        // Kiểm tra va chạm với biên
        if (this.x < 0 || this.x > 750 || this.y < 0 || this.y > 750) {
            this.active = false;
        }
    }
    
    draw(ctx) {
        if (!this.active) return;
        
        ctx.save();
        ctx.fillStyle = this.isPlayerBullet ? '#ffff00' : '#ff4444';
        ctx.shadowColor = this.isPlayerBullet ? '#ffff00' : '#ff4444';
        ctx.shadowBlur = 8;
        
        // Vẽ đạn với hiệu ứng
        ctx.fillRect(this.x - this.size/2, this.y - this.size/2, this.size, this.size);
        
        // Hiệu ứng trail với opacity giảm dần theo thời gian
        const lifeRatio = (Date.now() - this.createdAt) / this.lifeTime;
        const trailOpacity = Math.max(0.1, 1 - lifeRatio);
        
        ctx.fillStyle = this.isPlayerBullet ? 
            `rgba(255, 255, 0, ${trailOpacity * 0.3})` : 
            `rgba(255, 68, 68, ${trailOpacity * 0.3})`;
        ctx.fillRect(this.x - this.size, this.y - this.size, this.size * 2, this.size * 2);
        
        ctx.restore();
    }
    
    getBounds() {
        return {
            x: this.x - this.size/2,
            y: this.y - this.size/2,
            width: this.size,
            height: this.size
        };
    }
    
    // Method để kiểm tra còn bao nhiêu thời gian
    getRemainingLife() {
        return Math.max(0, this.lifeTime - (Date.now() - this.createdAt));
    }
}