// === LORE.JS - História/Narrativa do jogo ===

const Lore = {
    currentChoice: null,
    
    stories: {
        blue: {
            title: 'O Legado da Terra',
            paragraphs: [
                'Por gerações, sua família cultivou estas terras com as próprias mãos.',
                'Seu avô costumava dizer: "A terra não mente. Cuide dela, e ela cuidará de você."',
                'Agora, a fazenda é sua. As mesmas técnicas ancestrais, o mesmo respeito pela natureza.',
                'O sol nasce, a chuva cai, as estações mudam. E você aprende a dançar com elas.',
                'Esta é a sua história. Uma história de paciência, trabalho e harmonia com a terra.'
            ]
        },
        red: {
            title: 'Revolução Verde 2.0',
            paragraphs: [
                'O ano é 2050. A agricultura tradicional não é mais suficiente para alimentar o mundo.',
                'Você foi escolhido para liderar o projeto "Nova Terra" - uma fazenda experimental que combina tecnologia de ponta com sustentabilidade.',
                'Painéis solares, turbinas eólicas, drones autônomos... As ferramentas do futuro estão em suas mãos.',
                'Mas lembre-se: a tecnologia é apenas uma ferramenta. O verdadeiro desafio é usá-la em harmonia com a natureza.',
                'O futuro da agricultura começa agora. E começa com você.'
            ]
        }
    },
    
    init() {
        this.setupListeners();
    },
    
    setupListeners() {
        const bluePill = document.getElementById('blue-pill');
        const redPill = document.getElementById('red-pill');
        const startBtn = document.getElementById('start-game-btn');
        
        if (bluePill) {
            bluePill.addEventListener('click', () => this.selectChoice('blue'));
        }
        
        if (redPill) {
            redPill.addEventListener('click', () => this.selectChoice('red'));
        }
        
        if (startBtn) {
            startBtn.addEventListener('click', () => this.startGame());
        }
    },
    
    async selectChoice(choice) {
        this.currentChoice = choice;
        
        // Animar pílula selecionada
        const pill = document.getElementById(`${choice}-pill`);
        pill.classList.add('selected');
        
        // Esperar efeito Matrix desaparecer
        await Matrix.fadeOut();
        
        // Mostrar tela de lore
        this.showLore(choice);
    },
    
    showLore(choice) {
        const matrixScreen = document.getElementById('matrix-screen');
        const loreScreen = document.getElementById('lore-screen');
        const loreContent = document.getElementById('lore-content');
        const startBtn = document.getElementById('start-game-btn');
        
        matrixScreen.classList.remove('active');
        loreScreen.classList.add('active');
        
        const story = this.stories[choice];
        
        // Adicionar classe de tema
        loreContent.className = `lore-content lore-${choice}`;
        
        // Construir HTML
        let html = `<h2>${story.title}</h2>`;
        story.paragraphs.forEach(p => {
            html += `<p>${p}</p>`;
        });
        
        loreContent.innerHTML = html;
        
        // Configurar botão
        startBtn.className = `start-button ${choice}-theme`;
        
        // Mostrar botão após animações
        setTimeout(() => {
            startBtn.classList.remove('hidden');
        }, 2000);
    },
    
    startGame() {
        const loreScreen = document.getElementById('lore-screen');
        
        // Fade out
        loreScreen.style.opacity = '0';
        loreScreen.style.transition = 'opacity 1s ease';
        
        setTimeout(() => {
            loreScreen.classList.remove('active');
            loreScreen.style.opacity = '';
            loreScreen.style.transition = '';
            
            // Iniciar jogo baseado na escolha
            if (this.currentChoice === 'blue') {
                Game2D.start();
            } else {
                Game3D.start();
            }
        }, 1000);
    }
};

// Inicializar quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    Lore.init();
});

window.Lore = Lore;
