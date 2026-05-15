// === EASTER-EGGS.JS - Easter Eggs inspirados em Interestelar ===

const EasterEggs = {
    found: [],
    
    // Lista de easter eggs
    eggs: {
        morse: {
            id: 'morse',
            name: 'Mensagem de STAY',
            description: 'Você encontrou a mensagem em código Morse!',
            hint: 'Preste atenção nos padrões de piscar...',
            unlocked: false
        },
        wormhole: {
            id: 'wormhole',
            name: 'Buraco de Minhoca',
            description: 'Uma anomalia gravitacional apareceu!',
            hint: 'Construa exatamente 5 estruturas em um padrão circular...',
            unlocked: false
        },
        dylan: {
            id: 'dylan',
            name: 'Do Not Go Gentle',
            description: 'O poema de Dylan Thomas ecoa através do tempo.',
            hint: 'O relógio marca meia-noite no dia 23...',
            unlocked: false
        },
        tesseract: {
            id: 'tesseract',
            name: 'Tesseract',
            description: 'Você encontrou a quinta dimensão!',
            hint: 'A biblioteca esconde segredos além do tempo...',
            unlocked: false
        },
        murphy: {
            id: 'murphy',
            name: 'Lei de Murphy',
            description: 'Qualquer coisa que pode acontecer, acontecerá.',
            hint: 'Perca tudo e comece de novo...',
            unlocked: false
        },
        gargantua: {
            id: 'gargantua',
            name: 'Gargantua',
            description: 'O buraco negro do qual nenhuma luz escapa.',
            hint: 'Acumule energia suficiente para abrir um portal...',
            unlocked: false
        }
    },
    
    // Código Morse para "STAY"
    morseCode: {
        S: '...',
        T: '-',
        A: '.-',
        Y: '-.--'
    },
    
    init() {
        this.loadProgress();
        this.setupMorseEasterEgg();
        this.setupKeyboardSecrets();
    },
    
    loadProgress() {
        const saved = Utils.storage.load('agrinho_easter_eggs');
        if (saved) {
            this.found = saved;
            this.found.forEach(id => {
                if (this.eggs[id]) {
                    this.eggs[id].unlocked = true;
                }
            });
        }
    },
    
    saveProgress() {
        Utils.storage.save('agrinho_easter_eggs', this.found);
    },
    
    // Easter egg de código Morse que pisca "STAY"
    setupMorseEasterEgg() {
        // A cada 5 minutos, há chance de aparecer
        setInterval(() => {
            if (Math.random() < 0.1 && !this.eggs.morse.unlocked) {
                this.playMorseCode();
            }
        }, 300000);
    },
    
    playMorseCode() {
        const message = 'STAY';
        const overlay = Utils.createElement('div', {
            classes: 'morse-overlay',
            attrs: { id: 'morse-overlay' }
        });
        
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: transparent;
            pointer-events: none;
            z-index: 9999;
        `;
        
        document.body.appendChild(overlay);
        
        let sequence = [];
        for (const char of message) {
            const code = this.morseCode[char];
            for (const symbol of code) {
                sequence.push(symbol === '.' ? 100 : 300); // dot = 100ms, dash = 300ms
                sequence.push(100); // gap between symbols
            }
            sequence.push(300); // gap between letters
        }
        
        let index = 0;
        const flash = () => {
            if (index >= sequence.length) {
                overlay.remove();
                return;
            }
            
            const duration = sequence[index];
            if (index % 2 === 0) {
                // Flash
                overlay.style.background = 'rgba(255, 255, 255, 0.3)';
                setTimeout(() => {
                    overlay.style.background = 'transparent';
                }, duration);
            }
            
            setTimeout(() => {
                index++;
                flash();
            }, duration + 50);
        };
        
        flash();
    },
    
    // Teclas secretas
    setupKeyboardSecrets() {
        let konamiCode = [];
        const konamiSequence = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
        
        let stayCode = [];
        const staySequence = ['s', 't', 'a', 'y'];
        
        document.addEventListener('keydown', (e) => {
            // Konami code para Tesseract
            konamiCode.push(e.key);
            if (konamiCode.length > konamiSequence.length) {
                konamiCode.shift();
            }
            
            if (JSON.stringify(konamiCode) === JSON.stringify(konamiSequence)) {
                this.unlock('tesseract');
                this.showTesseractEffect();
                konamiCode = [];
            }
            
            // STAY para morse
            stayCode.push(e.key.toLowerCase());
            if (stayCode.length > staySequence.length) {
                stayCode.shift();
            }
            
            if (JSON.stringify(stayCode) === JSON.stringify(staySequence)) {
                this.unlock('morse');
                this.showMorseModal();
                stayCode = [];
            }
        });
    },
    
    // Verificar condições no jogo 2D
    check2D(state) {
        // Lei de Murphy - perder todo dinheiro
        if (state.money <= 0 && !this.eggs.murphy.unlocked) {
            this.unlock('murphy');
            this.showMurphyModal();
        }
        
        // Dylan Thomas - dia 23 à meia-noite
        if (state.day === 23 && state.hour === 0 && !this.eggs.dylan.unlocked) {
            this.unlock('dylan');
            this.showDylanModal();
        }
    },
    
    // Verificar condições no jogo 3D
    check3D(state) {
        // Gargantua - acumular 100% de energia
        if (state.energy >= state.maxEnergy && !this.eggs.gargantua.unlocked) {
            this.unlock('gargantua');
            this.showGargantuaModal();
        }
        
        // Buraco de minhoca - 5 construções
        if (state.buildings.length >= 5 && !this.eggs.wormhole.unlocked) {
            this.checkWormholePattern(state.buildings);
        }
    },
    
    checkWormholePattern(buildings) {
        // Verificar se formam um padrão circular aproximado
        if (buildings.length < 5) return;
        
        const centerX = buildings.reduce((sum, b) => sum + b.x, 0) / buildings.length;
        const centerZ = buildings.reduce((sum, b) => sum + b.z, 0) / buildings.length;
        
        // Verificar distâncias similares do centro
        const distances = buildings.map(b => 
            Math.sqrt((b.x - centerX) ** 2 + (b.z - centerZ) ** 2)
        );
        
        const avgDist = distances.reduce((a, b) => a + b, 0) / distances.length;
        const isCircular = distances.every(d => Math.abs(d - avgDist) < 2);
        
        if (isCircular) {
            this.unlock('wormhole');
            this.showWormholeModal();
        }
    },
    
    unlock(eggId) {
        if (this.eggs[eggId] && !this.eggs[eggId].unlocked) {
            this.eggs[eggId].unlocked = true;
            this.found.push(eggId);
            this.saveProgress();
            
            // Mostrar achievement
            this.showAchievement(this.eggs[eggId]);
        }
    },
    
    showAchievement(egg) {
        const popup = Utils.createElement('div', { classes: 'achievement-popup' });
        popup.innerHTML = `
            <span class="achievement-icon">🏆</span>
            <div class="achievement-info">
                <h4>Easter Egg Encontrado!</h4>
                <p>${egg.name}</p>
            </div>
        `;
        
        document.body.appendChild(popup);
        
        setTimeout(() => popup.classList.add('show'), 100);
        setTimeout(() => {
            popup.classList.remove('show');
            setTimeout(() => popup.remove(), 500);
        }, 4000);
    },
    
    // Modais específicos de cada easter egg
    showModal(content) {
        const modal = document.getElementById('easter-modal');
        const contentEl = document.getElementById('easter-content');
        
        contentEl.innerHTML = content;
        modal.classList.remove('hidden');
        
        // Fechar ao clicar fora ou no X
        modal.querySelector('.modal-close').onclick = () => {
            modal.classList.add('hidden');
        };
        
        modal.onclick = (e) => {
            if (e.target === modal) {
                modal.classList.add('hidden');
            }
        };
    },
    
    showMorseModal() {
        this.showModal(`
            <h2>Mensagem Interceptada</h2>
            <p>Você decifrou a mensagem em código Morse...</p>
            <div class="morse-code">... - .- -.--</div>
            <p class="decoded">"STAY"</p>
            <p>Uma mensagem através do tempo. O amor é a única coisa que transcende tempo e espaço.</p>
        `);
    },
    
    showWormholeModal() {
        this.showModal(`
            <h2>Anomalia Detectada</h2>
            <div class="wormhole-animation"></div>
            <p>Um buraco de minhoca se abriu no centro da sua fazenda!</p>
            <p>"Não estamos aqui para salvar o mundo. Estamos aqui para encontrar um novo."</p>
        `);
    },
    
    showDylanModal() {
        this.showModal(`
            <h2>Do Not Go Gentle Into That Good Night</h2>
            <div class="poem">
                <p>"Não vá gentilmente naquela boa noite,</p>
                <p>A velhice deveria arder e delirar ao fim do dia;</p>
                <p>Enfureça-se, enfureça-se contra a morte da luz.</p>
                <p><br></p>
                <p>Embora os sábios no final saibam que a escuridão está certa,</p>
                <p>Porque suas palavras não bifurcaram nenhum relâmpago, eles</p>
                <p>Não vão gentilmente naquela boa noite."</p>
                <p style="text-align: right; margin-top: 20px;">- Dylan Thomas</p>
            </div>
        `);
    },
    
    showTesseractEffect() {
        this.showModal(`
            <h2>Tesseract</h2>
            <p>Você encontrou a quinta dimensão!</p>
            <p>Aqui, o tempo é uma dimensão física. Você pode ver todos os momentos simultaneamente.</p>
            <p>"Eles não nos mandaram para cá para mudar o passado."</p>
            <div style="margin-top: 20px;">
                <canvas id="tesseract-canvas" width="300" height="300"></canvas>
            </div>
        `);
        
        // Desenhar tesseract animado
        setTimeout(() => this.drawTesseract(), 100);
    },
    
    drawTesseract() {
        const canvas = document.getElementById('tesseract-canvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const size = 80;
        let angle = 0;
        
        const animate = () => {
            ctx.fillStyle = 'rgba(26, 26, 46, 0.1)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.strokeStyle = '#00ffff';
            ctx.lineWidth = 1;
            
            // Cubo interno
            const innerSize = size * 0.5;
            const s1 = Math.sin(angle) * 20;
            const c1 = Math.cos(angle) * 20;
            
            // Cubo externo
            this.drawCube(ctx, centerX + s1, centerY + c1, size, angle);
            
            // Cubo interno
            ctx.strokeStyle = '#ff00ff';
            this.drawCube(ctx, centerX - s1 * 0.5, centerY - c1 * 0.5, innerSize, -angle);
            
            // Conexões
            ctx.strokeStyle = 'rgba(255, 215, 0, 0.3)';
            ctx.setLineDash([5, 5]);
            // ... linhas conectando os cubos
            ctx.setLineDash([]);
            
            angle += 0.02;
            requestAnimationFrame(animate);
        };
        
        animate();
    },
    
    drawCube(ctx, cx, cy, size, angle) {
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        
        // 8 vértices de um cubo
        const vertices = [
            [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
            [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
        ];
        
        // Rotacionar e projetar
        const projected = vertices.map(([x, y, z]) => {
            // Rotação Y
            const rx = x * cos - z * sin;
            const rz = x * sin + z * cos;
            // Rotação X
            const ry = y * Math.cos(angle * 0.7) - rz * Math.sin(angle * 0.7);
            const rz2 = y * Math.sin(angle * 0.7) + rz * Math.cos(angle * 0.7);
            
            // Projeção perspectiva simples
            const scale = 2 / (3 + rz2);
            return [cx + rx * size * scale, cy + ry * size * scale];
        });
        
        // Desenhar arestas
        const edges = [
            [0, 1], [1, 2], [2, 3], [3, 0],
            [4, 5], [5, 6], [6, 7], [7, 4],
            [0, 4], [1, 5], [2, 6], [3, 7]
        ];
        
        edges.forEach(([i, j]) => {
            ctx.beginPath();
            ctx.moveTo(projected[i][0], projected[i][1]);
            ctx.lineTo(projected[j][0], projected[j][1]);
            ctx.stroke();
        });
    },
    
    showMurphyModal() {
        this.showModal(`
            <h2>Lei de Murphy</h2>
            <p>"Qualquer coisa que pode dar errado, dará errado."</p>
            <p>Você perdeu tudo... mas às vezes, perder é o começo de algo novo.</p>
            <p>"Nós costumávamos olhar para o céu e nos perguntar sobre nosso lugar nas estrelas. Agora olhamos para baixo e nos preocupamos com nosso lugar na terra."</p>
            <p style="margin-top: 20px; color: #00ff88;">+500 Moedas de bônus pela perseverança!</p>
        `);
        
        // Dar bônus
        if (window.Game2D && window.Game2D.state) {
            window.Game2D.state.money += 500;
            window.Game2D.updateUI();
        }
        if (window.Game3D && window.Game3D.state) {
            window.Game3D.state.money += 500;
            window.Game3D.updateUI();
        }
    },
    
    showGargantuaModal() {
        this.showModal(`
            <h2>Gargantua</h2>
            <div class="wormhole-animation" style="background: radial-gradient(circle at center, #000 0%, #1a0033 20%, #330000 40%, #660000 60%, #000 100%);"></div>
            <p>Você gerou energia suficiente para simular um buraco negro!</p>
            <p>"O amor é a única coisa que podemos perceber que transcende as dimensões de tempo e espaço."</p>
        `);
    },
    
    // Relógio com dilatação temporal (aparece aleatoriamente)
    showTimeDilationClock() {
        const clock = Utils.createElement('div', { classes: 'time-dilation-clock' });
        clock.innerHTML = `
            <div class="dilation-clock">
                <div class="clock-hand hour"></div>
                <div class="clock-hand minute"></div>
            </div>
            <p style="text-align: center; margin-top: 10px; font-size: 0.8rem; color: #ffd700;">
                1 hora aqui = 7 anos na Terra
            </p>
        `;
        
        clock.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background: rgba(0, 0, 0, 0.9);
            border: 1px solid #ffd700;
            border-radius: 10px;
            padding: 20px;
            z-index: 100;
        `;
        
        document.body.appendChild(clock);
        
        setTimeout(() => {
            clock.style.opacity = '0';
            clock.style.transition = 'opacity 1s ease';
            setTimeout(() => clock.remove(), 1000);
        }, 10000);
    }
};

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    EasterEggs.init();
    
    // Chance de mostrar relógio de dilatação
    setInterval(() => {
        if (Math.random() < 0.05) {
            EasterEggs.showTimeDilationClock();
        }
    }, 120000);
});

window.EasterEggs = EasterEggs;
