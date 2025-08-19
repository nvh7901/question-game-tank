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
    }
    
    update() {
        if (!this.active) return;
        
        switch(this.direction) {
            case 'up': this.y -= this.speed; break;
            case 'down': this.y += this.speed; break;
            case 'left': this.x -= this.speed; break;
            case 'right': this.x += this.speed; break;
        }
        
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
        ctx.shadowBlur = 10;
        
        ctx.fillRect(this.x - this.size/2, this.y - this.size/2, this.size, this.size);
        
        // Thêm hiệu ứng trail
        ctx.fillStyle = this.isPlayerBullet ? 'rgba(255, 255, 0, 0.3)' : 'rgba(255, 68, 68, 0.3)';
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
}