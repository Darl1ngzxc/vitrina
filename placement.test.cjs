const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function element() {
    const classes = new Set();
    return {
        classList: {
            add: (...names) => names.forEach(name => classes.add(name)),
            remove: (...names) => names.forEach(name => classes.delete(name)),
            contains: name => classes.has(name),
        },
        dataset: {},
        style: {},
        children: [],
        listeners: {},
        addEventListener(name, callback) { this.listeners[name] = callback; },
        appendChild(child) { this.children.push(child); },
        remove() { this.removed = true; },
        querySelector() { return this.img || this.children[0]; },
        cloneNode() {
            const clone = element();
            clone.img = { style: { ...this.img.style } };
            return clone;
        },
    };
}

for (const correct of [true, false]) {
    const elements = new Map();
    const timers = [];
    const context = vm.createContext({
        document: {
            createElement: () => element(),
            getElementById(id) {
                if (!elements.has(id)) elements.set(id, element());
                return elements.get(id);
            },
            querySelectorAll: () => [],
        },
        setTimeout: callback => timers.push(callback),
    });
    vm.runInContext(fs.readFileSync('script.js', 'utf8'), context);
    const card = element();
    card.img = { style: { width: '100px', height: '200px' } };
    context.card = card;
    context.correct = correct;
    vm.runInContext(`
        const drug = drugs.find(d => (d.correctZone === '\u0432\u0438\u0442\u0440\u0438\u043d\u0430') === correct);
        card.dataset.drugName = drug.name;
        draggedElement = card;
        handleDropShowcase({
            target: { closest: () => null }, currentTarget: showcase,
            preventDefault() {}, stopPropagation() {}
        });
    `, context);
    const placed = elements.get('showcase-items').children[0];
    assert.ok(placed.classList.contains(correct ? 'flash-correct' : 'flash-incorrect'));
    assert.ok(placed.classList.contains('placed'));
    assert.equal(placed.draggable, !correct);
    assert.equal(placed.listeners.dragstart, context.handleDragStart);
    assert.ok(card.removed);
    assert.equal(vm.runInContext('score', context), correct ? 1 : 0);
    assert.equal(vm.runInContext('currentDrugIndex', context), 1);
    assert.equal(elements.get('showcase').classList.contains('correct'), false);
    assert.equal(elements.get('showcase').classList.contains('incorrect'), false);
    timers[0]();
    assert.equal(placed.classList.contains('flash-correct'), false);
    assert.equal(placed.classList.contains('flash-incorrect'), false);
    assert.ok(placed.classList.contains('placed'));

    if (!correct) {
        context.placed = placed;
        context.zone = element();
        vm.runInContext(`
            zone.dataset.zone = 'wrong';
            draggedElement = placed;
            handleDrop({ currentTarget: zone, preventDefault() {} });
        `, context);
        assert.equal(placed.removed, undefined);
        assert.equal(vm.runInContext('score', context), 0);
        assert.equal(vm.runInContext('currentDrugIndex', context), 1);

        vm.runInContext(`
            currentDrugIndex = drugs.length;
            loadNextDrug();
        `, context);
        assert.equal(elements.get('result-screen').classList.contains('active'), false);
        assert.match(elements.get('current-drug').textContent, /Переложите/);

        // Keep the mock's children in sync with removal from the real DOM.
        placed.remove = () => {
            placed.removed = true;
            elements.get('showcase-items').children = [];
        };
        vm.runInContext(`
            zone.dataset.zone = drug.correctZone;
            draggedElement = placed;
            handleDrop({ currentTarget: zone, preventDefault() {} });
            handleDrop({ currentTarget: zone, preventDefault() {} });
        `, context);
        assert.ok(placed.removed);
        assert.equal(vm.runInContext('score', context), 1);
        assert.equal(vm.runInContext('currentDrugIndex === drugs.length', context), true);
        assert.ok(elements.get('result-screen').classList.contains('active'));
    }
}

console.log('Placement feedback: correct, incorrect and cleanup passed.');
