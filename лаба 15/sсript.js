document.addEventListener("DOMContentLoaded", function() {
    /**
     * Функция для вывода информационных блоков
     */
    function renderDataBlock(sectionTitle, infoLines) {
        const container = document.getElementById("display-container");
        
        // Если контейнер не найден, выходим из функции
        if (!container) return;

        const block = document.createElement("div");
        block.className = "data-block";

        const title = document.createElement("h3");
        title.textContent = sectionTitle;
        block.appendChild(title);

        infoLines.forEach(line => {
            const p = document.createElement("p");
            p.style.margin = "4px 0";
            p.textContent = line;
            block.appendChild(p);
        });

        container.appendChild(block);
    }

    // --- 1. Системные объекты ---
    renderDataBlock("1. Системные объекты", [
        "Значение Math.PI: " + Math.PI.toFixed(4),
        "Текущая дата: " + new Date().toLocaleDateString(),
        "Заголовок документа: " + document.title
    ]);

    // --- 2. Создание пользовательских объектов ---
    const users = [
        {
            fullName: "Иванов Иван Иванович",
            id: 1024,
            getInfo: function() { return `Пользователь: ${this.fullName}`; }
        },
        {
            fullName: "Петров Петр Сидорович",
            id: 1025,
            getInfo: function() { return `Пользователь: ${this.fullName}`; }
        }
    ];

    let userInfos = [];
    users.forEach(u => {
        userInfos.push(u.getInfo());
        userInfos.push("ID: " + u.id);
        userInfos.push("---");
    });
    renderDataBlock("2. Список пользователей", userInfos);

    // --- 3. Операции со свойствами ---
    let target = users[0];
    renderDataBlock("3. Проверка свойств", [
        "Наличие 'fullName': " + ("fullName" in target),
        "Наличие 'age': " + ("age" in target)
    ]);

    // --- 4. Перебор свойств ---
    let iteration = [];
    for (let key in target) {
        if (typeof target[key] !== 'function') {
            iteration.push(`${key}: ${target[key]}`);
        }
    }
    renderDataBlock("4. Итерация свойств", iteration);
});