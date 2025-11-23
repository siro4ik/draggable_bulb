// Инициализация темы
document.documentElement.dataset.theme = 'dark';

// Аудио для клика
const AUDIO = {
    CLICK: new Audio('https://assets.codepen.io/605876/click.mp3'),
};

// Элементы DOM
const FORM = document.querySelector('.theme-toggle');
const TOGGLE = FORM.querySelector('button');
const CORDS = document.querySelectorAll('.toggle-scene__cord');
const HIT = document.querySelector('.grab-handle');
const DUMMY = document.querySelector('.toggle-scene__dummy-cord');
const DUMMY_CORD = document.querySelector('.toggle-scene__dummy-cord line');
const PROXY = document.createElement('div');

// Начальные позиции
const ENDX = DUMMY_CORD.getAttribute('x2');
const ENDY = DUMMY_CORD.getAttribute('y2');

// Сброс позиции
const RESET = () => {
    gsap.set(PROXY, {
        x: ENDX,
        y: ENDY,
    });
};

RESET();

// Переключение темы
const toggleTheme = () => {
    AUDIO.CLICK.play();
    const isLightTheme = TOGGLE.matches('[aria-pressed=false]');
    TOGGLE.setAttribute('aria-pressed', isLightTheme);
    document.documentElement.dataset.theme = isLightTheme ? 'light' : 'dark';
};

// Обработчик отправки формы
FORM.addEventListener('submit', (event) => {
    event.preventDefault();
    toggleTheme();
});

// Анимация шнура
const CORD_TL = gsap.timeline({
    paused: true,
    onStart: () => {
        toggleTheme();
        gsap.set([DUMMY, HIT], { display: 'none' });
        gsap.set(CORDS[0], { display: 'block' });
    },
    onComplete: () => {
        gsap.set([DUMMY, HIT], { display: 'block' });
        gsap.set(CORDS[0], { display: 'none' });
        RESET();
    },
});

// Добавление анимации для каждого шнура
for (let i = 1; i < CORDS.length; i++) {
    CORD_TL.add(
        gsap.to(CORDS[0], {
            morphSVG: CORDS[i],
            duration: 0.1,
            repeat: 1,
            yoyo: true,
        })
    );
}

// Перетаскивание
let startX, startY;

Draggable.create(PROXY, {
    trigger: HIT,
    type: 'x,y',
    onPress: (e) => {
        startX = e.x;
        startY = e.y;
    },
    onDragStart: () => {
        document.documentElement.style.cursor = 'grabbing';
    },
    onDrag: function () {
        // Масштабирование координат
        const ratio = 1 / ((FORM.offsetWidth * 0.65) / 134);
        gsap.set(DUMMY_CORD, {
            attr: {
                x2: this.startX + (this.x - this.startX) * ratio,
                y2: this.startY + (this.y - this.startY) * ratio,
            },
        });
    },
    onRelease: (e) => {
        const DISTX = Math.abs(e.x - startX);
        const DISTY = Math.abs(e.y - startY);
        const TRAVELLED = Math.sqrt(DISTX * DISTX + DISTY * DISTY);
        document.documentElement.style.cursor = 'unset';
        
        gsap.to(DUMMY_CORD, {
            attr: { x2: ENDX, y2: ENDY },
            duration: 0.1,
            onComplete: () => {
                if (TRAVELLED > 50) {
                    CORD_TL.restart();
                } else {
                    RESET();
                }
            },
        });
    },
});