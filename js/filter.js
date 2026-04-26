// 1. Работа с базой данных
// Используем уникальные имена, чтобы не было конфликта с app.js
const fDBName = "FiltSettingsDB";
let fDB;

// МЕНЯЕМ ВЕРСИЮ НА 2
const fRequest = indexedDB.open(fDBName, 2); 

fRequest.onupgradeneeded = (e) => {
    fDB = e.target.result;
    // Если хранилища нет — создаем его
    if (!fDB.objectStoreNames.contains("settings")) {
        fDB.createObjectStore("settings");
    }
};

fRequest.onsuccess = (e) => {
    fDB = e.target.result;
    setTimeout(restoreTableState, 100); 
};

// Функция восстановления (с проверкой на наличие хранилища)
function restoreTableState() {
    if (!fDB || !fDB.objectStoreNames.contains("settings")) return;
    
    const tx = fDB.transaction("settings", "readonly");
    const store = tx.objectStore("settings");

    store.get("filters").onsuccess = (e) => {
        const savedFilters = e.target.result || {};
        Object.keys(savedFilters).forEach(colName => {
            const input = document.querySelector(`.filter-input[data-col="${colName}"]`);
            if (input) input.value = savedFilters[colName];
        });
        applyFiltering();
    };

    store.get("scrollPos").onsuccess = (e) => {
        if (e.target.result) window.scrollTo(0, e.target.result);
    };
}
// 3. Главный обработчик событий ввода
document.addEventListener('input', (e) => {
    // А) Если пишем в фильтрах (верхняя строка таблицы)
    if (e.target.classList.contains('filter-input')) {
        const filters = {};
        document.querySelectorAll('.filter-input').forEach(input => {
            filters[input.dataset.col] = input.value;
        });
        saveToDB("filters", filters); // Сохраняем в базу
        applyFiltering(); // Фильтруем таблицу
    }

    // Б) Если вводим КОД в самой таблице (Автозаполнение)
    // Предполагаем, что у ячейки КОД в <tbody> есть атрибут data-type="kodi"
    if (e.target.getAttribute('data-type') === 'kodi') {
        const enteredCode = e.target.innerText.trim();
        
        // Ищем в массиве данных (allData должен быть глобальным в excel.js)
        if (typeof allData !== 'undefined') {
            const found = allData.find(item => String(item.kodi) === enteredCode);
            
            if (found) {
    const row = e.target.closest('tr');
    // Мы берем данные из объекта 'found', который создали в excel.js
    row.querySelector('[data-type="viloyat"]').innerText = found.viloyat || '';
    row.querySelector('[data-type="clientName"]').innerText = found.client || '';
}

        }
    }
});

// 4. Функция фильтрации
function applyFiltering() {
    const filters = Array.from(document.querySelectorAll('.filter-input')).map(input => ({
        col: input.dataset.col,
        val: input.value.toLowerCase().trim()
    }));

    const rows = document.querySelectorAll('#tableBody tr');
    
    rows.forEach(row => {
        let isVisible = true;
        
        filters.forEach(f => {
            if (f.val) {
                // Ищем ячейку в строке, у которой data-type совпадает с data-col фильтра
                const cell = row.querySelector(`[data-type="${f.col}"]`);
                const text = cell ? cell.innerText.toLowerCase() : "";
                if (!text.includes(f.val)) {
                    isVisible = false;
                }
            }
        });
        
        row.style.display = isVisible ? "" : "none";
    });
    
    // Обновляем итоговую сумму после фильтрации (если функция есть в app.js)
    if (typeof updateTotalSum === 'function') updateTotalSum();
}

// 5. Сохранение прокрутки (скролла)
window.addEventListener('scroll', () => {
    if (db) {
        // Используем debounce (задержку), чтобы не спамить в базу при каждом пикселе
        clearTimeout(window.scrollSaveTimeout);
        window.scrollSaveTimeout = setTimeout(() => {
            saveToDB("scrollPos", window.scrollY);
        }, 300);
    }
});
