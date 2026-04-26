let currentData = [];
let currentCell = { row: 0, col: 0 };

const COLUMNS = ["viloyat", "client", "kodi", "sanasi", "summa", "tekshirildi", "izoh"];

// ================= RENDER =================
function renderTable(data) {
    const tbody = document.getElementById("tableBody");
    tbody.innerHTML = "";

    data.forEach((item, index) => {
        const tr = document.createElement("tr");
        const isChecked = item.tekshirildi ? "checked" : "";
        
        tr.innerHTML = `
            <td contenteditable="true" onblur="updateCell(${index}, 'viloyat', this.innerText)">${item.viloyat || ""}</td>
            <td contenteditable="true" onblur="updateCell(${index}, 'client', this.innerText)">${item.client || ""}</td>
            <td contenteditable="true" onblur="updateCell(${index}, 'kodi', this.innerText)">${item.kodi || ""}</td>
            <td contenteditable="true" onblur="updateCell(${index}, 'sanasi', this.innerText)">${item.sanasi || ""}</td>
            <td contenteditable="true" onblur="updateCell(${index}, 'summa', this.innerText)">${formatNumber(item.summa) || ""}</td>
            <td style="text-align: center;">
                <input type="checkbox" ${isChecked} 
                    onchange="updateCell(${index}, 'tekshirildi', this.checked)"
                    data-row="${index}">
            </td>
            <td contenteditable="true" onblur="updateCell(${index}, 'izoh', this.innerText)">${item.izoh || ""}</td>
        `;
        tbody.appendChild(tr);
    });
    updateSummary();
}

function updateCell(i, field, value) {
    if (field === 'summa') {
        currentData[i][field] = String(value).replace(/\s/g, "").replace(",", ".");
    } else if (field === 'tekshirildi') {
        currentData[i][field] = value; // boolean
    } else {
        currentData[i][field] = value;
    }
    updateSummary();
    saveDataToDB();
}

function updateSummary() {
    const total = currentData.reduce((sum, item) => {
        const val = String(item.summa || "0").replace(/\s/g, "").replace(",", ".");
        return sum + (parseFloat(val) || 0);
    }, 0);
    document.getElementById("totalSum").innerText = total.toLocaleString();
}

// Сонни пробеллар билан форматлаш (экран учун)
function formatNumber(num) {
    if (!num) return "";
    const value = String(num).replace(/\s/g, "");
    return Number(value).toLocaleString('ru-RU').replace(/,/g, ".");
}

// ================= KEYBOARD NAVIGATION =================
document.addEventListener("keydown", function (e) {
    const rows = document.querySelectorAll("#tableBody tr");
    let row = currentCell.row;
    let col = currentCell.col;

    // Если пробел и мы на колонке TEKSHIRILDI (индекс 5)
    if (e.key === " " && col === 5) {
        e.preventDefault();
        const checkbox = rows[row].querySelector("input[type='checkbox']");
        if (checkbox) {
            checkbox.checked = !checkbox.checked;
            updateCell(row, 'tekshirildi', checkbox.checked);
        }
        return;
    }

    if (e.key === "ArrowDown") row++;
    if (e.key === "ArrowUp") row--;
    if (e.key === "ArrowRight") col++;
    if (e.key === "ArrowLeft") col--;
    if (e.key === "Enter") row++;

    if (!rows[row]) return;

    const cells = rows[row].querySelectorAll("td");
    const target = cells[col];

    if (target) {
        target.focus();
        setActiveCell(row, col, target);
    }
});

function setActiveCell(row, col, element) {
    currentCell.row = row;
    currentCell.col = col;
    
    document.querySelectorAll('td').forEach(td => td.classList.remove('active-cell'));
    element.classList.add('active-cell');
}

// ================= IndexedDB =================
let db;
const request = indexedDB.open("InkasDB", 1);

request.onupgradeneeded = (e) => {
    db = e.target.result;
    if (!db.objectStoreNames.contains("data")) {
        db.createObjectStore("data", { keyPath: "id", autoIncrement: true });
    }
};

request.onsuccess = (e) => {
    db = e.target.result;
    loadDataFromDB();
};

function saveDataToDB() {
    const transaction = db.transaction(["data"], "readwrite");
    const store = transaction.objectStore("data");
    store.clear();
    currentData.forEach(item => store.add(item));
}

function loadDataFromDB() {
    const transaction = db.transaction(["data"], "readonly");
    const store = transaction.objectStore("data");
    const request = store.getAll();
    request.onsuccess = () => {
        if (request.result.length > 0) {
            currentData = request.result;
            renderTable(currentData);
        }
    };
}
