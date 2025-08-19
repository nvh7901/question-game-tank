class GameMap {
    constructor() {
        this.tileSize = 50;
        this.mapSize = 15;
        this.tiles = [];
        this.baseProtected = false;
        this.baseProtectionTime = 0;
        this.originalBaseWalls = [];
        
        this.initializeMap();
    }
    
    // ... (giữ nguyên các method khác) ...
    
    drawBush(ctx, x, y) {
        // Pixel art bush pattern từ image 1
        const pixelSize = this.tileSize / 16; // 16x16 pixel grid
        
        // Main green color
        ctx.fillStyle = '#68B030';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Create bush pixel pattern based on your image
        const bushPattern = [
            '0111111111111110',
            '1111111111111111',
            '1111011111101111',
            '1110111111111011',
            '1111111111111111',
            '0111111111111110',
            '1111101111011111',
            '1111111111111111',
            '1111111011111111',
            '1101111111111101',
            '1111111111111111',
            '0111111101111110',
            '1111111111111111',
            '1111011111101111',
            '1111111111111111',
            '0111111111111110'
        ];
        
        // Draw white holes/lighter areas
        ctx.fillStyle = '#90D050';
        for (let row = 0; row < 16; row++) {
            for (let col = 0; col < 16; col++) {
                if (bushPattern[row][col] === '0') {
                    ctx.fillRect(
                        x + col * pixelSize,
                        y + row * pixelSize,
                        pixelSize,
                        pixelSize
                    );
                }
            }
        }
        
        // Add some random white spots for variation
        ctx.fillStyle = '#B0F060';
        const whiteSpots = [
            {x: 3, y: 2}, {x: 11, y: 3}, {x: 6, y: 6}, {x: 13, y: 7},
            {x: 8, y: 8}, {x: 2, y: 10}, {x: 9, y: 11}, {x: 14, y: 13}
        ];
        
        for (let spot of whiteSpots) {
            if (Math.random() < 0.7) { // Some randomness
                ctx.fillRect(
                    x + spot.x * pixelSize,
                    y + spot.y * pixelSize,
                    pixelSize * 2,
                    pixelSize * 2
                );
            }
        }
    }
    
    drawBrick(ctx, x, y) {
        // Pixel art brick pattern từ image 2
        const brickW = this.tileSize / 8; // 8 bricks wide
        const brickH = this.tileSize / 6; // 6 bricks high
        
        // Draw brick rows with offset pattern
        for (let row = 0; row < 6; row++) {
            for (let col = 0; col < 8; col++) {
                const brickX = x + col * brickW;
                const brickY = y + row * brickH;
                
                // Brick offset pattern
                const offset = (row % 2) * (brickW / 2);
                const adjustedX = brickX + offset;
                
                // Skip partial bricks at edges
                if (adjustedX + brickW > x + this.tileSize) continue;
                
                // Main brick color
                ctx.fillStyle = '#D08030';
                ctx.fillRect(adjustedX, brickY, brickW, brickH);
                
                // Brick highlight
                ctx.fillStyle = '#F0A040';
                ctx.fillRect(adjustedX, brickY, brickW, brickH * 0.3);
                
                // Brick shadow
                ctx.fillStyle = '#A06020';
                ctx.fillRect(adjustedX, brickY + brickH * 0.7, brickW, brickH * 0.3);
                
                // Mortar lines
                ctx.fillStyle = '#804010';
                ctx.strokeStyle = '#804010';
                ctx.lineWidth = 1;
                ctx.strokeRect(adjustedX, brickY, brickW, brickH);
            }
        }
        
        // Overall border
        ctx.strokeStyle = '#603010';
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, this.tileSize, this.tileSize);
    }
    
    drawSteel(ctx, x, y) {
        // Pixel art steel pattern từ image 3
        const blockW = this.tileSize / 4; // 4x4 steel blocks
        const blockH = this.tileSize / 4;
        
        for (let row = 0; row < 4; row++) {
            for (let col = 0; col < 4; col++) {
                const blockX = x + col * blockW;
                const blockY = y + row * blockH;
                
                // Main steel color
                ctx.fillStyle = '#808080';
                ctx.fillRect(blockX, blockY, blockW, blockH);
                
                // Steel highlight
                ctx.fillStyle = '#B0B0B0';
                ctx.fillRect(blockX, blockY, blockW, blockH * 0.4);
                ctx.fillRect(blockX, blockY, blockW * 0.4, blockH);
                
                // Steel shadow
                ctx.fillStyle = '#505050';
                ctx.fillRect(blockX, blockY + blockH * 0.6, blockW, blockH * 0.4);
                ctx.fillRect(blockX + blockW * 0.6, blockY, blockW * 0.4, blockH);
                
                // Rivets/bolts (small squares in center)
                if ((row + col) % 2 === 0) {
                    ctx.fillStyle = '#404040';
                    const rivetSize = blockW * 0.2;
                    ctx.fillRect(
                        blockX + blockW/2 - rivetSize/2,
                        blockY + blockH/2 - rivetSize/2,
                        rivetSize,
                        rivetSize
                    );
                }
                
                // Block borders
                ctx.strokeStyle = '#303030';
                ctx.lineWidth = 1;
                ctx.strokeRect(blockX, blockY, blockW, blockH);
            }
        }
    }
    
    drawEagle(ctx, x, y) {
        // Pixel art eagle từ image 4
        const pixelSize = this.tileSize / 32; // 32x32 grid for detailed eagle
        
        // Background
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Eagle pixel art pattern (simplified version of your eagle)
        this.drawPixelArt(ctx, x, y, pixelSize, this.getEaglePattern());
    }
    
    drawDeadEagle(ctx, x, y) {
        // Dead eagle with explosion effect
        ctx.fillStyle = '#8B0000';
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Draw broken eagle pieces
        const pixelSize = this.tileSize / 32;
        this.drawPixelArt(ctx, x, y, pixelSize, this.getDeadEaglePattern());
        
        // Add smoke/debris
        for (let i = 0; i < 8; i++) {
            ctx.fillStyle = `rgba(100, 100, 100, ${0.3 + Math.random() * 0.4})`;
            const smokeX = x + Math.random() * this.tileSize;
            const smokeY = y + Math.random() * this.tileSize;
            const smokeSize = 2 + Math.random() * 4;
            ctx.fillRect(smokeX, smokeY, smokeSize, smokeSize);
        }
    }
    
    drawPixelArt(ctx, startX, startY, pixelSize, pattern) {
        for (let row = 0; row < pattern.length; row++) {
            for (let col = 0; col < pattern[row].length; col++) {
                const pixel = pattern[row][col];
                if (pixel !== '0') {
                    ctx.fillStyle = this.getPixelColor(pixel);
                    ctx.fillRect(
                        startX + col * pixelSize,
                        startY + row * pixelSize,
                        pixelSize,
                        pixelSize
                    );
                }
            }
        }
    }
    
    getPixelColor(pixel) {
        const colors = {
            '1': '#8B4513', // Brown (eagle body)
            '2': '#D2691E', // Light brown
            '3': '#FFFFFF', // White (eagle head)
            '4': '#FFD700', // Yellow (beak)
            '5': '#FF4500', // Orange (feet)
            '6': '#000000', // Black (outline)
            '7': '#F5DEB3', // Wheat (light body)
            '8': '#40E0D0', // Turquoise (eye)
            '9': '#FF0000'  // Red (blood/damage)
        };
        return colors[pixel] || '#000000';
    }
    
    getEaglePattern() {
        // Simplified eagle pattern based on your image
        return [
            '00000000666660000000000000000000',
            '00000066111116600000000000000000',
            '00000611111111160000000000000000',
            '00006111111111116000000000000000',
            '00061111722211111600000000000000',
            '00611117333371111160000000000000',
            '06111117333371111116000000000000',
            '61111117388371111111600000000000',
            '11111117333371111111160000000000',
            '11111117333371111111116000000000',
            '11111117444471111111111600000000',
            '11111117444471111111111160000000',
            '11111111444411111111111116000000',
            '11111111444411111111111111600000',
            '11111111111111111111111111160000',
            '11111111111111111111111111116000',
            '11111111111111111111111111111600',
            '11111111111111111111111111111160',
            '11111111111111111111111111111116',
            '11111111111111111111111111111111',
            '11111111111111111111111111111111',
            '61111111111111111111111111111116',
            '06111111111111111111111111111160',
            '00611111111111111111111111111600',
            '00061111111111111111111111116000',
            '00006111111111111111111111160000',
            '00000611111111111111111111600000',
            '00000061111111111111111116000000',
            '00000006111155511111111600000000',
            '00000000611555561111160000000000',
            '00000000061155516111600000000000',
            '00000000006666666600000000000000'
        ];
    }
    
    getDeadEaglePattern() {
        // Broken/destroyed eagle pattern
        return [
            '00000000999990000000000000000000',
            '00000099911119900000000000000000',
            '00000911999999190000000000000000',
            '00009119999999919000000000000000',
            '00091119999999111900000000000000',
            '00911119999999111190000000000000',
            '09111199999999911119000000000000',
            '91111199999999911111900000000000',
            '11111199999999911111190000000000',
            '11111199999999911111119000000000',
            '11111199999999911111111900000000',
            '11111199999999911111111190000000',
            '11111199999999911111111119000000',
            '11111199999999911111111111900000',
            '11111111999999111111111111190000',
            '11111111999999111111111111119000'
        ];
    }
    
    drawWater(ctx, x, y) {
        const time = Date.now() * 0.003;
        
        // Base water colors with animation
        const blue1 = Math.floor(180 + 75 * Math.sin(time + x * 0.01));
        const blue2 = Math.floor(120 + 60 * Math.sin(time + y * 0.015));
        ctx.fillStyle = `rgb(30, ${Math.floor((blue1 + blue2) / 6)}, ${Math.floor((blue1 + blue2) / 2)})`;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Animated wave pattern
        const waveHeight = 3;
        const waveLength = this.tileSize / 4;
        
        for (let i = 0; i < 4; i++) {
            const waveY = y + (this.tileSize / 4) * i + waveHeight * Math.sin(time * 2 + x * 0.05 + i);
            
            ctx.fillStyle = `rgba(100, 150, 255, ${0.3 + 0.3 * Math.sin(time + i)})`;
            ctx.fillRect(x, waveY, this.tileSize, 4);
        }
        
        // Sparkle effects
        for (let i = 0; i < 3; i++) {
            if (Math.random() < 0.1) {
                ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                const sparkleX = x + Math.random() * this.tileSize;
                const sparkleY = y + Math.random() * this.tileSize;
                ctx.fillRect(sparkleX, sparkleY, 2, 2);
            }
        }
    }
    
    // ... (giữ nguyên các method còn lại) ...
}