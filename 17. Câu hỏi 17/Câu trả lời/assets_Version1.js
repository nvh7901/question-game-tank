class AssetManager {
    constructor() {
        this.images = {};
        this.loaded = false;
        this.loadProgress = 0;
        this.totalAssets = 0;
        this.loadedAssets = 0;
    }
    
    async loadAssets() {
        console.log('Loading game assets...');
        
        const assetPaths = {
            bush: 'assets/bush.png',        // Image 1 - Cỏ
            brick: 'assets/brick.png',      // Image 2 - Gạch tường  
            steel: 'assets/steel.png',      // Image 3 - Gạch đá
            eagle: 'assets/eagle.png',      // Image 4 - Đại bàng
            water: 'assets/water.png'       // Optional - có thể tạo thêm
        };
        
        this.totalAssets = Object.keys(assetPaths).length;
        
        const loadPromises = Object.entries(assetPaths).map(([key, path]) => {
            return this.loadImage(key, path);
        });
        
        try {
            await Promise.all(loadPromises);
            this.loaded = true;
            console.log('All assets loaded successfully!');
            return true;
        } catch (error) {
            console.error('Failed to load assets:', error);
            return false;
        }
    }
    
    loadImage(key, path) {
        return new Promise((resolve, reject) => {
            const img = new Image();
            
            img.onload = () => {
                this.images[key] = img;
                this.loadedAssets++;
                this.loadProgress = (this.loadedAssets / this.totalAssets) * 100;
                console.log(`Loaded ${key}: ${Math.round(this.loadProgress)}%`);
                resolve(img);
            };
            
            img.onerror = () => {
                console.warn(`Failed to load ${key} from ${path}, using fallback`);
                // Tạo fallback image đơn giản
                this.createFallbackImage(key);
                this.loadedAssets++;
                this.loadProgress = (this.loadedAssets / this.totalAssets) * 100;
                resolve(this.images[key]);
            };
            
            img.src = path;
        });
    }
    
    createFallbackImage(key) {
        // Tạo canvas fallback nếu không load được ảnh
        const canvas = document.createElement('canvas');
        canvas.width = 50;
        canvas.height = 50;
        const ctx = canvas.getContext('2d');
        
        switch(key) {
            case 'bush':
                ctx.fillStyle = '#68B030';
                ctx.fillRect(0, 0, 50, 50);
                break;
            case 'brick':
                ctx.fillStyle = '#D08030';
                ctx.fillRect(0, 0, 50, 50);
                break;
            case 'steel':
                ctx.fillStyle = '#808080';
                ctx.fillRect(0, 0, 50, 50);
                break;
            case 'eagle':
                ctx.fillStyle = '#FFD700';
                ctx.fillRect(0, 0, 50, 50);
                ctx.fillStyle = '#8B4513';
                ctx.font = '20px Arial';
                ctx.fillText('🦅', 15, 35);
                break;
            case 'water':
                ctx.fillStyle = '#4A90E2';
                ctx.fillRect(0, 0, 50, 50);
                break;
        }
        
        this.images[key] = canvas;
    }
    
    getImage(key) {
        return this.images[key] || null;
    }
    
    isLoaded() {
        return this.loaded;
    }
    
    getLoadProgress() {
        return this.loadProgress;
    }
}