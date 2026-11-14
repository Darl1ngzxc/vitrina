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
        addEventListener() {},
        appendChild(child) { this.children.push(child); },
        remove() { this.removed = true; },
        querySelector() { return this.img; },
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
    assert.equal(placed.draggable, false);
    assert.ok(card.removed);
    assert.equal(vm.runInContext('score', context), correct ? 1 : 0);
    assert.equal(vm.runInContext('currentDrugIndex', context), 1);
    assert.equal(elements.get('showcase').classList.contains('correct'), false);
    assert.equal(elements.get('showcase').classList.contains('incorrect'), false);
    timers[0]();
    assert.equal(placed.classList.contains('flash-correct'), false);
    assert.equal(placed.classList.contains('flash-incorrect'), false);
    assert.ok(placed.classList.contains('placed'));
}

console.log('Placement feedback: correct, incorrect and cleanup passed.');
