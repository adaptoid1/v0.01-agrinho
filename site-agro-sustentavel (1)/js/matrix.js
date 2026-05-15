// === MATRIX.JS - Efeito Matrix e tela inicial ===

const Matrix = {
    canvas: null,
    ctx: null,
    columns: [],
    fontSize: 16,
    chars: 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲンAGRINHO0123456789',
    animationId: null,
    isRunning: false,
    
    init() {
        this.canvas = document.getElementById('matrix-canvas');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        
        window.addEventListener('resize', Utils.debounce(() => this.resize(), 200));
        
        this.start();
        
        // Mostrar conteúdo após delay
        setTimeout(() => {
            this.showIntro();
        }, 1500);
    },
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        
        const columnCount = Math.floor(this.canvas.width / this.fontSize);
        this.columns = [];
        
        for (let i = 0; i < columnCount; i++) {
            this.columns[i] = {
                y: Utils.random(-100, 0),
                speed: Utils.random(1, 3),
                chars: this.generateColumn()
            };
        }
    },
    
    generateColumn() {
        const length = Utils.random(5, 20);
        let str = '';
        for (let i = 0; i < length; i++) {
            str += this.chars[Utils.random(0, this.chars.length - 1)];
        }
        return str;
    },
    
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.animate();
    },
    
    stop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    },
    
    animate() {
        if (!this.isRunning) return;
        
        // Fade effect
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.font = `${this.fontSize}px "VT323", monospace`;
        
        this.columns.forEach((column, i) => {
            const x = i * this.fontSize;
            
            // Desenhar caracteres da coluna
            for (let j = 0; j < column.chars.length; j++) {
                const y = column.y - j * this.fontSize;
                
                if (y > 0 && y < this.canvas.height) {
                    // Primeiro caractere é mais brilhante
                    if (j === 0) {
                        this.ctx.fillStyle = '#fff';
                    } else {
                        const alpha = 1 - (j / column.chars.length);
                        this.ctx.fillStyle = `rgba(0, 255, 65, ${alpha})`;
                    }
                    
                    this.ctx.fillText(column.chars[j], x, y);
                }
            }
            
            // Mover coluna
            column.y += column.speed;
            
            // Reset quando sair da tela
            if (column.y - column.chars.length * this.fontSize > this.canvas.height) {
                column.y = Utils.random(-100, -50);
                column.chars = this.generateColumn();
                column.speed = Utils.random(1, 3);
            }
            
            // Ocasionalmente mudar um caractere
            if (Math.random() < 0.01) {
                const charIndex = Utils.random(0, column.chars.length - 1);
                column.chars = column.chars.substring(0, charIndex) + 
                              this.chars[Utils.random(0, this.chars.length - 1)] + 
                              column.chars.substring(charIndex + 1);
            }
        });
        
        this.animationId = requestAnimationFrame(() => this.animate());
    },
    
    showIntro() {
        const intro = document.getElementById('intro-content');
        if (intro) {
            intro.classList.remove('hidden');
        }
    },
    
    fadeOut() {
        return new Promise(resolve => {
            const screen = document.getElementById('matrix-screen');
            screen.classList.add('fade-out');
            
            setTimeout(() => {
                this.stop();
                resolve();
            }, 1500);
        });
    }
};

// Inicializar quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    Matrix.init();
});

window.Matrix = Matrix;
