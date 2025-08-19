// Cập nhật phần draw tank để match với pixel art style

    drawPlayerTank(ctx) {
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2;
        const pixelSize = this.size / 16; // 16x16 pixel grid
        
        // Player tank pixel pattern - blue and white
        const tankPattern = [
            '0000666666660000',
            '0006111111160000',
            '0061111111116000',
            '0611111111111600',
            '6111113331111160',
            '1111133333111111',
            '1111333333311111',
            '1111333333311111',
            '1111333333311111',
            '1111333333311111',
            '1111133333111111',
            '6111113331111160',
            '0611111111111600',
            '0061111111116000',
            '0006111111160000',
            '0000666666660000'
        ];
        
        this.drawPixelArt(ctx, this.x, this.y, pixelSize, tankPattern);
        
        // Draw cannon based on direction
        this.drawPixelCannon(ctx, pixelSize);
        
        // Health bar
        this.drawHealthBar(ctx);
    }
    
    drawEnemyTank(ctx) {
        const pixelSize = this.size / 16;
        
        // Enemy tank patterns
        let tankPattern;
        if (this.tankType === 'armored') {
            // Gray armored tank
            tankPattern = [
                '0000222222220000',
                '0002111111120000',
                '0021111111112000',
                '0211111111111200',
                '2111112221111120',
                '1111122222211111',
                '1111222222221111',
                '1111222222221111',
                '1111222222221111',
                '1111222222221111',
                '1111122222211111',
                '2111112221111120',
                '0211111111111200',
                '0021111111112000',
                '0002111111120000',
                '0000222222220000'
            ];
        } else {
            // Green basic tank
            tankPattern = [
                '0000444444440000',
                '0004111111140000',
                '0041111111114000',
                '0411111111111400',
                '4111114441111140',
                '1111144444411111',
                '1111444444441111',
                '1111444444441111',
                '1111444444441111',
                '1111444444441111',
                '1111144444411111',
                '4111114441111140',
                '0411111111111400',
                '0041111111114000',
                '0004111111140000',
                '0000444444440000'
            ];
        }
        
        this.drawPixelArt(ctx, this.x, this.y, pixelSize, tankPattern);
        this.drawPixelCannon(ctx, pixelSize);
        
        // Type indicator
        if (this.tankType === 'armored') {
            // Red star
            ctx.fillStyle = '#FF0000';
            ctx.font = 'bold 10px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('★', this.x + this.size/2, this.y + this.size/2 + 3);
            ctx.textAlign = 'left';
        }
    }
    
    drawPixelCannon(ctx, pixelSize) {
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2;
        const cannonLength = 12;
        const cannonWidth = 4;
        
        ctx.fillStyle = '#000000';
        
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
            '1': '#000000', // Black outline
            '2': '#808080', // Gray (armored)
            '3': '#4A90E2', // Blue (player)
            '4': '#68B030', // Green (basic enemy)
            '5': '#FFFFFF', // White details
            '6': '#2E5BBA'  // Dark blue
        };
        return colors[pixel] || '#000000';
    }
    
    // ... (giữ nguyên các method khác)