// エフェクトクラス
class Effects {
    constructor() {
        this.explosions = [];
        this.particles = [];
    }
    
    addExplosion(x, y, type = 'enemy') {
        const explosion = new Explosion(x, y, type);
        this.explosions.push(explosion);
        
        // パーティクルも追加
        this.addParticles(x, y, type);
    }
    
    addParticles(x, y, type) {
        const particleCount = type === 'boss' ? 20 : type === 'enemy' ? 8 : 5;
        const colors = this.getParticleColors(type);
        
        for (let i = 0; i < particleCount; i++) {
            const angle = (Math.PI * 2 / particleCount) * i + Math.random() * 0.5;
            const speed = Math.random() * 4 + 2;
            const size = Math.random() * 4 + 2;
            const color = colors[Math.floor(Math.random() * colors.length)];
            
            this.particles.push(new Particle(x, y, angle, speed, size, color));
        }
    }
    
    getParticleColors(type) {
        switch(type) {
            case 'boss':
                return ['#ff0066', '#ff3388', '#ffaa00', '#ffffff', '#ff6600'];
            case 'enemy':
                return ['#ff4444', '#ff8800', '#ffaa00', '#ffffff'];
            case 'player':
                return ['#00ff88', '#00ffff', '#ffffff'];
            default:
                return ['#ffffff', '#ffaa00'];
        }
    }
    
    update() {
        // 爆発エフェクト更新
        this.explosions = this.explosions.filter(explosion => {
            explosion.update();
            return explosion.alive;
        });
        
        // パーティクル更新
        this.particles = this.particles.filter(particle => {
            particle.update();
            return particle.alive;
        });
    }
    
    draw(ctx) {
        // 爆発描画
        this.explosions.forEach(explosion => {
            explosion.draw(ctx);
        });
        
        // パーティクル描画
        this.particles.forEach(particle => {
            particle.draw(ctx);
        });
    }
    
    clear() {
        this.explosions = [];
        this.particles = [];
    }
}

// 爆発エフェクトクラス
class Explosion {
    constructor(x, y, type = 'enemy') {
        this.x = x;
        this.y = y;
        this.type = type;
        this.alive = true;
        this.timer = 0;
        this.maxTime = type === 'boss' ? 60 : 30;
        
        // タイプによるサイズと色の設定
        switch(type) {
            case 'boss':
                this.maxRadius = 80;
                this.colors = ['#ff0066', '#ff3388', '#ffaa00', '#ffffff'];
                break;
            case 'enemy':
                this.maxRadius = 40;
                this.colors = ['#ff4444', '#ff8800', '#ffaa00'];
                break;
            case 'player':
                this.maxRadius = 50;
                this.colors = ['#00ff88', '#00ffff', '#ffffff'];
                break;
            default:
                this.maxRadius = 30;
                this.colors = ['#ffffff', '#ffaa00'];
        }
    }
    
    update() {
        this.timer++;
        if (this.timer >= this.maxTime) {
            this.alive = false;
        }
    }
    
    draw(ctx) {
        if (!this.alive) return;
        
        const progress = this.timer / this.maxTime;
        const radius = this.maxRadius * progress;
        const alpha = 1 - progress;
        
        // 複数の円で爆発エフェクト
        for (let i = 0; i < this.colors.length; i++) {
            const circleRadius = radius * (1 - i * 0.2);
            if (circleRadius <= 0) continue;
            
            ctx.globalAlpha = alpha * (1 - i * 0.3);
            ctx.fillStyle = this.colors[i];
            ctx.beginPath();
            ctx.arc(this.x, this.y, circleRadius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // ボス爆発の特別エフェクト
        if (this.type === 'boss' && progress < 0.5) {
            ctx.globalAlpha = alpha * 0.8;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.arc(this.x, this.y, radius * 1.2, 0, Math.PI * 2);
            ctx.stroke();
        }
        
        ctx.globalAlpha = 1;
    }
}

// パーティクルクラス
class Particle {
    constructor(x, y, angle, speed, size, color) {
        this.x = x;
        this.y = y;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.size = size;
        this.color = color;
        this.alive = true;
        this.life = 1.0;
        this.decay = 0.02 + Math.random() * 0.02;
        this.gravity = 0.1;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        
        // 摩擦
        this.vx *= 0.98;
        this.vy *= 0.98;
        
        this.life -= this.decay;
        if (this.life <= 0) {
            this.alive = false;
        }
    }
    
    draw(ctx) {
        if (!this.alive) return;
        
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - this.size/2, this.y - this.size/2, this.size, this.size);
        ctx.globalAlpha = 1;
    }
}

// スクリーンシェイクエフェクト
class ScreenShake {
    constructor() {
        this.intensity = 0;
        this.duration = 0;
        this.timer = 0;
    }
    
    shake(intensity, duration) {
        this.intensity = intensity;
        this.duration = duration;
        this.timer = 0;
    }
    
    update() {
        if (this.timer < this.duration) {
            this.timer++;
        } else {
            this.intensity = 0;
        }
    }
    
    getOffset() {
        if (this.intensity <= 0) return { x: 0, y: 0 };
        
        const progress = 1 - (this.timer / this.duration);
        const currentIntensity = this.intensity * progress;
        
        return {
            x: (Math.random() - 0.5) * currentIntensity,
            y: (Math.random() - 0.5) * currentIntensity
        };
    }
}

// ダメージ数字表示エフェクト
class DamageNumber {
    constructor(x, y, damage, color = '#ffffff') {
        this.x = x;
        this.y = y;
        this.damage = damage;
        this.color = color;
        this.alive = true;
        this.timer = 0;
        this.maxTime = 60;
        this.vy = -2;
    }
    
    update() {
        this.timer++;
        this.y += this.vy;
        this.vy += 0.1;
        
        if (this.timer >= this.maxTime) {
            this.alive = false;
        }
    }
    
    draw(ctx) {
        if (!this.alive) return;
        
        const alpha = 1 - (this.timer / this.maxTime);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.font = 'bold 16px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(this.damage.toString(), this.x, this.y);
        ctx.globalAlpha = 1;
    }
}