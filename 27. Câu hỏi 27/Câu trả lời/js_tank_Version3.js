class Tank {
    constructor(x, y, isPlayer = false, tankType = 'basic') {
        this.x = x;
        this.y = y;
        this.isPlayer = isPlayer;
        this.tankType = tankType;
        this.size = 30;
        this.direction = 'down';
        this.speed = isPlayer ? 3 : 1.5;
        this.lastShot = 0;
        this.shotCooldown = this.isPlayer ? 300 : 1200;

        // 🎯 FIX: Đúng theo specs - Armored = 3 máu, Basic = 1 máu
        if (isPlayer) {
            this.maxArmor = 3;
            this.armor = 3;
            this.power = 1;
        } else {
            // CRITICAL FIX: Armored tank phải có 3 máu như specs
            this.maxArmor = tankType === 'armored' ? 3 : 1;  // ✅ Armored = 3, Basic = 1
            this.armor = this.maxArmor;
            this.power = tankType === 'armored' ? 2 : 1;
        }

        // ... rest of constructor code remains the same ...
        
        if (!isPlayer) {
            this.aiDirection = 'down';
            this.aiTimer = 0;
            this.aiChangeTime = Math.random() * 3000 + 2000;
            this.movementPattern = this.generateMovementPattern();
            this.patternIndex = 0;
            this.patternTimer = 0;
            this.patternStepTime = Math.random() * 2000 + 1000;
            this.stuckTimer = 0;
            this.lastX = this.x;
            this.lastY = this.y;
            this.shootTimer = Math.random() * 2000;
            this.shootInterval = Math.random() * 3000 + 2000;
        }

        this.active = true;
        this.invulnerable = false;
        this.invulnerabilityTime = 0;

        // Modern effects
        this.animationTimer = 0;
        this.trackOffset = 0;
        this.exhaustParticles = [];
        this.sparkEffects = [];
        this.glowIntensity = 1;
        this.rotationAngle = 0;
        this.hoverOffset = 0;
        this.energyField = [];
        this.shieldPulse = 0;
        this.engineHum = 0;
    }

    // 🎯 FIX: Damage system theo đúng specs
    takeDamage(damage) {
        if (this.invulnerable) return false;

        console.log(`Tank taking damage: ${damage}, current armor: ${this.armor}, type: ${this.tankType}`);
        
        this.armor -= damage;

        if (this.armor <= 0) {
            if (this.isPlayer) {
                this.armor = this.maxArmor;
                this.invulnerable = true;
                this.invulnerabilityTime = 2000;
                return 'respawn';
            } else {
                this.active = false;
                console.log(`Enemy tank destroyed! Type: ${this.tankType}, had ${this.maxArmor} max armor`);
                return 'destroyed';
            }
        } else {
            this.invulnerable = true;
            this.invulnerabilityTime = 500;
            console.log(`Enemy tank hit! Remaining armor: ${this.armor}/${this.maxArmor}`);
            return 'hit';
        }
    }

    // ... rest of the methods remain the same from previous code ...
}