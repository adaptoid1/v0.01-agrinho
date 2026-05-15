// === QUIZ.JS - Sistema de Quiz do Agrinho ===

const Quiz = {
    questions: [
        {
            question: "Qual é o principal benefício da rotação de culturas?",
            options: [
                "Deixa a terra mais bonita",
                "Melhora a fertilidade do solo e controla pragas",
                "Facilita a colheita mecânica",
                "Reduz o consumo de água"
            ],
            correct: 1
        },
        {
            question: "O que é agricultura sustentável?",
            options: [
                "Usar apenas máquinas antigas",
                "Plantar só em épocas específicas",
                "Produzir alimentos preservando o meio ambiente",
                "Cultivar apenas plantas nativas"
            ],
            correct: 2
        },
        {
            question: "Qual é a função da fotossíntese nas plantas?",
            options: [
                "Absorver água pelas raízes",
                "Transformar luz solar em alimento",
                "Proteger contra pragas",
                "Reprodução das plantas"
            ],
            correct: 1
        },
        {
            question: "O que são culturas de cobertura?",
            options: [
                "Plantas cultivadas em estufas",
                "Plantas usadas para proteger e melhorar o solo",
                "Culturas que crescem na sombra",
                "Plantas decorativas"
            ],
            correct: 1
        },
        {
            question: "Por que a água é importante para as plantas?",
            options: [
                "Apenas para limpar as folhas",
                "Para a fotossíntese e transporte de nutrientes",
                "Só para manter as raízes frescas",
                "Para afastar insetos"
            ],
            correct: 1
        },
        {
            question: "O que é compostagem?",
            options: [
                "Um tipo de fertilizante químico",
                "Processo de decomposição de matéria orgânica",
                "Método de irrigação",
                "Técnica de poda"
            ],
            correct: 1
        },
        {
            question: "Qual estação é geralmente melhor para plantar milho no Brasil?",
            options: [
                "Inverno",
                "Primavera/Verão",
                "Outono",
                "Qualquer época do ano"
            ],
            correct: 1
        },
        {
            question: "O que são polinizadores?",
            options: [
                "Máquinas agrícolas",
                "Animais que ajudam na reprodução das plantas",
                "Tipos de fertilizantes",
                "Pragas das plantações"
            ],
            correct: 1
        },
        {
            question: "Qual é a importância das abelhas na agricultura?",
            options: [
                "Produzir mel para venda",
                "Controlar pragas",
                "Polinizar as plantas, permitindo a produção de frutos",
                "Não têm importância agrícola"
            ],
            correct: 2
        },
        {
            question: "O que significa agricultura familiar?",
            options: [
                "Agricultura praticada apenas por famílias ricas",
                "Produção agrícola gerida principalmente pela família",
                "Plantar apenas para consumo próprio",
                "Usar técnicas tradicionais obrigatoriamente"
            ],
            correct: 1
        }
    ],
    
    currentQuestion: 0,
    score: 0,
    answered: false,
    
    init() {
        this.setupListeners();
    },
    
    setupListeners() {
        const startBtn = document.getElementById('quiz-start');
        const nextBtn = document.getElementById('quiz-next');
        const restartBtn = document.getElementById('quiz-restart');
        
        if (startBtn) {
            startBtn.addEventListener('click', () => this.start());
        }
        
        if (nextBtn) {
            nextBtn.addEventListener('click', () => this.nextQuestion());
        }
        
        if (restartBtn) {
            restartBtn.addEventListener('click', () => this.restart());
        }
    },
    
    start() {
        this.currentQuestion = 0;
        this.score = 0;
        this.answered = false;
        
        document.getElementById('quiz-start').classList.add('hidden');
        document.getElementById('quiz-result').classList.add('hidden');
        
        this.showQuestion();
    },
    
    showQuestion() {
        const q = this.questions[this.currentQuestion];
        const questionEl = document.getElementById('quiz-question');
        const optionsEl = document.getElementById('quiz-options');
        const currentEl = document.getElementById('quiz-current');
        
        questionEl.textContent = q.question;
        currentEl.textContent = this.currentQuestion + 1;
        
        optionsEl.innerHTML = '';
        
        q.options.forEach((option, index) => {
            const btn = document.createElement('button');
            btn.className = 'quiz-option';
            btn.textContent = option;
            btn.addEventListener('click', () => this.selectAnswer(index));
            optionsEl.appendChild(btn);
        });
        
        this.answered = false;
        document.getElementById('quiz-next').classList.add('hidden');
    },
    
    selectAnswer(index) {
        if (this.answered) return;
        
        this.answered = true;
        const q = this.questions[this.currentQuestion];
        const options = document.querySelectorAll('.quiz-option');
        
        options.forEach((opt, i) => {
            opt.disabled = true;
            if (i === q.correct) {
                opt.classList.add('correct');
            } else if (i === index) {
                opt.classList.add('wrong');
            }
        });
        
        if (index === q.correct) {
            this.score += 10;
            document.getElementById('quiz-score').textContent = this.score;
        }
        
        document.getElementById('quiz-next').classList.remove('hidden');
    },
    
    nextQuestion() {
        this.currentQuestion++;
        
        if (this.currentQuestion >= this.questions.length) {
            this.showResult();
        } else {
            this.showQuestion();
        }
    },
    
    showResult() {
        document.getElementById('quiz-question-container').style.display = 'none';
        document.getElementById('quiz-next').classList.add('hidden');
        document.getElementById('quiz-result').classList.remove('hidden');
        document.getElementById('final-score').textContent = this.score;
    },
    
    restart() {
        document.getElementById('quiz-question-container').style.display = 'block';
        this.start();
    }
};

// Inicializar quando DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    Quiz.init();
});

window.Quiz = Quiz;
