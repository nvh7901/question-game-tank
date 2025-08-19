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

    // ... (giữ nguyên initialization methods) ...

    initializeMap() {
        for (let y = 0; y < this.mapSize; y++) {
            this.tiles[y] = [];
            for (let x = 0; x < this.mapSize; x++) {
                this.tiles[y][x] = 0;
            }
        }

        this.reserveSpawnAreas();
        this.generateRandomMap();
        this.createBase();
    }

    // ... (giữ nguyên map generation methods) ...

    // 🧱 MODERN 2025 BRICK WALL DESIGN
    drawBrick(ctx, x, y) {
        const brickImg = this.assetManager.getImage('brick');
        if (brickImg) {
            ctx.drawImage(brickImg, x, y, this.tileSize, this.tileSize);
        } else {
            this.drawModernBrick2025(ctx, x, y);
        }
    }

    drawModernBrick2025(ctx, x, y) {
        ctx.save();

        // Modern brick base with sleek gradient
        const baseGradient = ctx.createLinearGradient(x, y, x, y + this.tileSize);
        baseGradient.addColorStop(0, '#FF6B35');    // Vibrant orange
        baseGradient.addColorStop(0.3, '#F7931E');  // Bright orange
        baseGradient.addColorStop(0.7, '#FF8C00');  // Dark orange
        baseGradient.addColorStop(1, '#E85D04');    // Deep orange

        ctx.fillStyle = baseGradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);

        // Modern brick pattern - sleek and minimal
        const brickRows = 4;
        const brickHeight = this.tileSize / brickRows;
        
        for (let row = 0; row < brickRows; row++) {
            const brickY = y + row * brickHeight;
            const offset = (row % 2) * (this.tileSize / 4); // Staggered pattern
            
            // Individual brick highlights
            const bricksPerRow = row % 2 === 0 ? 2 : 3;
            const brickWidth = this.tileSize / bricksPerRow;
            
            for (let i = 0; i < bricksPerRow; i++) {
                const brickX = x + i * brickWidth + (row % 2 === 0 ? 0 : -brickWidth/2);
                
                // Skip if brick goes outside bounds
                if (brickX < x || brickX + brickWidth > x + this.tileSize) continue;

                // Modern brick highlight
                const highlightGradient = ctx.createLinearGradient(
                    brickX, brickY, 
                    brickX + brickWidth, brickY + brickHeight
                );
                highlightGradient.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
                highlightGradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.2)');
                highlightGradient.addColorStop(1, 'rgba(255, 255, 255, 0.0)');

                ctx.fillStyle = highlightGradient;
                ctx.fillRect(brickX, brickY, brickWidth, brickHeight * 0.4);

                // Modern shadow
                ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
                ctx.fillRect(brickX, brickY + brickHeight * 0.7, brickWidth, brickHeight * 0.3);

                // Sleek border
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
                ctx.lineWidth = 0.5;
                ctx.strokeRect(brickX, brickY, brickWidth, brickHeight);
            }
        }

        // Modern outer glow
        ctx.save();
        ctx.shadowColor = '#FF6B35';
        ctx.shadowBlur = 8;
        ctx.strokeStyle = 'rgba(255, 107, 53, 0.6)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, this.tileSize - 2, this.tileSize - 2);
        ctx.restore();

        ctx.restore();
    }

    // 🔩 ULTRA MODERN 2025 STEEL DESIGN  
    drawSteel(ctx, x, y) {
        const steelImg = this.assetManager.getImage('steel');
        if (steelImg) {
            ctx.drawImage(steelImg, x, y, this.tileSize, this.tileSize);
        } else {
            this.drawModernSteel2025(ctx, x, y);
        }
    }

    drawModernSteel2025(ctx, x, y) {
        ctx.save();

        // Ultra-modern metallic gradient
        const metalGradient = ctx.createRadialGradient(
            x + this.tileSize * 0.3, y + this.tileSize * 0.3, 0,
            x + this.tileSize/2, y + this.tileSize/2, this.tileSize/2
        );
        metalGradient.addColorStop(0, '#F8FAFC');    // Pure white center
        metalGradient.addColorStop(0.2, '#E2E8F0');  // Light gray
        metalGradient.addColorStop(0.5, '#94A3B8');  // Medium gray  
        metalGradient.addColorStop(0.8, '#64748B');  // Dark gray
        metalGradient.addColorStop(1, '#334155');    // Very dark edge

        ctx.fillStyle = metalGradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);

        // Modern panel design
        const panelSize = this.tileSize / 3;
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 3; col++) {
                const panelX = x + col * panelSize;
                const panelY = y + row * panelSize;

                // Panel highlight
                const panelGradient = ctx.createLinearGradient(
                    panelX, panelY,
                    panelX + panelSize, panelY + panelSize
                );
                panelGradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
                panelGradient.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
                panelGradient.addColorStop(1, 'rgba(0, 0, 0, 0.1)');

                ctx.fillStyle = panelGradient;
                ctx.fillRect(panelX + 1, panelY + 1, panelSize - 2, panelSize - 2);

                // Modern rivet/bolt
                if ((row + col) % 2 === 0) {
                    const rivetX = panelX + panelSize/2;
                    const rivetY = panelY + panelSize/2;
                    const rivetSize = 3;

                    // Rivet gradient
                    const rivetGradient = ctx.createRadialGradient(
                        rivetX - 1, rivetY - 1, 0,
                        rivetX, rivetY, rivetSize
                    );
                    rivetGradient.addColorStop(0, '#CBD5E1');
                    rivetGradient.addColorStop(0.7, '#64748B');
                    rivetGradient.addColorStop(1, '#1E293B');

                    ctx.fillStyle = rivetGradient;
                    ctx.beginPath();
                    ctx.arc(rivetX, rivetY, rivetSize, 0, Math.PI * 2);
                    ctx.fill();

                    // Rivet highlight
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
                    ctx.beginPath();
                    ctx.arc(rivetX - 1, rivetY - 1, 1, 0, Math.PI * 2);
                    ctx.fill();
                }

                // Panel border
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.2)';
                ctx.lineWidth = 0.5;
                ctx.strokeRect(panelX, panelY, panelSize, panelSize);
            }
        }

        // Ultra-modern outer glow  
        ctx.save();
        ctx.shadowColor = '#64748B';
        ctx.shadowBlur = 12;
        ctx.strokeStyle = 'rgba(100, 116, 139, 0.8)';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 2, y + 2, this.tileSize - 4, this.tileSize - 4);
        ctx.restore();

        ctx.restore();
    }

    // 🌿 SLEEK MODERN 2025 GRASS DESIGN
    drawBush(ctx, x, y) {
        ctx.save();
        this.drawModernGrass2025(ctx, x, y);
        ctx.restore();
    }

    drawModernGrass2025(ctx, x, y) {
        const time = Date.now() * 0.002;

        // Modern grass base - vibrant gradient
        const grassGradient = ctx.createRadialGradient(
            x + this.tileSize/2, y + this.tileSize/2, 0,
            x + this.tileSize/2, y + this.tileSize/2, this.tileSize/2
        );
        grassGradient.addColorStop(0, '#84CC16');    // Bright lime
        grassGradient.addColorStop(0.4, '#65A30D');  // Medium lime
        grassGradient.addColorStop(0.7, '#4D7C0F');  // Dark lime
        grassGradient.addColorStop(1, '#365314');    // Very dark lime

        ctx.fillStyle = grassGradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);

        // Modern grass blade clusters - geometric and clean
        this.drawModernGrassBlades(ctx, x, y, time);

        // Animated wind effect
        this.drawWindEffect(ctx, x, y, time);

        // Modern sparkle highlights
        this.drawGrassSparkles(ctx, x, y, time);

        // Clean geometric pattern overlay
        this.drawGeometricGrassPattern(ctx, x, y);

        // Modern edge glow
        ctx.save();
        ctx.shadowColor = '#84CC16';
        ctx.shadowBlur = 6;
        ctx.strokeStyle = 'rgba(132, 204, 22, 0.4)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, this.tileSize - 2, this.tileSize - 2);
        ctx.restore();
    }

    drawModernGrassBlades(ctx, x, y, time) {
        ctx.save();

        // Modern grass blade positions - geometric arrangement
        const bladePositions = [
            // Center cluster
            {x: 0.5, y: 0.5, height: 12, width: 3, color: '#A3E635'},
            {x: 0.4, y: 0.6, height: 10, width: 2, color: '#84CC16'},
            {x: 0.6, y: 0.4, height: 11, width: 2.5, color: '#65A30D'},
            
            // Corner clusters
            {x: 0.2, y: 0.3, height: 8, width: 2, color: '#A3E635'},
            {x: 0.8, y: 0.2, height: 9, width: 2, color: '#84CC16'},
            {x: 0.15, y: 0.8, height: 7, width: 1.5, color: '#65A30D'},
            {x: 0.85, y: 0.75, height: 8, width: 2, color: '#A3E635'},
            
            // Scattered blades
            {x: 0.3, y: 0.7, height: 6, width: 1.5, color: '#84CC16'},
            {x: 0.7, y: 0.6, height: 7, width: 2, color: '#A3E635'},
            {x: 0.25, y: 0.45, height: 5, width: 1, color: '#65A30D'},
            {x: 0.75, y: 0.35, height: 6, width: 1.5, color: '#84CC16'}
        ];

        bladePositions.forEach((blade, index) => {
            const bladeX = x + blade.x * this.tileSize;
            const bladeY = y + blade.y * this.tileSize;
            
            // Wind animation
            const windOffset = Math.sin(time * 2 + index * 0.5) * 2;
            
            ctx.save();
            ctx.translate(bladeX, bladeY);
            ctx.rotate(windOffset * 0.1);
            
            // Modern blade gradient
            const bladeGradient = ctx.createLinearGradient(0, -blade.height, 0, 0);
            bladeGradient.addColorStop(0, blade.color);
            bladeGradient.addColorStop(0.5, this.darkenColor(blade.color, 0.8));
            bladeGradient.addColorStop(1, this.darkenColor(blade.color, 0.6));

            ctx.fillStyle = bladeGradient;
            
            // Modern blade shape - sleek and tapered
            ctx.beginPath();
            ctx.moveTo(-blade.width/2, 0);
            ctx.quadraticCurveTo(-blade.width/4, -blade.height/2, 0, -blade.height);
            ctx.quadraticCurveTo(blade.width/4, -blade.height/2, blade.width/2, 0);
            ctx.closePath();
            ctx.fill();

            // Blade highlight
            ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
            ctx.beginPath();
            ctx.moveTo(-blade.width/4, -blade.height * 0.8);
            ctx.quadraticCurveTo(0, -blade.height, blade.width/4, -blade.height * 0.8);
            ctx.quadraticCurveTo(0, -blade.height * 0.9, -blade.width/4, -blade.height * 0.8);
            ctx.fill();

            ctx.restore();
        });

        ctx.restore();
    }

    drawWindEffect(ctx, x, y, time) {
        // Modern wind lines - subtle and sleek
        ctx.save();
        ctx.strokeStyle = 'rgba(163, 230, 53, 0.3)';
        ctx.lineWidth = 1;

        for (let i = 0; i < 3; i++) {
            const windY = y + (i + 1) * this.tileSize/4;
            const windOffset = Math.sin(time * 3 + i * 2) * 8;
            
            ctx.globalAlpha = 0.2 + 0.3 * Math.sin(time + i);
            ctx.beginPath();
            ctx.moveTo(x + 5, windY);
            ctx.quadraticCurveTo(
                x + this.tileSize/2 + windOffset, 
                windY - 3, 
                x + this.tileSize - 5, 
                windY
            );
            ctx.stroke();
        }

        ctx.restore();
    }

    drawGrassSparkles(ctx, x, y, time) {
        // Modern sparkles - clean geometric shapes
        const sparkles = [
            {x: 0.2, y: 0.3}, {x: 0.8, y: 0.2}, {x: 0.3, y: 0.8}, 
            {x: 0.7, y: 0.7}, {x: 0.5, y: 0.4}, {x: 0.6, y: 0.6}
        ];

        sparkles.forEach((sparkle, index) => {
            const sparkleX = x + sparkle.x * this.tileSize;
            const sparkleY = y + sparkle.y * this.tileSize;
            const opacity = 0.4 + 0.6 * Math.sin(time * 4 + index * 2);
            
            if (opacity > 0.7) {
                ctx.save();
                ctx.globalAlpha = opacity;
                ctx.fillStyle = '#F7FEE7';
                ctx.shadowColor = '#84CC16';
                ctx.shadowBlur = 4;

                // Modern diamond sparkle
                ctx.beginPath();
                ctx.moveTo(sparkleX, sparkleY - 2);
                ctx.lineTo(sparkleX + 2, sparkleY);
                ctx.lineTo(sparkleX, sparkleY + 2);
                ctx.lineTo(sparkleX - 2, sparkleY);
                ctx.closePath();
                ctx.fill();

                ctx.restore();
            }
        });
    }

    drawGeometricGrassPattern(ctx, x, y) {
        // Modern geometric overlay pattern
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.lineWidth = 0.5;

        // Diagonal grid pattern
        for (let i = 0; i < 3; i++) {
            // Diagonal lines
            ctx.beginPath();
            ctx.moveTo(x + i * this.tileSize/3, y);
            ctx.lineTo(x, y + i * this.tileSize/3);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(x + this.tileSize - i * this.tileSize/3, y);
            ctx.lineTo(x + this.tileSize, y + i * this.tileSize/3);
            ctx.stroke();
        }

        ctx.restore();
    }

    // 💧 ULTRA MODERN 2025 WATER DESIGN
    drawWater(ctx, x, y) {
        this.drawModernWater2025(ctx, x, y);
    }

    drawModernWater2025(ctx, x, y) {
        const time = Date.now() * 0.001;

        // Ultra-modern water gradient - vibrant and clean
        const waterGradient = ctx.createRadialGradient(
            x + this.tileSize * 0.3, y + this.tileSize * 0.3, 0,
            x + this.tileSize/2, y + this.tileSize/2, this.tileSize/2
        );
        waterGradient.addColorStop(0, '#0EA5E9');    // Bright sky blue
        waterGradient.addColorStop(0.3, '#0284C7');  // Medium blue  
        waterGradient.addColorStop(0.6, '#0369A1');  // Dark blue
        waterGradient.addColorStop(1, '#1E3A8A');    // Deep blue

        ctx.fillStyle = waterGradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);

        // Modern wave system - geometric and clean
        this.drawModernWaves2025(ctx, x, y, time);

        // Ultra-modern reflections
        this.drawModernReflections2025(ctx, x, y, time);

        // Dynamic ripples - concentric circles
        this.drawModernRipples2025(ctx, x, y, time);

        // Modern surface sparkles
        this.drawModernWaterSparkles2025(ctx, x, y, time);

        // Clean edge glow
        ctx.save();
        ctx.shadowColor = '#0EA5E9';
        ctx.shadowBlur = 8;
        ctx.strokeStyle = 'rgba(14, 165, 233, 0.6)';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, this.tileSize - 2, this.tileSize - 2);
        ctx.restore();
    }

    drawModernWaves2025(ctx, x, y, time) {
        ctx.save();

        // Modern wave layers - geometric sine waves
        const waves = [
            {amplitude: 4, frequency: 0.1, speed: 2, color: 'rgba(56, 189, 248, 0.6)', width: 2},
            {amplitude: 3, frequency: 0.15, speed: -1.5, color: 'rgba(125, 211, 252, 0.4)', width: 1.5},
            {amplitude: 2, frequency: 0.2, speed: 2.5, color: 'rgba(186, 230, 253, 0.3)', width: 1}
        ];

        waves.forEach(wave => {
            ctx.strokeStyle = wave.color;
            ctx.lineWidth = wave.width;

            for (let i = 0; i <= 6; i++) {
                const waveY = y + (this.tileSize / 6) * i;
                const waveOffset = wave.amplitude * Math.sin(
                    time * wave.speed + 
                    x * wave.frequency + 
                    i * 0.8
                );

                ctx.beginPath();
                ctx.moveTo(x, waveY + waveOffset);
                
                // Smooth wave curve
                for (let j = 1; j <= 4; j++) {
                    const waveX = x + (this.tileSize / 4) * j;
                    const curveOffset = wave.amplitude * Math.sin(
                        time * wave.speed + 
                        waveX * wave.frequency + 
                        i * 0.8
                    );
                    ctx.lineTo(waveX, waveY + curveOffset);
                }
                
                ctx.stroke();
            }
        });

        ctx.restore();
    }

    drawModernReflections2025(ctx, x, y, time) {
        // Ultra-modern reflection gradients
        const reflections = [
            {
                gradient: ctx.createLinearGradient(x, y, x + this.tileSize, y + this.tileSize/3),
                stops: [
                    {pos: 0, color: 'rgba(255, 255, 255, 0.3)'},
                    {pos: 0.7, color: 'rgba(255, 255, 255, 0.1)'},
                    {pos: 1, color: 'rgba(255, 255, 255, 0)'}
                ]
            },
            {
                gradient: ctx.createRadialGradient(
                    x + this.tileSize * 0.7, y + this.tileSize * 0.3, 0,
                    x + this.tileSize * 0.7, y + this.tileSize * 0.3, this.tileSize * 0.4
                ),
                stops: [
                    {pos: 0, color: 'rgba(186, 230, 253, 0.4)'},
                    {pos: 0.5, color: 'rgba(186, 230, 253, 0.2)'},
                    {pos: 1, color: 'rgba(186, 230, 253, 0)'}
                ]
            }
        ];

        reflections.forEach((reflection, index) => {
            reflection.stops.forEach(stop => {
                reflection.gradient.addColorStop(stop.pos, stop.color);
            });

            ctx.save();
            ctx.fillStyle = reflection.gradient;
            ctx.globalAlpha = 0.8 + 0.2 * Math.sin(time * 3 + index);
            
            if (index === 0) {
                ctx.fillRect(x, y, this.tileSize, this.tileSize/3);
            } else {
                ctx.beginPath();
                ctx.arc(x + this.tileSize * 0.7, y + this.tileSize * 0.3, this.tileSize * 0.4, 0, Math.PI * 2);
                ctx.fill();
            }
            
            ctx.restore();
        });
    }

    drawModernRipples2025(ctx, x, y, time) {
        ctx.save();
        
        const rippleCenter = {
            x: x + this.tileSize/2,
            y: y + this.tileSize/2
        };

        // Multiple concentric ripples
        for (let i = 0; i < 4; i++) {
            const ripplePhase = time * 2 + i * 1.5;
            const maxRadius = this.tileSize * 0.4;
            const radius = (Math.sin(ripplePhase) * 0.5 + 0.5) * maxRadius;
            const alpha = 0.4 * (1 - (radius / maxRadius)) * (0.5 + 0.5 * Math.sin(ripplePhase * 2));

            if (alpha > 0.1) {
                ctx.globalAlpha = alpha;
                ctx.strokeStyle = '#38BDF8';
                ctx.lineWidth = 1.5;
                ctx.setLineDash([3, 2]);
                ctx.lineDashOffset = time * 20;

                ctx.beginPath();
                ctx.arc(rippleCenter.x, rippleCenter.y, radius, 0, Math.PI * 2);
                ctx.stroke();
            }
        }

        ctx.restore();
    }

    drawModernWaterSparkles2025(ctx, x, y, time) {
        // Modern geometric sparkles
        const sparklePositions = [
            {x: 0.25, y: 0.25}, {x: 0.75, y: 0.25}, {x: 0.25, y: 0.75}, 
            {x: 0.75, y: 0.75}, {x: 0.5, y: 0.4}, {x: 0.3, y: 0.6},
            {x: 0.7, y: 0.3}, {x: 0.4, y: 0.8}
        ];

        sparklePositions.forEach((pos, index) => {
            const sparkleTime = time * 4 + index * 0.8;
            const sparkleX = x + pos.x * this.tileSize;
            const sparkleY = y + pos.y * this.tileSize;
            const opacity = 0.3 + 0.7 * Math.sin(sparkleTime);

            if (opacity > 0.6) {
                ctx.save();
                ctx.globalAlpha = opacity;
                ctx.fillStyle = '#F0F9FF';
                ctx.shadowColor = '#0EA5E9';
                ctx.shadowBlur = 6;

                // Modern cross sparkle
                const sparkleSize = 2 + Math.sin(sparkleTime * 2) * 1;
                
                ctx.fillRect(sparkleX - sparkleSize, sparkleY - 0.5, sparkleSize * 2, 1);
                ctx.fillRect(sparkleX - 0.5, sparkleY - sparkleSize, 1, sparkleSize * 2);

                ctx.restore();
            }
        });
    }

    // 🦅 SLEEK MODERN 2025 EAGLE DESIGN
    drawEagle(ctx, x, y) {
        ctx.save();
        this.drawModernEagle2025(ctx, x, y);
        ctx.restore();
    }

    drawModernEagle2025(ctx, x, y) {
        const time = Date.now() * 0.003;
        const centerX = x + this.tileSize/2;
        const centerY = y + this.tileSize/2;

        // Modern golden gradient background
        const bgGradient = ctx.createRadialGradient(
            centerX - 8, centerY - 8, 0,
            centerX, centerY, this.tileSize/2
        );
        bgGradient.addColorStop(0, '#FEF3C7');    // Light gold
        bgGradient.addColorStop(0.3, '#FDE047');  // Bright yellow
        bgGradient.addColorStop(0.7, '#EAB308');  // Gold
        bgGradient.addColorStop(1, '#CA8A04');    // Dark gold

        ctx.fillStyle = bgGradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);

        // Animated background pulse
        const pulseIntensity = 0.4 + 0.3 * Math.sin(time * 2);
        ctx.save();
        ctx.shadowColor = '#EAB308';
        ctx.shadowBlur = 15 * pulseIntensity;
        ctx.strokeStyle = `rgba(234, 179, 8, ${pulseIntensity})`;
        ctx.lineWidth = 3;
        ctx.strokeRect(x + 3, y + 3, this.tileSize - 6, this.tileSize - 6);
        ctx.restore();

        // Modern sleek eagle design
        this.drawSleekEagle2025(ctx, centerX, centerY, time);

        // Protection shield effect
        if (this.baseProtected) {
            this.drawEagleProtection2025(ctx, x, y, centerX, centerY, time);
        }
    }

    drawSleekEagle2025(ctx, centerX, centerY, time) {
        ctx.save();

        // Modern eagle body - sleek and geometric
        const bodyGradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 12);
        bodyGradient.addColorStop(0, '#92400E');
        bodyGradient.addColorStop(0.5, '#B45309');
        bodyGradient.addColorStop(1, '#78350F');

        ctx.fillStyle = bodyGradient;
        ctx.beginPath();
        // Sleek body shape
        ctx.ellipse(centerX, centerY + 2, 12, 8, 0, 0, Math.PI * 2);
        ctx.fill();

        // Modern geometric wings
        const wingGradient = ctx.createLinearGradient(centerX - 15, centerY, centerX + 15, centerY);
        wingGradient.addColorStop(0, '#D97706');
        wingGradient.addColorStop(0.5, '#B45309');
        wingGradient.addColorStop(1, '#D97706');

        ctx.fillStyle = wingGradient;

        // Left wing - modern angular shape
        ctx.beginPath();
        ctx.moveTo(centerX - 5, centerY);
        ctx.lineTo(centerX - 15, centerY - 8);
        ctx.lineTo(centerX - 18, centerY + 4);
        ctx.lineTo(centerX - 8, centerY + 6);
        ctx.closePath();
        ctx.fill();

        // Right wing - modern angular shape
        ctx.beginPath();
        ctx.moveTo(centerX + 5, centerY);
        ctx.lineTo(centerX + 15, centerY - 8);
        ctx.lineTo(centerX + 18, centerY + 4);
        ctx.lineTo(centerX + 8, centerY + 6);
        ctx.closePath();
        ctx.fill();

        // Modern sleek head
        const headGradient = ctx.createRadialGradient(centerX - 1, centerY - 10, 0, centerX, centerY - 8, 8);
        headGradient.addColorStop(0, '#FFFFFF');
        headGradient.addColorStop(0.6, '#F3F4F6');
        headGradient.addColorStop(1, '#E5E7EB');

        ctx.fillStyle = headGradient;
        ctx.beginPath();
        ctx.arc(centerX, centerY - 8, 7, 0, Math.PI * 2);
        ctx.fill();

        // Modern geometric beak
        const beakGradient = ctx.createLinearGradient(centerX - 6, centerY - 8, centerX - 2, centerY - 6);
        beakGradient.addColorStop(0, '#F59E0B');
        beakGradient.addColorStop(1, '#D97706');

        ctx.fillStyle = beakGradient;
        ctx.beginPath();
        ctx.moveTo(centerX - 2, centerY - 9);
        ctx.lineTo(centerX - 7, centerY - 7);
        ctx.lineTo(centerX - 2, centerY - 5);
        ctx.closePath();
        ctx.fill();

        // Modern eye with glow
        ctx.save();
        ctx.shadowColor = '#3B82F6';
        ctx.shadowBlur = 4;
        ctx.fillStyle = '#1E40AF';
        ctx.beginPath();
        ctx.arc(centerX + 2, centerY - 10, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Eye highlight
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(centerX + 3, centerY - 11, 1, 0, Math.PI * 2);
        ctx.fill();

        // Modern wing details - geometric lines
        ctx.strokeStyle = 'rgba(120, 53, 15, 0.8)';
        ctx.lineWidth = 1.5;

        // Left wing details
        ctx.beginPath();
        ctx.moveTo(centerX - 10, centerY - 4);
        ctx.lineTo(centerX - 6, centerY - 2);
        ctx.moveTo(centerX - 12, centerY);
        ctx.lineTo(centerX - 8, centerY + 2);
        ctx.stroke();

        // Right wing details  
        ctx.beginPath();
        ctx.moveTo(centerX + 10, centerY - 4);
        ctx.lineTo(centerX + 6, centerY - 2);
        ctx.moveTo(centerX + 12, centerY);
        ctx.lineTo(centerX + 8, centerY + 2);
        ctx.stroke();

        // Animated energy aura
        const auraRadius = 20 + 3 * Math.sin(time * 3);
        ctx.save();
        ctx.strokeStyle = `rgba(234, 179, 8, ${0.2 + 0.3 * Math.sin(time * 2)})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.lineDashOffset = time * 20;
        ctx.beginPath();
        ctx.arc(centerX, centerY, auraRadius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.restore();
    }

    drawEagleProtection2025(ctx, x, y, centerX, centerY, time) {
        ctx.save();

        // Ultra-modern protection shield - hexagonal
        const shieldRadius = this.tileSize/2 - 4;
        const pulseIntensity = 0.6 + 0.4 * Math.sin(time * 4);

        // Hexagonal shield
        ctx.save();
        ctx.strokeStyle = `rgba(6, 182, 212, ${pulseIntensity})`;
        ctx.lineWidth = 3;
        ctx.shadowColor = '#06B6D4';
        ctx.shadowBlur = 15 * pulseIntensity;

        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            const pointX = centerX + Math.cos(angle) * shieldRadius;
            const pointY = centerY + Math.sin(angle) * shieldRadius;
            
            if (i === 0) ctx.moveTo(pointX, pointY);
            else ctx.lineTo(pointX, pointY);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();

        // Shield energy particles
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 + time;
            const particleX = centerX + Math.cos(angle) * (shieldRadius + 2);
            const particleY = centerY + Math.sin(angle) * (shieldRadius + 2);
            
            ctx.save();
            ctx.fillStyle = '#06B6D4';
            ctx.shadowColor = '#06B6D4';
            ctx.shadowBlur = 8;
            ctx.globalAlpha = 0.7 + 0.3 * Math.sin(time * 3 + i);
            
            ctx.beginPath();
            ctx.arc(particleX, particleY, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        }

        ctx.restore();
    }

    drawDeadEagle(ctx, x, y) {
        const centerX = x + this.tileSize/2;
        const centerY = y + this.tileSize/2;

        // Dark destruction background
        const destructionGradient = ctx.createRadialGradient(
            centerX, centerY, 0,
            centerX, centerY, this.tileSize/2
        );
        destructionGradient.addColorStop(0, '#7F1D1D');
        destructionGradient.addColorStop(0.5, '#991B1B');
        destructionGradient.addColorStop(1, '#450A0A');

        ctx.fillStyle = destructionGradient;
        ctx.fillRect(x, y, this.tileSize, this.tileSize);

        // Modern destruction effects
        this.drawModernDestruction2025(ctx, centerX, centerY);
    }

    drawModernDestruction2025(ctx, centerX, centerY) {
        // Modern explosion fragments
        const fragments = [
            {x: -8, y: -6, size: 4, color: '#DC2626'},
            {x: 6, y: -8, size: 3, color: '#EF4444'},
            {x: -5, y: 8, size: 5, color: '#B91C1C'},
            {x: 8, y: 5, size: 3, color: '#F87171'},
            {x: 0, y: -10, size: 4, color: '#DC2626'},
            {x: -10, y: 2, size: 2, color: '#EF4444'}
        ];

        fragments.forEach(fragment => {
            ctx.save();
            ctx.fillStyle = fragment.color;
            ctx.shadowColor = fragment.color;
            ctx.shadowBlur = 6;
            
            ctx.beginPath();
            ctx.arc(centerX + fragment.x, centerY + fragment.y, fragment.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
        });

        // Central explosion mark
        ctx.save();
        ctx.fillStyle = '#450A0A';
        ctx.beginPath();
        ctx.arc(centerX, centerY, 8, 0, Math.PI * 2);
        ctx.fill();

        // Crack pattern
        ctx.strokeStyle = '#1F2937';
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.lineTo(
                centerX + Math.cos(angle) * 15,
                centerY + Math.sin(angle) * 15
            );
            ctx.stroke();
        }
        
        ctx.restore();
    }

    // ... (giữ nguyên các utility methods) ...

    darkenColor(color, factor) {
        if (color.startsWith('#')) {
            const hex = color.substring(1);
            const r = Math.floor(parseInt(hex.substr(0, 2), 16) * factor);
            const g = Math.floor(parseInt(hex.substr(2, 2), 16) * factor);
            const b = Math.floor(parseInt(hex.substr(4, 2), 16) * factor);
            return `rgb(${r}, ${g}, ${b})`;
        }
        return color;
    }

    // ... (giữ nguyên tất cả các methods khác từ code cũ) ...
}