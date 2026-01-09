const gameArea = document.getElementById('game-area');
const infoBar = document.getElementById('info-bar');
const restartButton = document.getElementById('restart-button');
const gameWidth = gameArea.clientWidth;
const gameHeight = gameArea.clientHeight;

// ИНКАПСУЛЯЦИЯ и НАСЛЕДОВАНИЕ: Базовый класс 
 
class GameObject {
    constructor(x, y, className) {
        this.x = x;
        this.y = y;
        this.width = 50;
        this.height = 80;
        
        this.element = document.createElement('div');
        this.element.className = 'car ' + className;
        gameArea.appendChild(this.element);
        
        this.render();
    }

    // Обновление позиции элемента
    render() {
        this.element.style.left = `${this.x}px`;
        this.element.style.top = `${this.y}px`;
    }

    // Проверки столкновения 
    isColliding(other) {
        return (
            this.x < other.x + other.width &&
            this.x + this.width > other.x &&
            this.y < other.y + other.height &&
            this.y + this.height > other.y
        );
    }

    // Удаление из игры
    destroy() {
        this.element.remove();
    }

    // ПОЛИМОРФИЗМ
    update() {
        this.render(); 
        return false; 
    }
}

// НАСЛЕДУЕМЫЙ КЛАСС: PlayerCar (Игрок)
class PlayerCar extends GameObject {
    constructor(gameInstance) {
        super(gameWidth / 2 - 25, gameHeight - 110, 'player-car');
        this.game = gameInstance;
        this.speed = 15; 
    }

    // Метод перемещения влево/вправо
    move(key) {
        if (this.game.isGameOver) return;

        if (key === 'ArrowLeft') {
            this.x = Math.max(0, this.x - this.speed);
        } else if (key === 'ArrowRight') {
            this.x = Math.min(gameWidth - this.width, this.x + this.speed);
        }
        this.render();
    }
    
    // ПОЛИМОРФИЗМ (Переопределение для игрока)
    update() {
        super.render();
        return false; 
    }
}

// НАСЛЕДУЕМЫЙ КЛАСС: NPCCar (Препятствие)
class NPCCar extends GameObject {
    constructor() {
        const randomX = Math.random() * (gameWidth - 50);
        super(randomX, -100, 'npc-car');
        this.speed = 4 + Math.random() * 5; 
    }

    // ПОЛИМОРФИЗМ (Переопределение для препятствия)
    update() {
        this.y += this.speed;
        super.render();
        return this.y > gameHeight;
    }
}

//  УПРАВЛЯЮЩИЙ КЛАСС: Game 
class Game {
    constructor() {
        this.isGameOver = false;
        this.score = 0;
        this.enemies = [];
        this.spawnIntervalId = null;

        restartButton.addEventListener('click', () => this.restart());

        this.handleInput = this.handleInput.bind(this);
        document.addEventListener('keydown', this.handleInput);

        this.start();
    }

    handleInput(e) {
        if (this.isGameOver) return;

        if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.preventDefault(); 
            this.player.move(e.key);
        }
    }

    // Запуск или перезапуск игры
    start() {
        this.isGameOver = false;
        this.score = 0;
        this.enemies = [];
        
        // Очищаем игровое поле
        gameArea.querySelectorAll('.car').forEach(car => car.remove());
        restartButton.style.display = 'none';
        gameArea.style.borderColor = '#3498db';
        this.updateUI();

        this.player = new PlayerCar(this);

        this.spawnIntervalId = setInterval(() => this.spawnEnemy(), 1200);

        this.loop();
    }

    spawnEnemy() {
        if (!this.isGameOver) {
            this.enemies.push(new NPCCar());
        }
    }

    restart() {
        clearInterval(this.spawnIntervalId);
        this.start();
    }

    gameOver() {
        this.isGameOver = true;
        clearInterval(this.spawnIntervalId);
        
        gameArea.style.borderColor = '#e74c3c';
        restartButton.style.display = 'block';
        infoBar.textContent = `АВАРИЯ! ОЧКИ: ${this.score}`;
    }

    updateUI() {
        infoBar.textContent = `Очки: ${this.score}`;
    }

    // Главный цикл игры
    loop = () => {
        if (this.isGameOver) return;

        this.enemies = this.enemies.filter(enemy => {
            // Демонстрация ПОЛИМОРФИЗМА
            const isOutOfScreen = enemy.update();

            if (this.player.isColliding(enemy)) {
                this.gameOver();
                return true;
            }

            if (isOutOfScreen) {
                enemy.destroy();
                this.score += 10;
                this.updateUI();
                return false;
            }

            return true;
        });

        requestAnimationFrame(this.loop);
    }
}

const myRacingGame = new Game();