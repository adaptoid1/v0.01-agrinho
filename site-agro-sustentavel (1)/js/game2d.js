// === GAME2D.JS - Jogo de Fazenda Tradicional (Canvas 2D) ===

const Game2D = {
    canvas: null,
    ctx: null,
    isRunning: false,
    animationId: null,
    
    // Estado do jogo
    state: {
        money: 1000,
        day: 1,
        hour: 6,
        minute: 0,
        season: 'spring',
        weather: 'sunny',
        selectedTool: 'hoe',
        selectedSeed: 'wheat',
        inventory: {},
        plots: [],
        animals: [],
        missions: []
    },
    
    // Configurações
    config: {
        gridSize: 64,
        plotsX: 8,
        plotsY: 6,
        offsetX: 50,
        offsetY: 80,
        timeSpeed: 1000, // ms por minuto do jogo
        dayLength: 24 * 60 // minutos
    },
    
    // Dados das culturas
    crops: {
        wheat: { name: 'Trigo', emoji: '🌾', growTime: 4, price: 10, sellPrice: 25, stages: ['🌱', '🌿', '🌾', '🌾'] },
        corn: { name: 'Milho', emoji: '🌽', growTime: 6, price: 15, sellPrice: 40, stages: ['🌱', '🌿', '🌽', '🌽'] },
        tomato: { name: 'Tomate', emoji: '🍅', growTime: 5, price: 20, sellPrice: 50, stages: ['🌱', '🌿', '🍅', '🍅'] },
        carrot: { name: 'Cenoura', emoji: '🥕', growTime: 3, price: 12, sellPrice: 30, stages: ['🌱', '🌿', '🥕', '🥕'] }
    },
    
    // Clima
    weathers: {
        sunny: { emoji: '☀️', name: 'Ensolarado', waterBonus: 0, growthBonus: 1 },
        cloudy: { emoji: '☁️', name: 'Nublado', waterBonus: 0, growthBonus: 0.8 },
        rainy: { emoji: '🌧️', name: 'Chuvoso', waterBonus: 1, growthBonus: 1.2 },
        stormy: { emoji: '⛈️', name: 'Tempestade', waterBonus: 1, growthBonus: 0.5, damage: 0.1 }
    },
    
    // Estações
    seasons: {
        spring: { emoji: '🌸', name: 'Primavera', crops: ['wheat', 'carrot'] },
        summer: { emoji: '☀️', name: 'Verão', crops: ['corn', 'tomato'] },
        fall: { emoji: '🍂', name: 'Outono', crops: ['wheat', 'carrot', 'corn'] },
        winter: { emoji: '❄️', name: 'Inverno', crops: [] }
    },
    
    init() {
        // Apenas prepara referências, não inicializa completamente
        // O canvas será configurado quando start() for chamado
    },
    
    resize() {
        if (!this.canvas) {
            this.canvas = document.getElementById('game2d-canvas');
        }
        if (!this.canvas || !this.canvas.parentElement) return;
        
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth || 800;
        this.canvas.height = container.clientHeight || 600;
        
        if (this.isRunning) {
            this.render();
        }
    },
    
    setupPlots() {
        this.state.plots = [];
        for (let y = 0; y < this.config.plotsY; y++) {
            for (let x = 0; x < this.config.plotsX; x++) {
                this.state.plots.push({
                    x: x,
                    y: y,
                    state: 'empty', // empty, tilled, planted, watered, growing, ready
                    crop: null,
                    growthStage: 0,
                    watered: false,
                    dayPlanted: 0
                });
            }
        }
    },
    
    setupEventListeners() {
        // Clique no canvas
        this.canvas.addEventListener('click', (e) => this.handleClick(e));
        
        // Ferramentas
        document.querySelectorAll('#tools-2d .tool-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('#tools-2d .tool-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.state.selectedTool = btn.dataset.tool;
                document.getElementById('game2d-screen').dataset.tool = btn.dataset.tool;
            });
        });
        
        // Sementes
        document.querySelectorAll('#seeds-shop .seed-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const seed = btn.dataset.seed;
                const price = parseInt(btn.dataset.price);
                
                if (this.state.money >= price) {
                    this.state.money -= price;
                    this.state.inventory[seed] = (this.state.inventory[seed] || 0) + 1;
                    this.state.selectedSeed = seed;
                    this.updateUI();
                    this.showNotification(`Comprou sementes de ${this.crops[seed].name}!`, 'success');
                } else {
                    this.showNotification('Agricoins insuficientes!', 'error');
                }
            });
        });
    },
    
    handleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // Calcular qual plot foi clicado
        const plotX = Math.floor((x - this.config.offsetX) / this.config.gridSize);
        const plotY = Math.floor((y - this.config.offsetY) / this.config.gridSize);
        
        if (plotX >= 0 && plotX < this.config.plotsX && plotY >= 0 && plotY < this.config.plotsY) {
            const plotIndex = plotY * this.config.plotsX + plotX;
            this.interactWithPlot(plotIndex);
        }
    },
    
    interactWithPlot(index) {
        const plot = this.state.plots[index];
        const tool = this.state.selectedTool;
        
        switch (tool) {
            case 'hoe':
                if (plot.state === 'empty') {
                    plot.state = 'tilled';
                    this.showNotification('Terra preparada!', 'success');
                }
                break;
                
            case 'seed':
                if (plot.state === 'tilled' && this.state.inventory[this.state.selectedSeed] > 0) {
                    plot.state = 'planted';
                    plot.crop = this.state.selectedSeed;
                    plot.growthStage = 0;
                    plot.dayPlanted = this.state.day;
                    this.state.inventory[this.state.selectedSeed]--;
                    this.showNotification(`Plantou ${this.crops[this.state.selectedSeed].name}!`, 'success');
                } else if (plot.state !== 'tilled') {
                    this.showNotification('Prepare a terra primeiro!', 'error');
                } else {
                    this.showNotification('Sem sementes!', 'error');
                }
                break;
                
            case 'water':
                if (plot.state === 'planted' || plot.state === 'growing') {
                    if (!plot.watered) {
                        plot.watered = true;
                        this.showNotification('Planta regada!', 'success');
                    }
                }
                break;
                
            case 'harvest':
                if (plot.state === 'ready') {
                    const crop = this.crops[plot.crop];
                    this.state.money += crop.sellPrice;
                    this.showNotification(`+${crop.sellPrice} Agricoins!`, 'coins');
                    
                    // Reset plot
                    plot.state = 'tilled';
                    plot.crop = null;
                    plot.growthStage = 0;
                    plot.watered = false;
                    
                    this.updateUI();
                }
                break;
        }
        
        this.render();
    },
    
    update() {
        // Atualizar tempo
        this.state.minute += 10;
        if (this.state.minute >= 60) {
            this.state.minute = 0;
            this.state.hour++;
            
            if (this.state.hour >= 24) {
                this.state.hour = 6;
                this.newDay();
            }
        }
        
        // Atualizar clima aleatoriamente
        if (Math.random() < 0.01) {
            this.changeWeather();
        }
        
        // Regar automaticamente se chovendo
        if (this.state.weather === 'rainy' || this.state.weather === 'stormy') {
            this.state.plots.forEach(plot => {
                if (plot.state === 'planted' || plot.state === 'growing') {
                    plot.watered = true;
                }
            });
        }
        
        this.updateUI();
    },
    
    newDay() {
        this.state.day++;
        
        // Atualizar crescimento das plantas
        this.state.plots.forEach(plot => {
            if ((plot.state === 'planted' || plot.state === 'growing') && plot.watered) {
                const crop = this.crops[plot.crop];
                plot.growthStage++;
                plot.state = 'growing';
                
                if (plot.growthStage >= crop.growTime) {
                    plot.state = 'ready';
                }
            }
            
            // Reset água
            plot.watered = false;
        });
        
        // Mudar estação a cada 7 dias
        if (this.state.day % 7 === 0) {
            this.changeSeason();
        }
        
        // Dano de tempestade
        if (this.state.weather === 'stormy') {
            this.state.plots.forEach(plot => {
                if (Math.random() < 0.1 && plot.crop) {
                    plot.state = 'tilled';
                    plot.crop = null;
                    plot.growthStage = 0;
                }
            });
        }
        
        this.showNotification(`Dia ${this.state.day}`, 'success');
        this.saveGame();
    },
    
    changeWeather() {
        const weathers = Object.keys(this.weathers);
        this.state.weather = Utils.randomItem(weathers);
        this.updateUI();
    },
    
    changeSeason() {
        const seasonOrder = ['spring', 'summer', 'fall', 'winter'];
        const currentIndex = seasonOrder.indexOf(this.state.season);
        this.state.season = seasonOrder[(currentIndex + 1) % 4];
        this.showNotification(`Nova estação: ${this.seasons[this.state.season].name}!`, 'success');
    },
    
    render() {
        if (!this.ctx) return;
        
        const ctx = this.ctx;
        const { gridSize, offsetX, offsetY } = this.config;
        
        // Limpar canvas
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Desenhar céu
        const gradient = ctx.createLinearGradient(0, 0, 0, this.canvas.height * 0.6);
        if (this.state.hour >= 6 && this.state.hour < 18) {
            gradient.addColorStop(0, '#87CEEB');
            gradient.addColorStop(1, '#E0F6FF');
        } else {
            gradient.addColorStop(0, '#1a1a2e');
            gradient.addColorStop(1, '#16213e');
        }
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height * 0.6);
        
        // Desenhar grama
        ctx.fillStyle = '#228B22';
        ctx.fillRect(0, this.canvas.height * 0.6, this.canvas.width, this.canvas.height * 0.4);
        
        // Desenhar plots
        this.state.plots.forEach((plot, index) => {
            const x = offsetX + plot.x * gridSize;
            const y = offsetY + plot.y * gridSize;
            
            // Fundo do plot
            switch (plot.state) {
                case 'empty':
                    ctx.fillStyle = '#8B4513';
                    break;
                case 'tilled':
                    ctx.fillStyle = '#654321';
                    break;
                case 'watered':
                case 'planted':
                case 'growing':
                case 'ready':
                    ctx.fillStyle = plot.watered ? '#3d2914' : '#654321';
                    break;
            }
            
            ctx.fillRect(x, y, gridSize - 2, gridSize - 2);
            
            // Borda
            ctx.strokeStyle = '#2F1810';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, gridSize - 2, gridSize - 2);
            
            // Desenhar planta
            if (plot.crop) {
                const crop = this.crops[plot.crop];
                const stageIndex = Math.min(plot.growthStage, crop.stages.length - 1);
                const emoji = plot.state === 'ready' ? crop.emoji : crop.stages[stageIndex];
                
                ctx.font = '32px Arial';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(emoji, x + gridSize / 2, y + gridSize / 2);
            }
            
            // Indicador de água
            if (plot.watered && (plot.state === 'planted' || plot.state === 'growing')) {
                ctx.fillStyle = 'rgba(0, 150, 255, 0.3)';
                ctx.fillRect(x, y, gridSize - 2, gridSize - 2);
            }
        });
        
        // Desenhar efeito de chuva
        if (this.state.weather === 'rainy' || this.state.weather === 'stormy') {
            ctx.strokeStyle = 'rgba(150, 200, 255, 0.5)';
            ctx.lineWidth = 1;
            for (let i = 0; i < 100; i++) {
                const rx = Math.random() * this.canvas.width;
                const ry = Math.random() * this.canvas.height;
                ctx.beginPath();
                ctx.moveTo(rx, ry);
                ctx.lineTo(rx - 5, ry + 20);
                ctx.stroke();
            }
        }
    },
    
    updateUI() {
        // Dinheiro
        const moneyEl = document.getElementById('agricoins');
        if (moneyEl) moneyEl.textContent = Utils.formatNumber(this.state.money);
        
        // Tempo
        const timeEl = document.getElementById('time-2d');
        if (timeEl) {
            const timeText = timeEl.querySelector('.time-text');
            if (timeText) {
                timeText.textContent = `Dia ${this.state.day} - ${String(this.state.hour).padStart(2, '0')}:${String(this.state.minute).padStart(2, '0')}`;
            }
        }
        
        // Clima
        const weatherEl = document.getElementById('weather-2d');
        if (weatherEl) {
            const weather = this.weathers[this.state.weather];
            weatherEl.querySelector('.weather-icon').textContent = weather.emoji;
            weatherEl.querySelector('.weather-text').textContent = weather.name;
            weatherEl.dataset.weather = this.state.weather;
        }
        
        // Estação
        const seasonEl = document.getElementById('season-2d');
        if (seasonEl) {
            const season = this.seasons[this.state.season];
            seasonEl.querySelector('.season-icon').textContent = season.emoji;
            seasonEl.querySelector('.season-text').textContent = season.name;
            seasonEl.dataset.season = this.state.season;
        }
        
        // Inventário
        this.updateInventory();
    },
    
    updateInventory() {
        const inventoryEl = document.getElementById('inventory-2d');
        if (!inventoryEl) return;
        
        inventoryEl.innerHTML = '';
        
        Object.entries(this.state.inventory).forEach(([item, count]) => {
            if (count > 0) {
                const slot = Utils.createElement('div', { classes: 'inventory-slot' });
                const crop = this.crops[item];
                slot.innerHTML = `
                    <span>${crop.emoji}</span>
                    <span class="count">${count}</span>
                `;
                inventoryEl.appendChild(slot);
            }
        });
        
        // Preencher slots vazios
        const usedSlots = Object.values(this.state.inventory).filter(c => c > 0).length;
        for (let i = usedSlots; i < 8; i++) {
            inventoryEl.appendChild(Utils.createElement('div', { classes: 'inventory-slot' }));
        }
    },
    
    showNotification(message, type = 'success') {
        const notification = Utils.createElement('div', {
            classes: `action-notification ${type}`,
            text: message
        });
        
        notification.style.left = '50%';
        notification.style.top = '50%';
        notification.style.transform = 'translate(-50%, -50%)';
        
        document.querySelector('.game-area').appendChild(notification);
        
        setTimeout(() => notification.remove(), 1500);
    },
    
    saveGame() {
        Utils.storage.save('agrinho_2d_save', this.state);
        UI.showSaveIndicator();
    },
    
    loadGame() {
        const saved = Utils.storage.load('agrinho_2d_save');
        if (saved) {
            this.state = { ...this.state, ...saved };
        }
    },
    
    start() {
        const screen = document.getElementById('game2d-screen');
        if (!screen) return;
        
        screen.classList.add('active');
        screen.dataset.tool = 'hoe';
        
        // Garantir que o canvas existe
        this.canvas = document.getElementById('game2d-canvas');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        
        // Esperar o DOM atualizar antes de redimensionar
        requestAnimationFrame(() => {
            this.isRunning = true;
            this.resize();
            this.setupPlots();
            this.setupEventListeners();
            this.loadGame();
            this.render();
            this.updateUI();
            
            // Listener de redimensionamento
            window.addEventListener('resize', () => {
                if (this.isRunning) this.resize();
            });
            
            // Game loop
            this.gameLoop = setInterval(() => {
                this.update();
                this.render();
            }, this.config.timeSpeed);
            
            // Check for easter eggs
            if (typeof EasterEggs !== 'undefined') {
                EasterEggs.check2D(this.state);
            }
        });
    },
    
    stop() {
        this.isRunning = false;
        if (this.gameLoop) {
            clearInterval(this.gameLoop);
        }
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
};

window.Game2D = Game2D;
