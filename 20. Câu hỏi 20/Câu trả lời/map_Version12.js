class GameMap {
    // ... (giữ nguyên các method khác) ...
    
    // MODERN 2025 BUSH DESIGN - Beautiful & Stylized
    drawBush(ctx, x, y) {
        ctx.save();
        
        // Modern gradient background
        const bgGradient = ctx.createRadialGradient(
            x + this.tileSize/2, y + this.tileSize/2, 0,
            x + this.tileSize/2, y + this.tileSize/2, this.tileSize/2
        );
        bgGradient.addColorStop(0, '#4A7C59');
        bgGradient.addColorStop(0.7, '#2F5D32');
        bgGradient.addColorStop(1, '#1E3D20');
        
        ctx.fillStyle = bgGradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Modern bush clusters with glow
        this.drawModernBushClusters(ctx, x, y);
        
        // Animated sparkle effects
        this.drawBushSparkles(ctx, x, y);
        
        // Modern edge effects
        this.drawBushGlowEdges(ctx, x, y);
        
        // Final coverage layer
        this.drawModernBushCover(ctx, x, y);
        
        ctx.restore();
    }
    
    drawModernBushClusters(ctx, x, y) {
        const time = Date.now() * 0.002;
        const centerX = x + this.tileSize/2;
        const centerY = y + this.tileSize/2;
        
        // Main bush clusters with modern gradients
        const clusters = [
            {x: 0.2, y: 0.3, size: 0.4, color: '#5FB85F'},
            {x: 0.7, y: 0.2, size: 0.35, color: '#7CCD7C'},
            {x: 0.1, y: 0.8, size: 0.3, color: '#4A9A4A'},
            {x: 0.8, y: 0.7, size: 0.38, color: '#6BC16B'},
            {x: 0.5, y: 0.5, size: 0.45, color: '#8FBC8F'},
        ];
        
        clusters.forEach((cluster, index) => {
            const clusterX = x + cluster.x * this.tileSize;
            const clusterY = y + cluster.y * this.tileSize;
            const size = cluster.size * this.tileSize;
            const animOffset = Math.sin(time + index) * 2;
            
            // Glow effect
            ctx.save();
            ctx.shadowColor = cluster.color;
            ctx.shadowBlur = 15;
            ctx.globalAlpha = 0.8;
            
            // Modern gradient for each cluster
            const clusterGradient = ctx.createRadialGradient(
                clusterX, clusterY, 0,
                clusterX, clusterY, size
            );
            clusterGradient.addColorStop(0, cluster.color);
            clusterGradient.addColorStop(0.6, this.darkenColor(cluster.color, 0.7));
            clusterGradient.addColorStop(1, this.darkenColor(cluster.color, 0.4));
            
            ctx.fillStyle = clusterGradient;
            
            // Organic shapes with animation
            ctx.beginPath();
            const segments = 8;
            for (let i = 0; i <= segments; i++) {
                const angle = (i / segments) * Math.PI * 2;
                const radiusVar = 0.8 + 0.4 * Math.sin(angle * 3 + time + index);
                const radius = (size/2) * radiusVar + animOffset;
                const px = clusterX + Math.cos(angle) * radius;
                const py = clusterY + Math.sin(angle) * radius;
                
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        });
    }
    
    drawBushSparkles(ctx, x, y) {
        const time = Date.now() * 0.003;
        
        // Animated sparkles for modern look
        for (let i = 0; i < 12; i++) {
            const sparkleX = x + (Math.sin(time * 0.5 + i) * 0.3 + 0.5) * this.tileSize;
            const sparkleY = y + (Math.cos(time * 0.7 + i) * 0.3 + 0.5) * this.tileSize;
            const opacity = 0.3 + 0.4 * Math.sin(time * 2 + i);
            const size = 1 + Math.sin(time * 3 + i) * 1;
            
            ctx.save();
            ctx.globalAlpha = opacity;
            ctx.fillStyle = '#B8FFB8';
            ctx.shadowColor = '#7CCD7C';
            ctx.shadowBlur = 8;
            
            // Star sparkle
            ctx.beginPath();
            for (let j = 0; j < 4; j++) {
                const angle = (j / 4) * Math.PI * 2;
                const radius = j % 2 === 0 ? size * 2 : size;
                const px = sparkleX + Math.cos(angle) * radius;
                const py = sparkleY + Math.sin(angle) * radius;
                
                if (j === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.fill();
            ctx.restore();
        }
    }
    
    drawBushGlowEdges(ctx, x, y) {
        // Modern glow effect around edges
        ctx.save();
        ctx.strokeStyle = '#7CCD7C';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#4A7C59';
        ctx.shadowBlur = 10;
        ctx.globalAlpha = 0.6;
        ctx.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
        ctx.restore();
    }
    
    drawModernBushCover(ctx, x, y) {
        // Final coverage with modern alpha blending
        const coverGradient = ctx.createRadialGradient(
            x + this.tileSize/2, y + this.tileSize/2, 0,
            x + this.tileSize/2, y + this.tileSize/2, this.tileSize/2
        );
        coverGradient.addColorStop(0, 'rgba(95, 184, 95, 0.9)');
        coverGradient.addColorStop(0.7, 'rgba(74, 156, 74, 0.8)');
        coverGradient.addColorStop(1, 'rgba(47, 93, 50, 0.9)');
        
        ctx.fillStyle = coverGradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
    }
    
    // MODERN 2025 WATER DESIGN - Dynamic & Beautiful
    drawWater(ctx, x, y) {
        const time = Date.now() * 0.001;
        
        // Dynamic water gradient
        const waterGradient = ctx.createLinearGradient(x, y, x + this.tileSize, y + this.tileSize);
        const blue1 = Math.floor(100 + 50 * Math.sin(time + x * 0.01));
        const blue2 = Math.floor(150 + 80 * Math.sin(time * 1.2 + y * 0.01));
        
        waterGradient.addColorStop(0, `rgb(20, ${blue1}, ${blue2})`);
        waterGradient.addColorStop(0.5, `rgb(30, ${blue1 + 20}, ${blue2 + 30})`);
        waterGradient.addColorStop(1, `rgb(15, ${blue1 - 10}, ${blue2 + 20})`);
        
        ctx.fillStyle = waterGradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Modern wave effects
        this.drawModernWaves(ctx, x, y, time);
        
        // Water reflections
        this.drawWaterReflections(ctx, x, y, time);
        
        // Dynamic ripples
        this.drawWaterRipples(ctx, x, y, time);
        
        // Surface sparkles
        this.drawWaterSparkles(ctx, x, y, time);
    }
    
    drawModernWaves(ctx, x, y, time) {
        ctx.save();
        
        // Multiple wave layers
        const waves = [
            {amplitude: 6, frequency: 0.05, speed: 1.5, color: 'rgba(100, 180, 255, 0.4)'},
            {amplitude: 4, frequency: 0.08, speed: -1.2, color: 'rgba(120, 200, 255, 0.3)'},
            {amplitude: 3, frequency: 0.12, speed: 2.0, color: 'rgba(140, 220, 255, 0.2)'}
        ];
        
        waves.forEach((wave, index) => {
            ctx.fillStyle = wave.color;
            
            for (let i = 0; i < 8; i++) {
                const waveY = y + (this.tileSize / 8) * i;
                const waveOffset = wave.amplitude * Math.sin(
                    time * wave.speed + 
                    (x + y) * wave.frequency + 
                    i * 0.5
                );
                
                ctx.fillRect(
                    x, 
                    waveY + waveOffset, 
                    this.tileSize, 
                    3
                );
            }
        });
        
        ctx.restore();
    }
    
    drawWaterReflections(ctx, x, y, time) {
        // Subtle reflection effect
        const reflectionGradient = ctx.createLinearGradient(
            x, y, x + this.tileSize, y + this.tileSize
        );
        reflectionGradient.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
        reflectionGradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.05)');
        reflectionGradient.addColorStop(0.7, 'rgba(255, 255, 255, 0.0)');
        reflectionGradient.addColorStop(1, 'rgba(255, 255, 255, 0.08)');
        
        ctx.fillStyle = reflectionGradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
    }
    
    drawWaterRipples(ctx, x, y, time) {
        ctx.save();
        ctx.strokeStyle = 'rgba(180, 220, 255, 0.3)';
        ctx.lineWidth = 1;
        
        // Dynamic ripple circles
        for (let i = 0; i < 3; i++) {
            const ripplePhase = time * 2 + i * 2;
            const radius = (Math.sin(ripplePhase) * 0.5 + 0.5) * this.tileSize * 0.4;
            const alpha = 0.3 * (1 - (radius / (this.tileSize * 0.4)));
            
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(
                x + this.tileSize/2, 
                y + this.tileSize/2, 
                radius, 
                0, 
                Math.PI * 2
            );
            ctx.stroke();
        }
        
        ctx.restore();
    }
    
    drawWaterSparkles(ctx, x, y, time) {
        // Animated surface sparkles
        for (let i = 0; i < 8; i++) {
            const sparkleTime = time * 3 + i;
            const sparkleX = x + (Math.sin(sparkleTime) * 0.3 + 0.5) * this.tileSize;
            const sparkleY = y + (Math.cos(sparkleTime * 1.3) * 0.3 + 0.5) * this.tileSize;
            const opacity = 0.4 + 0.6 * Math.sin(sparkleTime * 2);
            
            if (opacity > 0.6) {
                ctx.save();
                ctx.globalAlpha = opacity;
                ctx.fillStyle = '#E0F6FF';
                ctx.shadowColor = '#87CEEB';
                ctx.shadowBlur = 4;
                
                // Diamond sparkle
                ctx.beginPath();
                ctx.moveTo(sparkleX, sparkleY - 2);
                ctx.lineTo(sparkleX + 2, sparkleY);
                ctx.lineTo(sparkleX, sparkleY + 2);
                ctx.lineTo(sparkleX - 2, sparkleY);
                ctx.closePath();
                ctx.fill();
                
                ctx.restore();
            }
        }
    }
    
    // MODERN EAGLE - Enhanced 2025 Style
    drawEagle(ctx, x, y) {
        ctx.save();
        
        // Modern golden gradient background
        const bgGradient = ctx.createRadialGradient(
            x + this.tileSize/2, y + this.tileSize/2, 0,
            x + this.tileSize/2, y + this.tileSize/2, this.tileSize/2
        );
        bgGradient.addColorStop(0, '#FFD700');
        bgGradient.addColorStop(0.7, '#FFA500');
        bgGradient.addColorStop(1, '#FF8C00');
        
        ctx.fillStyle = bgGradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Animated background glow
        const time = Date.now() * 0.003;
        const glowIntensity = 0.3 + 0.2 * Math.sin(time);
        
        ctx.save();
        ctx.shadowColor = '#FFD700';
        ctx.shadowBlur = 20 * glowIntensity;
        ctx.strokeStyle = '#FFA500';
        ctx.lineWidth = 4;
        ctx.strokeRect(x + 4, y + 4, this.tileSize - 8, this.tileSize - 8);
        ctx.restore();
        
        // Draw modern eagle
        this.drawModernEagle(ctx, x, y);
        
        // Protection effect
        if (this.baseProtected) {
            this.drawEagleProtection(ctx, x, y, time);
        }
        
        ctx.restore();
    }
    
    drawModernEagle(ctx, x, y) {
        const centerX = x + this.tileSize/2;
        const centerY = y + this.tileSize/2;
        
        // Modern eagle with gradients
        
        // Body with gradient
        const bodyGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 15);
        bodyGradient.addColorStop(0, '#A0522D');
        bodyGradient.addColorStop(0.7, '#8B4513');
        bodyGradient.addColorStop(1, '#654321');
        
        ctx.fillStyle = bodyGradient;
        ctx.beginPath();
        ctx.ellipse(centerX, centerY + 3, 16, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        
        // Wings with modern style
        const wingGradient = ctx.createLinearGradient(centerX - 20, centerY, centerX + 20, centerY);
        wingGradient.addColorStop(0, '#CD853F');
        wingGradient.addColorStop(0.5, '#A0522D');
        wingGradient.addColorStop(1, '#CD853F');
        
        ctx.fillStyle = wingGradient;
        
        // Left wing
        ctx.beginPath();
        ctx.ellipse(centerX - 12, centerY - 2, 10, 16, -0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // Right wing  
        ctx.beginPath();
        ctx.ellipse(centerX + 12, centerY - 2, 10, 16, 0.3, 0, Math.PI * 2);
        ctx.fill();
        
        // Head with white gradient
        const headGradient = ctx.createRadialGradient(centerX, centerY - 8, 0, centerX, centerY - 8, 12);
        headGradient.addColorStop(0, '#FFFFFF');
        headGradient.addColorStop(0.8, '#F5F5F5');
        headGradient.addColorStop(1, '#E0E0E0');
        
        ctx.fillStyle = headGradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY - 8, 9, 0, Math.PI * 2);
        ctx.fill();
        
        // Modern beak with gradient
        const beakGradient = ctx.createLinearGradient(centerX - 8, centerY - 5, centerX - 3, centerY - 3);
        beakGradient.addColorStop(0, '#FFA500');
        beakGradient.addColorStop(1, '#FF8C00');
        
        ctx.fillStyle = beakGradient;
        ctx.beginPath();
        ctx.moveTo(centerX - 3, centerY - 6);
        ctx.lineTo(centerX - 9, centerY - 4);
        ctx.lineTo(centerX - 3, centerY - 2);
        ctx.closePath();
        ctx.fill();
        
        // Eye with modern detail
        ctx.fillStyle = '#000000';
        ctx.beginPath();
        ctx.arc(centerX + 2, centerY - 10, 2.5, 0, Math.PI * 2);
        ctx.fill();
        
        // Eye shine
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(centerX + 3, centerY - 11, 1.2, 0, Math.PI * 2);
        ctx.fill();
        
        // Wing details with modern lines
        ctx.strokeStyle = '#654321';
        ctx.lineWidth = 2;
        
        // Left wing feather lines
        for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(centerX - 18, centerY - 8 + i * 4);
            ctx.lineTo(centerX - 8, centerY - 6 + i * 4);
            ctx.stroke();
        }
        
        // Right wing feather lines
        for (let i = 0; i < 4; i++) {
            ctx.beginPath();
            ctx.moveTo(centerX + 18, centerY - 8 + i * 4);
            ctx.lineTo(centerX + 8, centerY - 6 + i * 4);
            ctx.stroke();
        }
    }
    
    drawEagleProtection(ctx, x, y, time) {
        // Modern protection effect
        ctx.save();
        
        const protectionGradient = ctx.createRadialGradient(
            x + this.tileSize/2, y + this.tileSize/2, 0,
            x + this.tileSize/2, y + this.tileSize/2, this.tileSize/2
        );
        protectionGradient.addColorStop(0, 'rgba(0, 255, 255, 0.1)');
        protectionGradient.addColorStop(0.8, 'rgba(0, 255, 255, 0.3)');
        protectionGradient.addColorStop(1, 'rgba(0, 255, 255, 0.0)');
        
        ctx.fillStyle = protectionGradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);
        
        // Pulsing border
        const pulseIntensity = 0.5 + 0.5 * Math.sin(time * 4);
        ctx.shadowColor = '#00FFFF';
        ctx.shadowBlur = 20 * pulseIntensity;
        ctx.strokeStyle = `rgba(0, 255, 255, ${pulseIntensity})`;
        ctx.lineWidth = 4;
        ctx.strokeRect(x + 3, y + 3, this.tileSize - 6, this.tileSize - 6);
        
        ctx.restore();
    }
    
    // Utility function
    darkenColor(color, factor) {
        // Convert hex/rgb to darker version
        const hex = color.replace('#', '');
        const r = Math.floor(parseInt(hex.substr(0, 2), 16) * factor);
        const g = Math.floor(parseInt(hex.substr(2, 2), 16) * factor);
        const b = Math.floor(parseInt(hex.substr(4, 2), 16) * factor);
        return `rgb(${r}, ${g}, ${b})`;
    }
    
    // ... (giữ nguyên các method khác)
}