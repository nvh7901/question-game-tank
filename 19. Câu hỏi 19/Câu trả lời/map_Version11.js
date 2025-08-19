class GameMap {
    // ... (giữ nguyên các method khác) ...
    
    // ADVANCED BUSH SYSTEM - Hides tanks completely like Tank 1990
    drawBush(ctx, x, y) {
        // Save context for advanced effects
        ctx.save();
        
        // Layer 1: Deep shadow base (darkest green)
        ctx.fillStyle = '#1A3D0A';
        this.drawBushLayer(ctx, x, y, 1.0, 8, 12); // Full size, 8-12 px circles
        
        // Layer 2: Dark green foundation
        ctx.fillStyle = '#2D5016';
        this.drawBushLayer(ctx, x, y, 0.9, 6, 10);
        
        // Layer 3: Medium green body
        ctx.fillStyle = '#4A7C00';
        this.drawBushLayer(ctx, x, y, 0.8, 5, 9);
        
        // Layer 4: Bright green clusters
        ctx.fillStyle = '#68B030';
        this.drawBushLayer(ctx, x, y, 0.7, 4, 8);
        
        // Layer 5: Light green highlights
        ctx.fillStyle = '#7ED321';
        this.drawBushLayer(ctx, x, y, 0.6, 3, 7);
        
        // Layer 6: Very light green spots
        ctx.fillStyle = '#90EE90';
        this.drawBushLayer(ctx, x, y, 0.4, 2, 5);
        
        // Layer 7: Bright highlights (sparse)
        ctx.fillStyle = '#B8FFB8';
        this.drawBushLayer(ctx, x, y, 0.2, 1, 3);
        
        // Add organic texture with irregular shapes
        this.drawBushTexture(ctx, x, y);
        
        // Add density variation for natural look
        this.drawBushDensityVariation(ctx, x, y);
        
        // Final covering layer - ensures complete hiding
        this.drawBushCover(ctx, x, y);
        
        ctx.restore();
    }
    
    drawBushLayer(ctx, x, y, coverage, minSize, maxSize) {
        // Calculate number of shapes based on coverage
        const shapeCount = Math.floor(coverage * 35);
        
        for (let i = 0; i < shapeCount; i++) {
            // Use deterministic random based on position for consistent look
            const seed = (x + y * 1000 + i * 123) % 1000;
            const pseudoRandom1 = (seed * 9301 + 49297) % 233280 / 233280;
            const pseudoRandom2 = ((seed + 1) * 9301 + 49297) % 233280 / 233280;
            const pseudoRandom3 = ((seed + 2) * 9301 + 49297) % 233280 / 233280;
            
            const bushX = x + pseudoRandom1 * this.tileSize;
            const bushY = y + pseudoRandom2 * this.tileSize;
            const size = minSize + pseudoRandom3 * (maxSize - minSize);
            
            // Draw organic shapes instead of perfect circles
            ctx.beginPath();
            const segments = 6 + Math.floor(pseudoRandom1 * 4);
            const irregularity = 0.3; // How irregular the shape is
            
            for (let j = 0; j <= segments; j++) {
                const angle = (j / segments) * Math.PI * 2;
                const radiusVariation = 1 + (pseudoRandom2 - 0.5) * irregularity;
                const radius = size * radiusVariation;
                const px = bushX + Math.cos(angle) * radius;
                const py = bushY + Math.sin(angle) * radius;
                
                if (j === 0) {
                    ctx.moveTo(px, py);
                } else {
                    ctx.lineTo(px, py);
                }
            }
            ctx.closePath();
            ctx.fill();
        }
    }
    
    drawBushTexture(ctx, x, y) {
        // Add fine texture details
        ctx.strokeStyle = '#2D5016';
        ctx.lineWidth = 0.5;
        
        for (let i = 0; i < 15; i++) {
            const startX = x + Math.random() * this.tileSize;
            const startY = y + Math.random() * this.tileSize;
            const angle = Math.random() * Math.PI * 2;
            const length = 3 + Math.random() * 5;
            
            ctx.beginPath();
            ctx.moveTo(startX, startY);
            ctx.lineTo(
                startX + Math.cos(angle) * length,
                startY + Math.sin(angle) * length
            );
            ctx.stroke();
        }
        
        // Add small branch-like details
        ctx.strokeStyle = '#1A3D0A';
        ctx.lineWidth = 1;
        
        for (let i = 0; i < 8; i++) {
            const branchX = x + Math.random() * this.tileSize;
            const branchY = y + Math.random() * this.tileSize;
            const branchAngle = Math.random() * Math.PI * 2;
            const branchLength = 2 + Math.random() * 4;
            
            ctx.beginPath();
            ctx.moveTo(branchX, branchY);
            ctx.lineTo(
                branchX + Math.cos(branchAngle) * branchLength,
                branchY + Math.sin(branchAngle) * branchLength
            );
            
            // Add small side branches
            const sideBranchX = branchX + Math.cos(branchAngle) * branchLength * 0.6;
            const sideBranchY = branchY + Math.sin(branchAngle) * branchLength * 0.6;
            ctx.moveTo(sideBranchX, sideBranchY);
            ctx.lineTo(
                sideBranchX + Math.cos(branchAngle + Math.PI * 0.5) * 2,
                sideBranchY + Math.sin(branchAngle + Math.PI * 0.5) * 2
            );
            
            ctx.stroke();
        }
    }
    
    drawBushDensityVariation(ctx, x, y) {
        // Create areas of different density for natural variation
        const centerX = x + this.tileSize / 2;
        const centerY = y + this.tileSize / 2;
        
        // Dense center area
        ctx.fillStyle = '#5A8B00';
        for (let i = 0; i < 12; i++) {
            const angle = (i / 12) * Math.PI * 2;
            const radius = 8 + Math.random() * 6;
            const clusterX = centerX + Math.cos(angle) * radius;
            const clusterY = centerY + Math.sin(angle) * radius;
            const clusterSize = 3 + Math.random() * 4;
            
            ctx.beginPath();
            ctx.arc(clusterX, clusterY, clusterSize, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Sparse edge areas
        ctx.fillStyle = '#4A7C00';
        const edgePoints = [
            {x: x + 5, y: y + 5},
            {x: x + this.tileSize - 5, y: y + 5},
            {x: x + 5, y: y + this.tileSize - 5},
            {x: x + this.tileSize - 5, y: y + this.tileSize - 5}
        ];
        
        for (let point of edgePoints) {
            for (let i = 0; i < 3; i++) {
                const px = point.x + (Math.random() - 0.5) * 10;
                const py = point.y + (Math.random() - 0.5) * 10;
                const size = 2 + Math.random() * 3;
                
                ctx.beginPath();
                ctx.arc(px, py, size, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
    
    drawBushCover(ctx, x, y) {
        // Final covering layer to ensure tanks are completely hidden
        // This creates a dense top layer
        
        // Semi-transparent overlay for depth
        ctx.fillStyle = 'rgba(106, 176, 48, 0.8)';
        
        // Create overlapping organic shapes for complete coverage
        for (let i = 0; i < 25; i++) {
            const coverX = x + Math.random() * this.tileSize;
            const coverY = y + Math.random() * this.tileSize;
            const size = 4 + Math.random() * 8;
            
            // Create irregular cover shapes
            ctx.beginPath();
            const points = 5 + Math.floor(Math.random() * 3);
            for (let j = 0; j < points; j++) {
                const angle = (j / points) * Math.PI * 2;
                const radiusVar = 0.7 + Math.random() * 0.6;
                const px = coverX + Math.cos(angle) * size * radiusVar;
                const py = coverY + Math.sin(angle) * size * radiusVar;
                
                if (j === 0) {
                    ctx.moveTo(px, py);
                } else {
                    ctx.lineTo(px, py);
                }
            }
            ctx.closePath();
            ctx.fill();
        }
        
        // Add final dense spots for guaranteed coverage
        ctx.fillStyle = '#68B030';
        for (let row = 0; row < 3; row++) {
            for (let col = 0; col < 3; col++) {
                const spotX = x + (col + 0.5) * (this.tileSize / 3);
                const spotY = y + (row + 0.5) * (this.tileSize / 3);
                const spotSize = 6 + Math.random() * 4;
                
                // Only draw some spots for natural variation
                if (Math.random() < 0.7) {
                    ctx.beginPath();
                    // Create star-like shapes for better coverage
                    for (let i = 0; i < 8; i++) {
                        const angle = (i / 8) * Math.PI * 2;
                        const radius = i % 2 === 0 ? spotSize : spotSize * 0.6;
                        const px = spotX + Math.cos(angle) * radius;
                        const py = spotY + Math.sin(angle) * radius;
                        
                        if (i === 0) {
                            ctx.moveTo(px, py);
                        } else {
                            ctx.lineTo(px, py);
                        }
                    }
                    ctx.closePath();
                    ctx.fill();
                }
            }
        }
        
        // Final edge reinforcement
        ctx.strokeStyle = '#4A7C00';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, this.tileSize - 2, this.tileSize - 2);
        
        // Add natural edge variation
        ctx.fillStyle = '#5A8B00';
        const edgeSegments = 12;
        for (let i = 0; i < edgeSegments; i++) {
            const angle = (i / edgeSegments) * Math.PI * 2;
            const edgeX = x + this.tileSize/2 + Math.cos(angle) * (this.tileSize/2 - 2);
            const edgeY = y + this.tileSize/2 + Math.sin(angle) * (this.tileSize/2 - 2);
            const edgeSize = 2 + Math.random() * 3;
            
            ctx.beginPath();
            ctx.arc(edgeX, edgeY, edgeSize, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    
    // Method to check if a position is covered by bush (for game logic)
    isCoveredByBush(worldX, worldY) {
        const tileX = Math.floor(worldX / this.tileSize);
        const tileY = Math.floor(worldY / this.tileSize);
        
        if (tileX >= 0 && tileX < this.mapSize && tileY >= 0 && tileY < this.mapSize) {
            return this.tiles[tileY][tileX] === 4;
        }
        
        return false;
    }
    
    // ... (giữ nguyên các method khác)
}