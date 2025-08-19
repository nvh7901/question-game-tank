class Tank {
    // ... (giữ nguyên constructor và các method khác) ...
    
    // MODERN 2025 PLAYER TANK DESIGN
    drawPlayerTank(ctx) {
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2;
        const time = Date.now() * 0.002;
        
        ctx.save();
        
        // Modern tank body with advanced gradient
        const bodyGradient = ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, this.size/2
        );
        bodyGradient.addColorStop(0, '#5DADE2');
        bodyGradient.addColorStop(0.3, '#3498DB');
        bodyGradient.addColorStop(0.7, '#2E86AB');
        bodyGradient.addColorStop(1, '#1B4F72');
        
        ctx.fillStyle = bodyGradient;
        ctx.fillRect(this.x + 2, this.y + 2, this.size - 4, this.size - 4);
        
        // Modern metallic highlights
        const highlightGradient = ctx.createLinearGradient(
            this.x, this.y, 
            this.x + this.size, this.y + this.size/3
        );
        highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
        highlightGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
        highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
        
        ctx.fillStyle = highlightGradient;
        ctx.fillRect(this.x + 2, this.y + 2, this.size - 4, this.size/3);
        
        // Modern white accents with glow
        ctx.save();
        ctx.shadowColor = '#FFFFFF';
        ctx.shadowBlur = 8;
        ctx.fillStyle = '#FFFFFF';
        
        // Corner lights
        const cornerSize = 6;
        const corners = [
            {x: this.x + 3, y: this.y + 3},
            {x: this.x + this.size - 9, y: this.y + 3},
            {x: this.x + 3, y: this.y + this.size - 9},
            {x: this.x + this.size - 9, y: this.y + this.size - 9}
        ];
        
        corners.forEach(corner => {
            ctx.beginPath();
            ctx.arc(corner.x + 3, corner.y + 3, 3, 0, Math.PI * 2);
            ctx.fill();
        });
        
        ctx.restore();
        
        // Center targeting system
        this.drawModernTargetingSystem(ctx, centerX, centerY, time);
        
        // Animated tracks
        this.drawModernTracks(ctx, '#E8F4FD');
        
        // Modern border with glow
        ctx.save();
        ctx.shadowColor = '#3498DB';
        ctx.shadowBlur = 12;
        ctx.strokeStyle = '#1B4F72';
        ctx.lineWidth = 3;
        ctx.strokeRect(this.x + 1, this.y + 1, this.size - 2, this.size - 2);
        
        // Inner glow border
        ctx.strokeStyle = '#85C1E9';
        ctx.lineWidth = 1;
        ctx.strokeRect(this.x + 2, this.y + 2, this.size - 4, this.size - 4);
        ctx.restore();
        
        // Modern cannon
        this.drawModernCannon(ctx, '#1B4F72', '#FFFFFF');
        
        // Power level display
        if (this.power > 1) {
            this.drawModernPowerIndicator(ctx, time);
        }
        
        ctx.restore();
    }
    
    // MODERN 2025 ENEMY TANK DESIGN
    drawEnemyTank(ctx) {
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2;
        const time = Date.now() * 0.002;
        
        ctx.save();
        
        let mainColor, accentColor, glowColor;
        
        if (this.tankType === 'armored') {
            // Modern armored tank - silver/chrome
            const armoredGradient = ctx.createRadialGradient(
                centerX, centerY, 0,
                centerX, centerY, this.size/2
            );
            armoredGradient.addColorStop(0, '#E5E7EB');
            armoredGradient.addColorStop(0.3, '#9CA3AF');
            armoredGradient.addColorStop(0.7, '#6B7280');
            armoredGradient.addColorStop(1, '#374151');
            
            ctx.fillStyle = armoredGradient;
            accentColor = '#DC2626';
            glowColor = '#EF4444';
        } else {
            // Modern basic tank - green/military
            const basicGradient = ctx.createRadialGradient(
                centerX, centerY, 0,
                centerX, centerY, this.size/2
            );
            basicGradient.addColorStop(0, '#86EFAC');
            basicGradient.addColorStop(0.3, '#4ADE80');
            basicGradient.addColorStop(0.7, '#22C55E');
            basicGradient.addColorStop(1, '#15803D');
            
            ctx.fillStyle = basicGradient;
            accentColor = '#FBBF24';
            glowColor = '#FCD34D';
        }
        
        ctx.fillRect(this.x + 2, this.y + 2, this.size - 4, this.size - 4);
        
        // Modern enemy details
        this.drawModernEnemyDetails(ctx, centerX, centerY, accentColor);
        
        // AI State indicator (subtle)
        this.drawAIStateIndicator(ctx, centerX, centerY, time);
        
        // Animated tracks
        this.drawModernTracks(ctx, accentColor);
        
        // Modern border
        ctx.save();
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 8;
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x + 1, this.y + 1, this.size - 2, this.size - 2);
        ctx.restore();
        
        // Modern cannon
        this.drawModernCannon(ctx, '#000000', accentColor);
        
        // Type indicator with modern style
        this.drawModernTypeIndicator(ctx, centerX, centerY, accentColor, time);
        
        ctx.restore();
    }
    
    drawModernTargetingSystem(ctx, centerX, centerY, time) {
        // Modern HUD-style targeting system
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 1;
        
        // Rotating targeting rings
        const rotation = time * 2;
        ctx.translate(centerX, centerY);
        ctx.rotate(rotation);
        
        // Outer ring
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI * 2);
        ctx.stroke();
        
        // Inner crosshairs
        ctx.beginPath();
        ctx.moveTo(-6, 0);
        ctx.lineTo(-3, 0);
        ctx.moveTo(3, 0);
        ctx.lineTo(6, 0);
        ctx.moveTo(0, -6);
        ctx.lineTo(0, -3);
        ctx.moveTo(0, 3);
        ctx.lineTo(0, 6);
        ctx.stroke();
        
        ctx.restore();
    }
    
    drawModernTracks(ctx, color) {
        // Advanced animated track system
        const time = Date.now() * 0.005;
        const trackWidth = 4;
        const segmentLength = 6;
        
        ctx.save();
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.shadowBlur = 4;
        
        // Left track with animation
        for (let i = 0; i < this.size; i += segmentLength) {
            const offset = (i + time * 20) % (segmentLength * 2);
            if (offset < segmentLength) {
                const segmentHeight = Math.min(segmentLength - 1, this.size - i);
                
                // Track segment with rounded edges
                ctx.beginPath();
                ctx.roundRect(this.x, this.y + i, trackWidth, segmentHeight, 1);
                ctx.fill();
            }
        }
        
        // Right track
        for (let i = 0; i < this.size; i += segmentLength) {
            const offset = (i + time * 20) % (segmentLength * 2);
            if (offset < segmentLength) {
                const segmentHeight = Math.min(segmentLength - 1, this.size - i);
                
                ctx.beginPath();
                ctx.roundRect(this.x + this.size - trackWidth, this.y + i, trackWidth, segmentHeight, 1);
                ctx.fill();
            }
        }
        
        ctx.restore();
    }
    
    drawModernCannon(ctx, mainColor, accentColor) {
        const centerX = this.x + this.size/2;
        const centerY = this.y + this.size/2;
        const cannonLength = 20;
        const cannonWidth = 6;
        
        ctx.save();
        
        // Cannon with gradient
        const cannonGradient = ctx.createLinearGradient(0, 0, cannonWidth, 0);
        cannonGradient.addColorStop(0, mainColor);
        cannonGradient.addColorStop(0.5, accentColor);
        cannonGradient.addColorStop(1, mainColor);
        
        ctx.fillStyle = cannonGradient;
        ctx.shadowColor = mainColor;
        ctx.shadowBlur = 6;
        
        switch(this.direction) {
            case 'up':
                ctx.fillRect(centerX - cannonWidth/2, this.y - cannonLength/2, cannonWidth, cannonLength);
                // Cannon tip
                ctx.fillStyle = accentColor;
                ctx.beginPath();
                ctx.arc(centerX, this.y - cannonLength/2, 3, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 'down':
                ctx.fillRect(centerX - cannonWidth/2, this.y + this.size - cannonLength/2, cannonWidth, cannonLength);
                ctx.fillStyle = accentColor;
                ctx.beginPath();
                ctx.arc(centerX, this.y + this.size + cannonLength/2, 3, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 'left':
                ctx.fillRect(this.x - cannonLength/2, centerY - cannonWidth/2, cannonLength, cannonWidth);
                ctx.fillStyle = accentColor;
                ctx.beginPath();
                ctx.arc(this.x - cannonLength/2, centerY, 3, 0, Math.PI * 2);
                ctx.fill();
                break;
            case 'right':
                ctx.fillRect(this.x + this.size - cannonLength/2, centerY - cannonWidth/2, cannonLength, cannonWidth);
                ctx.fillStyle = accentColor;
                ctx.beginPath();
                ctx.arc(this.x + this.size + cannonLength/2, centerY, 3, 0, Math.PI * 2);
                ctx.fill();
                break;
        }
        
        ctx.restore();
    }
    
    drawModernEnemyDetails(ctx, centerX, centerY, accentColor) {
        // Modern enemy tank details
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        
        // Ventilation grilles
        for (let i = 0; i < 3; i++) {
            const grillY = centerY - 6 + i * 4;
            ctx.fillRect(centerX - 8, grillY, 16, 1);
        }
        
        // Side armor plates
        ctx.fillStyle = accentColor;
        ctx.globalAlpha = 0.6;
        ctx.fillRect(this.x + 4, centerY - 3, 4, 6);
        ctx.fillRect(this.x + this.size - 8, centerY - 3, 4, 6);
        ctx.globalAlpha = 1;
    }
    
    drawAIStateIndicator(ctx, centerX, centerY, time) {
        // Subtle AI state indicator
        if (!this.isPlayer && this.aiState) {
            const colors = {
                'attacking': '#FF4444',
                'hunting': '#FFA500', 
                'wandering': '#4ADE80',
                'avoiding': '#FBBF24'
            };
            
            const color = colors[this.aiState] || '#FFFFFF';
            const pulse = 0.3 + 0.2 * Math.sin(time * 4);
            
            ctx.save();
            ctx.fillStyle = color;
            ctx.globalAlpha = pulse;
            ctx.beginPath();
            ctx.arc(centerX + 8, centerY - 8, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
    
    drawModernTypeIndicator(ctx, centerX, centerY, accentColor, time) {
        if (this.tankType === 'armored') {
            // Modern star with animation
            const starSize = 8;
            const rotation = time;
            
            ctx.save();
            ctx.translate(centerX, centerY);
            ctx.rotate(rotation);
            ctx.fillStyle = accentColor;
            ctx.shadowColor = accentColor;
            ctx.shadowBlur = 8;
            
            // 5-point star
            ctx.beginPath();
            for (let i = 0; i < 5; i++) {
                const angle = (i / 5) * Math.PI * 2 - Math.PI / 2;
                const x = Math.cos(angle) * starSize;
                const y = Math.sin(angle) * starSize;
                
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
                
                // Inner point
                const innerAngle = ((i + 0.5) / 5) * Math.PI * 2 - Math.PI / 2;
                const innerX = Math.cos(innerAngle) * starSize * 0.4;
                const innerY = Math.sin(innerAngle) * starSize * 0.4;
                ctx.lineTo(innerX, innerY);
            }
            ctx.closePath();
            ctx.fill();
            
            ctx.restore();
        } else {
            // Modern dot indicator
            ctx.save();
            ctx.fillStyle = accentColor;
            ctx.shadowColor = accentColor;
            ctx.shadowBlur = 6;
            
            const pulseSize = 3 + Math.sin(time * 3) * 1;
            ctx.beginPath();
            ctx.arc(centerX, centerY, pulseSize, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }
    }
    
    drawModernPowerIndicator(ctx, time) {
        // Modern power level indicator
        ctx.save();
        
        const indicatorX = this.x + this.size - 12;
        const indicatorY = this.y + 4;
        
        // Background
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(indicatorX, indicatorY, 10, 8);
        
        // Power bars
        const barWidth = 2;
        const barSpacing = 1;
        
        for (let i = 0; i < this.power; i++) {
            const barX = indicatorX + 1 + i * (barWidth + barSpacing);
            const barHeight = 2 + i * 2;
            const barY = indicatorY + 6 - barHeight;
            
            // Animated glow
            const glowIntensity = 0.7 + 0.3 * Math.sin(time * 4 + i);
            ctx.fillStyle = `rgba(255, 215, 0, ${glowIntensity})`;
            ctx.shadowColor = '#FFD700';
            ctx.shadowBlur = 4;
            
            ctx.fillRect(barX, barY, barWidth, barHeight);
        }
        
        ctx.restore();
    }
    
    // Enhanced health bar
    drawHealthBar(ctx) {
        const barWidth = this.size + 4;
        const barHeight = 8;
        const barY = this.y - 15;
        const barX = this.x - 2;
        
        ctx.save();
        
        // Modern background with gradient
        const bgGradient = ctx.createLinearGradient(barX, barY, barX, barY + barHeight);
        bgGradient.addColorStop(0, '#2D3748');
        bgGradient.addColorStop(1, '#1A202C');
        
        ctx.fillStyle = bgGradient;
        ctx.fillRect(barX, barY, barWidth, barHeight);
        
        // Modern border
        ctx.strokeStyle = '#4A5568';
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
        
        // Health segments with modern gradients
        const segmentWidth = barWidth / this.maxArmor;
        for (let i = 0; i < this.maxArmor; i++) {
            const segmentX = barX + i * segmentWidth;
            
            if (i < this.armor) {
                let healthGradient = ctx.createLinearGradient(segmentX, barY, segmentX, barY + barHeight);
                
                if (this.armor === this.maxArmor) {
                    healthGradient.addColorStop(0, '#68D391');
                    healthGradient.addColorStop(1, '#38A169');
                } else if (this.armor === 2) {
                    healthGradient.addColorStop(0, '#F6E05E');
                    healthGradient.addColorStop(1, '#D69E2E');
                } else {
                    healthGradient.addColorStop(0, '#FC8181');
                    healthGradient.addColorStop(1, '#E53E3E');
                }
                
                ctx.fillStyle = healthGradient;
                ctx.fillRect(segmentX + 1, barY + 1, segmentWidth - 2, barHeight - 2);
                
                // Glow effect
                ctx.save();
                ctx.shadowColor = this.armor === this.maxArmor ? '#68D391' : 
                                  this.armor === 2 ? '#F6E05E' : '#FC8181';
                ctx.shadowBlur = 4;
                ctx.fillRect(segmentX + 1, barY + 1, segmentWidth - 2, barHeight - 2);
                ctx.restore();
            }
            
            // Segment separators
            if (i < this.maxArmor - 1) {
                ctx.strokeStyle = '#2D3748';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(segmentX + segmentWidth, barY);
                ctx.lineTo(segmentX + segmentWidth, barY + barHeight);
                ctx.stroke();
            }
        }
        
        // Damage pulse effect
        if (this.invulnerable && this.invulnerabilityTime > 1500) {
            const time = Date.now() * 0.01;
            const pulseIntensity = 0.5 + 0.5 * Math.sin(time);
            
            ctx.shadowColor = '#E53E3E';
            ctx.shadowBlur = 10 * pulseIntensity;
            ctx.strokeStyle = `rgba(229, 62, 62, ${pulseIntensity})`;
            ctx.lineWidth = 2;
            ctx.strokeRect(barX - 1, barY - 1, barWidth + 2, barHeight + 2);
        }
        
        ctx.restore();
    }
    
    // ... (giữ nguyên các method khác)
}

// Polyfill for roundRect if not available
if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function(x, y, width, height, radius) {
        this.beginPath();
        this.moveTo(x + radius, y);
        this.lineTo(x + width - radius, y);
        this.quadraticCurveTo(x + width, y, x + width, y + radius);
        this.lineTo(x + width, y + height - radius);
        this.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        this.lineTo(x + radius, y + height);
        this.quadraticCurveTo(x, y + height, x, y + height - radius);
        this.lineTo(x, y + radius);
        this.quadraticCurveTo(x, y, x + radius, y);
        this.closePath();
    };
}