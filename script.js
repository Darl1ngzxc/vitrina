const drugs = [
    { name: 'терафлю', image: 'препараты/терафлю.png', width: 180, height: 187, correctZone: 'От температуры' },
    { name: 'аквалор', image: 'препараты/аквалор.png', width: 97, height: 279, correctZone: 'Изделия медицинского назначения' },
    { name: 'ангидак', image: 'препараты/ангидак.png', width: 146, height: 225, correctZone: 'Средства для лечения горла' },
    { name: 'арбидол', image: 'препараты/арбидол.png', width: 196, height: 186, correctZone: 'Противовирусные' },
    { name: 'африн', image: 'препараты/африн.png', width: 125, height: 279, correctZone: 'витрина' },
    { name: 'виброцил', image: 'препараты/виброцил.png', width: 109, height: 270, correctZone: 'Противоаллергическое' },
    { name: 'виферон', image: 'препараты/виферон.png', width: 213, height: 58, correctZone: 'Холодильник' },
    { name: 'акваморе', image: 'препараты/акваморе.png', width: 75, height: 275, correctZone: 'Изделия медицинского назначения' },
    { name: 'гриппферон', image: 'препараты/гриппферон.png', width: 73, height: 282, correctZone: 'Холодильник' },
    { name: 'доктормом', image: 'препараты/доктормом.png', width: 249, height: 203, correctZone: 'Средства для лечения горла' },
    { name: 'звездочка', image: 'препараты/звездочка.png', width: 39, height: 120, correctZone: 'Изделия медицинского назначения' },
    { name: 'изофра', image: 'препараты/изофра.png', width: 107, height: 288, correctZone: 'Рецептурные препараты' },
    { name: 'кисель', image: 'препараты/кисель.png', width: 165, height: 244, correctZone: 'БАД' },
    { name: 'ксилокт', image: 'препараты/ксилокт.png', width: 82, height: 282, correctZone: 'витрина' },
    { name: 'микфетин', image: 'препараты/микфетин.png', width: 96, height: 276, correctZone: 'витрина' },
    { name: 'назик', image: 'препараты/назик.png', width: 147, height: 283, correctZone: 'витрина' },
    { name: 'оксифрин', image: 'препараты/оксифрин.png', width: 74, height: 215, correctZone: 'витрина' },
    { name: 'пиносолмазь', image: 'препараты/пиносолмазь.png', width: 89, height: 292, correctZone: 'Мази от насморка' },
    { name: 'пиносолспрей', image: 'препараты/пиносолспрей.png', width: 79, height: 286, correctZone: 'витрина' },
    { name: 'ранкофрино', image: 'препараты/ранкофрино.png', width: 90, height: 286, correctZone: 'витрина' },
    { name: 'риностоп', image: 'препараты/риностоп.png', width: 85, height: 286, correctZone: 'витрина' },
    { name: 'санорин', image: 'препараты/санорин.png', width: 88, height: 270, correctZone: 'витрина' },
    { name: 'синупрет', image: 'препараты/синупрет.png', width: 107, height: 292, correctZone: 'Внутреннего применения' },
    { name: 'тантумверде', image: 'препараты/тантумверде.png', width: 150, height: 200, correctZone: 'Средства для лечения горла' },
    { name: 'трамицент', image: 'препараты/трамицент.png', width: 75, height: 276, correctZone: 'Рецептурные препараты' },
    { name: 'треквион', image: 'препараты/треквион.png', width: 252, height: 166, correctZone: 'Противовирусные' },
    { name: 'туя', image: 'препараты/туя.png', width: 105, height: 178, correctZone: 'Мази от насморка' },
    { name: 'умифеновир', image: 'препараты/умифеновир.png', width: 173, height: 132, correctZone: 'Противовирусные' },
    { name: 'эваменол', image: 'препараты/эваменол.png', width: 300, height: 65, correctZone: 'Мази от насморка' }
];

let currentDrugIndex = 0;
let score = 0;
let draggedElement = null;

