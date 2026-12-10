const selectedDishes = {
    soup: null,
    "main-dish": null,
    salad: null,
    drink: null,
    dessert: null,
};

const categoryNames = {
    soup: "Суп",
    "main-dish": "Главное блюдо",
    salad: "Салат или стартер",
    drink: "Напиток",
    dessert: "Десерт",
};

const emptyMessages = {
    soup: "Суп не выбран",
    "main-dish": "Блюдо не выбрано",
    salad: "Салат не выбран",
    drink: "Напиток не выбран",
    dessert: "Десерт не выбран",
};

const activeFilters = {};

function createDishCard(dish) {
    return `
        <div class="dish" data-dish="${dish.keyword}">
            <img src="${dish.image}" alt="${dish.name}">
            <p class="dish-price">${dish.price} ₽</p>
            <p class="dish-name">${dish.name}</p>
            <p class="dish-weight">${dish.count}</p>
            <button type="button" class="add-btn">Добавить</button>
        </div>
    `;
}

function renderDishes() {
    document.querySelectorAll(".dishes").forEach((container) => {
        const category = container.dataset.category;
        const filter = activeFilters[category];

        const visible = dishes
            .filter((dish) => dish.category === category)
            .filter((dish) => !filter || dish.kind === filter)
            .sort((a, b) => a.name.localeCompare(b.name, "ru"));

        container.innerHTML = visible.map(createDishCard).join("");

        const chosen = selectedDishes[category];
        if (chosen) {
            const card = container.querySelector(`[data-dish="${chosen.keyword}"]`);
            if (card) card.classList.add("selected");
        }
    });
}

function applyFilter(event) {
    const button = event.target.closest(".filter-btn");
    if (!button) return;

    const section = button.closest("section");
    const container = section.querySelector(".dishes");
    const category = container.dataset.category;
    const kind = button.dataset.kind;

    if (button.classList.contains("active")) {
        button.classList.remove("active");
        delete activeFilters[category];
    } else {
        section.querySelectorAll(".filter-btn.active")
            .forEach((b) => b.classList.remove("active"));
        button.classList.add("active");
        activeFilters[category] = kind;
    }

    renderDishes();
}

function updateHiddenFields() {
    for (const category in selectedDishes) {
        const dish = selectedDishes[category];
        const input = document.querySelector(`#selected-${category}`);
        if (input) input.value = dish ? dish.keyword : "";
    }
}

function updateOrder() {
    const orderContent = document.querySelector("#order-content");
    const chosen = Object.values(selectedDishes).filter(Boolean);

    if (chosen.length === 0) {
        orderContent.innerHTML = "<p>Ничего не выбрано</p>";
    } else {
        const items = Object.entries(selectedDishes)
            .map(([category, dish]) => `
                <div class="order-item">
                    <p>${categoryNames[category]}</p>
                    <p>${dish ? `${dish.name} - ${dish.price} ₽` : emptyMessages[category]}</p>
                </div>
            `)
            .join("");

        const total = chosen.reduce((sum, dish) => sum + dish.price, 0);

        orderContent.innerHTML = `
            ${items}
            <div class="total-price">
                <p>Стоимость заказа</p>
                <p>${total} ₽</p>
            </div>
        `;
    }

    updateHiddenFields();
}

function selectDish(event) {
    const button = event.target.closest(".add-btn");
    if (!button) return;

    const card = button.closest(".dish");
    const dish = dishes.find((item) => item.keyword === card.dataset.dish);

    selectedDishes[dish.category] = dish;

    document
        .querySelectorAll(`.dishes[data-category="${dish.category}"] .dish`)
        .forEach((item) => item.classList.toggle("selected", item === card));

    updateOrder();
}

renderDishes();
document.addEventListener("click", selectDish);
document.addEventListener("click", applyFilter);
