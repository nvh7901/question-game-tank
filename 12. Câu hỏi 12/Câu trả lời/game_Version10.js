// ... (giữ nguyên phần đầu) ...

    setupEventListeners() {
        this.canvas.setAttribute('tabindex', '0');
        this.canvas.focus();
        
        const handleKeyDown = (e) => {
            e.preventDefault();
            this.keys[e.code] = true;
            
            // Start game với ENTER hoặc SPACE ở start screen
            if (this.gameState === 'start' && (e.code === 'Enter' || e.code === 'Space')) {
                this.startGame();
            }
            
            // FIXED: Pause với P hoặc p (không phân biệt caps lock)
            if ((e.code === 'KeyP' || e.key.toLowerCase() === 'p') && this.gameState !== 'start') {
                this.togglePause();
            }
            
            if (this.gameState === 'gameOver' && e.code === 'Space') {
                this.restart();
            }
        };
        
        const handleKeyUp = (e) => {
            e.preventDefault();
            this.keys[e.code] = false;
        };
        
        document.addEventListener('keydown', handleKeyDown);
        document.addEventListener('keyup', handleKeyUp);
        this.canvas.addEventListener('keydown', handleKeyDown);
        this.canvas.addEventListener('keyup', handleKeyUp);
        
        this.canvas.addEventListener('click', () => {
            this.canvas.focus();
        });
        
        window.addEventListener('keydown', (e) => {
            if(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Enter'].includes(e.code)) {
                e.preventDefault();
            }
            
            // FIXED: Also prevent P key from doing other things
            if (e.code === 'KeyP' || e.key.toLowerCase() === 'p') {
                e.preventDefault();
            }
        });
    }

// ... (giữ nguyên phần còn lại) ...