const instructionScreen = document.getElementById('instruction-screen');
const gameScreen = document.getElementById('game-screen');
const resultScreen = document.getElementById('result-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const currentDrugContainer = document.getElementById('current-drug');
const resultText = document.getElementById('result-text');
const showcase = document.getElementById('showcase');
const showcaseItems = document.getElementById('showcase-items');
const zones = document.querySelectorAll('.zone');

startBtn.addEventListener('click', startGame);
restartBtn.addEventListener('click', resetGame);

function startGame() {
    instructionScreen.classList.remove('active');
    gameScreen.classList.add('active');
    loadNextDrug();
}

function loadNextDrug() {
    if (currentDrugIndex >= drugs.length) {
        currentDrugContainer.innerHTML = '';
        if (Array.from(showcaseItems.children).some(card => card.draggable)) {
            currentDrugContainer.textContent = 'Переложите товары, ошибочно оставленные на витрине, в нужные коробки.';
            return;
        }
        showResults();
        return;
    }

    const drug = drugs[currentDrugIndex];
    const card = createDrugCard(drug);
    currentDrugContainer.innerHTML = '';
    currentDrugContainer.appendChild(card);
}

function createDrugCard(drug) {
    const card = document.createElement('div');
    card.className = 'drug-card';
    card.draggable = true;
    card.dataset.drugName = drug.name;

    const img = document.createElement('img');
    img.src = drug.image;
    img.alt = drug.name;
    img.style.width = drug.width + 'px';
    img.style.height = drug.height + 'px';
    img.draggable = false;

    card.appendChild(img);

    card.addEventListener('dragstart', handleDragStart);
    card.addEventListener('dragend', handleDragEnd);

    return card;
}

function handleDragStart(e) {
    draggedElement = e.currentTarget;
    e.currentTarget.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', e.currentTarget.innerHTML);
}

function handleDragEnd(e) {
    e.currentTarget.classList.remove('dragging');
    draggedElement = null;
}

zones.forEach(zone => {
    zone.addEventListener('dragover', handleDragOver);
    zone.addEventListener('dragleave', handleDragLeave);
    zone.addEventListener('drop', handleDrop);
});

showcase.addEventListener('dragover', handleDragOver);
showcase.addEventListener('dragleave', handleDragLeave);
showcase.addEventListener('drop', handleDropShowcase);

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    e.currentTarget.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    const zone = e.currentTarget;
    zone.classList.remove('drag-over');

    if (!draggedElement) return;

    const drugName = draggedElement.dataset.drugName;
    const drug = drugs.find(d => d.name === drugName);
    const zoneName = zone.dataset.zone;

    const isCorrect = drug.correctZone === zoneName;
    const fromShowcase = draggedElement.classList.contains('placed');

    if (isCorrect) {
        score++;
    }

    if (zoneName === 'витрина') {
        // Препарат размещён на витрине: витрина и сам препарат вспыхивают
        flashShowcase(draggedElement, isCorrect);
    } else {
        zone.classList.remove('correct', 'incorrect');
        zone.classList.add(isCorrect ? 'correct' : 'incorrect');

        setTimeout(() => {
            zone.classList.remove('correct', 'incorrect');
        }, 1000);
    }

    if (!fromShowcase || isCorrect) draggedElement.remove();
    draggedElement = null;

    if (fromShowcase) {
        if (currentDrugIndex >= drugs.length) loadNextDrug();
        return;
    }

    currentDrugIndex++;
    setTimeout(loadNextDrug, 1000);
}

function handleDropShowcase(e) {
    // Не перехватываем сброс, если он пришёл от зоны витрины (она сама обрабатывает drop)
    if (e.target.closest('.zone')) return;

    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.classList.remove('drag-over');

    if (!draggedElement) return;
    if (draggedElement.classList.contains('placed')) return;

    const card = draggedElement;
    const drugName = card.dataset.drugName;
    const drug = drugs.find(d => d.name === drugName);

    const isCorrect = drug.correctZone === 'витрина';

    if (isCorrect) {
        score++;
    }

    const clonedCard = createDrugCard(drug);

    const img = clonedCard.querySelector('img');
    const originalWidth = parseInt(img.style.width);
    const originalHeight = parseInt(img.style.height);
    img.style.width = (originalWidth / 4) + 'px';
    img.style.height = (originalHeight / 4) + 'px';

    showcaseItems.appendChild(clonedCard);
    flashShowcase(clonedCard, isCorrect);

    draggedElement.remove();
    draggedElement = null;

    currentDrugIndex++;
    setTimeout(loadNextDrug, 1000);
}

function flashShowcase(card, isCorrect) {
    if (!card) return;

    card.draggable = !isCorrect;
    card.classList.add('placed');
    card.classList.add(isCorrect ? 'flash-correct' : 'flash-incorrect');

    setTimeout(() => {
        card.classList.remove('flash-correct', 'flash-incorrect');
    }, 1000);
}

function showResults() {
    gameScreen.classList.remove('active');
    resultScreen.classList.add('active');
    const totalScore = score + 1;
    resultText.textContent = `Вы набрали ${totalScore} из 30 баллов`;
}

function resetGame() {
    currentDrugIndex = 0;
    score = 0;
    showcaseItems.innerHTML = '';
    resultScreen.classList.remove('active');
    instructionScreen.classList.add('active');
}
