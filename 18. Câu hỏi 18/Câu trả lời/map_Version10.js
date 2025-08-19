class GameMap {
    constructor(assetManager) {
        this.tileSize = 50;
        this.mapSize = 15;
        this.tiles = [];
        this.baseProtected = false;
        this.baseProtectionTime = 0;
        this.originalBaseWalls = [];
        this.assetManager = assetManager;
        
        this.initializeMap();
    }
    
    // ... (giữ nguyên các method khác) ...
    
    draw(ctx) {
        // Draw all tiles EXCEPT bushes first (bushes will be drawn last to cover tanks)
        for (let y = 0; y < this.mapSize; y++) {
            for (let x = 0; x < this.mapSize; x++) {
                const tile = this.tiles[y][x];
                const drawX = x * this.tileSize;
                const drawY = y * this.tileSize;
                
                switch(tile) {
                    case 1:
                        this.drawBrick(ctx, drawX, drawY);
                        break;
                    case 2:
                        this.drawSteel(ctx, drawX, drawY);
                        break;
                    case 3:
                        this.drawWater(ctx, drawX, drawY);
                        break;
                    case 4:
                        // Skip bushes - draw them later in drawBushes()
                        break;
                    case 5:
                        this.drawEagle(ctx, drawX, drawY);
                        break;
                    case 6:
                        this.drawDeadEagle(ctx, drawX, drawY);
                        break;
                }
            }
        }
        
        // Note: Bushes will be drawn in game.js after tanks to create hiding effect
    }
    
    drawBrick(ctx, x, y) {
        const brickImg = this.assetManager.getImage('brick');
        if (brickImg) {
            ctx.drawImage(brickImg, x, y, this.tileSize, this.tileSize);
        } else {
            // Fallback brick drawing
            ctx.fillStyle = '#D08030';
            ctx.fillRect(x, y, this.tileSize, this.tileSize);
            
            // Brick pattern
            const brickW = this.tileSize / 4;
            const brickH = this.tileSize / 4;
            ctx.strokeStyle = '#A06020';
            ctx.lineWidth = 1;
            for (let by = 0; by < 4; by++) {
                for (let bx = 0; bx < 4; bx++) {
                    ctx.strokeRect(x + bx * brickW, y + by * brickH, brickW, brickH);
                }
            }
        }
    }
    
    drawSteel(ctx, x, y) {
        const steelImg = this.assetManager.getImage('steel');
        if (steelImg) {
            ctx.drawImage(steelImg, x, y, this.tileSize, this.tileSize);
        } else {
            // Fallback steel drawing
            ctx.fillStyle = '#C0C0C0';
            ctx.fillRect(x, y, this.tileSize, this.tileSize);
            
            ctx.strokeStyle = '#808080';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, this.tileSize, this.tileSize);
            
            // Rivets
            ctx.fillStyle = '#A0A0A0';
            const rivetSize = 4;
            for (let i = 1; i < 4; i++) {
                for (let j = 1; j < 4; j++) {
                    const rx = x + (this.tileSize / 4) * i;
                    const ry = y + (this.tileSize / 4) * j;
                    ctx.fillRect(rx - rivetSize/2, ry - rivetSize/2, rivetSize, rivetSize);
                }
            }
        }
    }
    
    // BEAUTIFUL HAND-DRAWN BUSH - Always use code (no image)
    drawBush(ctx, x, y) {
        // Multi-layered bush for Tank 1990 authentic look
        
        // Base layer - dark green
        ctx.fillStyle = '#2D5016';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Second layer - medium green with random shapes
        ctx.fillStyle = '#4A7C00';
        for (let i = 0; i < 25; i++) {
            const bushX = x + Math.random() * this.tileSize;
            const bushY = y + Math.random() * this.tileSize;
            const size = Math.random() * 8 + 4;
            
            ctx.beginPath();
            ctx.arc(bushX, bushY, size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Third layer - bright green clusters
        ctx.fillStyle = '#68B030';
        for (let i = 0; i < 20; i++) {
            const clusterX = x + Math.random() * this.tileSize;
            const clusterY = y + Math.random() * this.tileSize;
            const clusterSize = Math.random() * 6 + 3;
            
            ctx.beginPath();
            ctx.arc(clusterX, clusterY, clusterSize, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Fourth layer - light green highlights
        ctx.fillStyle = '#90EE90';
        for (let i = 0; i < 15; i++) {
            const lightX = x + Math.random() * this.tileSize;
            const lightY = y + Math.random() * this.tileSize;
            const lightSize = Math.random() * 4 + 2;
            
            ctx.beginPath();
            ctx.arc(lightX, lightY, lightSize, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Top layer - very light spots for texture
        ctx.fillStyle = '#B8FFB8';
        for (let i = 0; i < 8; i++) {
            const spotX = x + Math.random() * this.tileSize;
            const spotY = y + Math.random() * this.tileSize;
            const spotSize = Math.random() * 3 + 1;
            
            ctx.beginPath();
            ctx.arc(spotX, spotY, spotSize, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Add some random texture lines for realism
        ctx.strokeStyle = '#1F3F0E';
        ctx.lineWidth = 1;
        for (let i = 0; i < 10; i++) {
            const startX = x + Math.random() * this.tileSize;
            const startY = y + Math.random() * this.tileSize;
            const endX = startX + (Math.random() - 0.5) * 10;
            const endY = startY + (Math.random() - 0.5) * 10;
            
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(endX, endY);
            ctx.stroke();
        }
    }
    
    // BEAUTIFUL HAND-DRAWN EAGLE - Always use code (no image)
    drawEagle(ctx, x, y) {
        // Golden background with gradient
        const gradient = ctx.createRadialGradient(
            x + this.tileSize/2, y + this.tileSize/2, 0,
            x + this.tileSize/2, y + this.tileSize/2, this.tileSize/2
        );
        gradient.addColorStop(0, '#FFD700');
        gradient.addColorStop(1, '#B8860B');
        
        ctx.fillStyle = gradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        const centerX = x + this.tileSize/2;
        const centerY = y + this.tileSize/2;
        
        // Eagle body
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.ellipse(centerX, centerY + 5, 18, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Eagle wings
        ctx.fillStyle = '#A0522D';
        // Left wing
        ctx.beginPath();
        ctx.ellipse(centerX - 12, centerY, 8, 15, -0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // Right wing
        ctx.beginPath();
        ctx.ellipse(centerX + 12, centerY, 8, 15, 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // Eagle head
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(centerX, centerY - 8, 10, 0, Math.PI * 2);
        ctx.fill();
        
        // Eagle beak
        ctx.fillStyle = '#FFA500';
        ctx.beginPath();
        ctx.moveTo(centerX - 3, centerY - 5);
        ctx.lineTo(centerX - 8, centerY - 3);
        ctx.lineTo(centerX - 3, centerY - 1);
        ctx.closePath();
        ctx.fill();
        
        // Eagle eye
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(centerX + 2, centerY - 10, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Eye gleam
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(centerX + 3, centerY - 11, 1, 0, Math.PI * 2);
        ctx.fill();
        
        // Wing details
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 1;
        // Left wing feathers
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(centerX - 16, centerY - 5 + i * 5);
            ctx.lineTo(centerX - 8, centerY - 3 + i * 5);
            ctx.stroke();
        }
        
        // Right wing feathers
        for (let i = 0; i < 3; i++) {
            ctx.beginPath();
            ctx.moveTo(centerX + 16, centerY - 5 + i * 5);
            ctx.lineTo(centerX + 8, centerY - 3 + i * 5);
            ctx.stroke();
        }
        
        // Tail feathers
        ctx.fillStyle = '#8B4513';
        ctx.beginPath();
        ctx.moveTo(centerX, centerY + 17);
        ctx.lineTo(centerX - 5, centerY + 20);
        ctx.lineTo(centerX, centerY + 15);
        ctx.lineTo(centerX + 5, centerY + 20);
        ctx.closePath();
        ctx.fill();
        
        // Border glow effect
        ctx.save();
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 8;
        ctx.strokeStyle = '#FF6B35';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 3, y + 3, this.tileSize - 6, this.tileSize - 6);
        ctx.restore();
        
        // Protective border
        if (this.baseProtected) {
            ctx.save();
            ctx.shadowColor = '#00FFFF';
            ctx.shadowBlur = 15;
            ctx.strokeStyle = '#00FFFF';
            ctx.lineWidth = 4;
            ctx.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
            ctx.restore();
        }
    }
    
    drawDeadEagle(ctx, x, y) {
        // Dark background
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        const centerX = x + this.tileSize/2;
        const centerY = y + this.tileSize/2;
        
        // Broken eagle remains
        ctx.fillStyle = '#654321';
        
        // Scattered feathers
        for (let i = 0; i < 8; i++) {
            const featherX = centerX + (Math.random() - 0.5) * 30;
            const featherY = centerY + (Math.random() - 0.5) * 30;
            const angle = Math.random() * Math.PI * 2;
            
            ctx.save();
            ctx.translate(featherX, featherY);
            ctx.rotate(angle);
            ctx.fillStyle = i % 2 === 0 ? '#8B4513' : '#A0522D';
            ctx.fillRect(-3, -8, 6, 16);
            ctx.restore();
        }
        
        // Explosion debris
        ctx.fillStyle = '#FF4500';
        for (let i = 0; i < 12; i++) {
            const debrisX = centerX + (Math.random() - 0.5) * 35;
            const debrisY = centerY + (Math.random() - 0.5) * 35;
            const size = Math.random() * 4 + 2;
            
            ctx.beginPath();
            ctx.arc(debrisX, debrisY, size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Smoke/ash particles
        ctx.fillStyle = 'rgba(128, 128, 128, 0.7)';
        for (let i = 0; i < 15; i++) {
            const smokeX = centerX + (Math.random() - 0.5) * 40;
            const smokeY = centerY + (Math.random() - 0.5) * 40;
            const smokeSize = Math.random() * 3 + 1;
            
            ctx.beginPath();
            ctx.arc(smokeX, smokeY, smokeSize, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Central explosion mark
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
        ctx.fill();
        
        // Cracked ground effect
        ctx.strokeStyle = '#2F1B14';
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
            const angle = (Math.PI * 2 / 6) * i;
            const startX = centerX + Math.cos(angle) * 8;
            const startY = centerY + Math.sin(angle) * 8;
            const endX = centerX + Math.cos(angle) * 20;
            const endY = centerY + Math.sin(angle) * 20;
            
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(endX, endY);
            ctx.stroke();
        }
    }
    
    drawWater(ctx, x, y) {
        const time = Date.now() * 0.003;
        
        // Animated water base
        const blue1 = Math.floor(180 + 75 * Math.sin(time + x * 0.01));
        const blue2 = Math.floor(120 + 60 * Math.sin(time + y * 0.015));
        ctx.fillStyle = `rgb(30, ${Math.floor((blue1 + blue2) / 6)}, ${Math.floor((blue1 + blue2) / 2)})`;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Wave patterns
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        for (let i = 0; i < 4; i++) {
            const waveOffset = 6 * Math.sin(time * (1.5 + i * 0.5) + x * 0.05 + y * 0.03);
            const waveY = y + (this.tileSize / 5) * (i + 1) + waveOffset;
            ctx.fillRect(x, waveY, this.tileSize, 3);
        }
        
        // Sparkles
        if (Math.random() < 0.1) {
            ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            const sparkleX = x + Math.random() * this.tileSize;
            const sparkleY = y + Math.random() * this.tileSize;
            ctx.fillRect(sparkleX, sparkleY, 2, 2);
        }
    }
    
    // ... (giữ nguyên các method khác)
}