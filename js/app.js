let currentData = []
let currentCell = { row: 0, col: 0 }

const COLUMNS = [
  'viloyat',
  'client',
  'kodi',
  'sanasi',
  'summa',
  'tekshirildi',
  'izoh',
]

// ================= RENDER =================
function renderTable(data) {
  const tbody = document.getElementById('tableBody')
  tbody.innerHTML = ''

  data.forEach((item, index) => {
    const tr = document.createElement('tr')
    const isChecked = item.tekshirildi ? 'checked' : ''

    // Добавлены атрибуты data-type, чтобы filter.js мог находить ячейки
    tr.innerHTML = `
            <td contenteditable="true" data-type="viloyat" onblur="updateCell(${index}, 'viloyat', this.innerText)">${item.viloyat || ''}</td>
            <td contenteditable="true" data-type="clientName" onblur="updateCell(${index}, 'client', this.innerText)">${item.client || item.clientName || ''}</td>
            <td contenteditable="true" data-type="kodi" onblur="updateCell(${index}, 'kodi', this.innerText)">${item.kodi || ''}</td>
            <td contenteditable="true" data-type="sanasi" onblur="updateCell(${index}, 'sanasi', this.innerText)">${item.sanasi || ''}</td>
            <td contenteditable="true" data-type="summa" onblur="updateCell(${index}, 'summa', this.innerText)">${formatNumber(item.summa) || ''}</td>
            <td style="text-align: center;">
                <input type="checkbox" ${isChecked} 
                    onchange="updateCell(${index}, 'tekshirildi', this.checked)"
                    data-row="${index}">
            </td>
            <td contenteditable="true" data-type="izoh" onblur="updateCell(${index}, 'izoh', this.innerText)">${item.izoh || ''}</td>
        `
    tbody.appendChild(tr)
  })
  updateSummary()
}

// Обновленная функция: теперь она сохраняет и "имя", и "область", если они заполнились автоматом
function updateCell(i, field, value) {
    if (!currentData[i]) return;

    if (field === 'summa') {
        currentData[i][field] = String(value).replace(/\s/g, '').replace(',', '.');
    } else if (field === 'tekshirildi') {
        currentData[i][field] = value;
    } else {
        currentData[i][field] = value;
    }

    // ВАЖНО: Если мы ввели КОД, подтягиваем данные в массив currentData из ячеек, 
    // которые заполнил скрипт автозаполнения в filter.js
    if (field === 'kodi') {
        const row = document.querySelectorAll('#tableBody tr')[i];
        if (row) {
            currentData[i]['viloyat'] = row.querySelector('[data-type="viloyat"]').innerText;
            currentData[i]['client'] = row.querySelector('[data-type="clientName"]').innerText;
        }
    }

    updateSummary();
    saveDataToDB();
}

// Кнопка "Янги қатор" (добавьте этот обработчик, если его нет)
document.getElementById('addRowBtn').addEventListener('click', () => {
    const newItem = { viloyat: '', client: '', kodi: '', sanasi: '', summa: '', tekshirildi: false, izoh: '' };
    currentData.push(newItem);
    renderTable(currentData);
    
    // Фокус на первую ячейку новой строки
    const rows = document.querySelectorAll('#tableBody tr');
    const lastRow = rows[rows.length - 1];
    if (lastRow) {
        const firstCell = lastRow.querySelector('td');
        firstCell.focus();
        setActiveCell(currentData.length - 1, 0, firstCell);
    }
});

function updateSummary() {
  const total = currentData.reduce((sum, item) => {
    const val = String(item.summa || '0')
      .replace(/\s/g, '')
      .replace(',', '.')
    return sum + (parseFloat(val) || 0)
  }, 0)
  document.getElementById('totalSum').innerText = total.toLocaleString()
}

function formatNumber(num) {
  if (!num) return ''
  const value = String(num).replace(/\s/g, '')
  return Number(value).toLocaleString('ru-RU').replace(/,/g, '.')
}

// ================= KEYBOARD NAVIGATION =================
document.addEventListener('keydown', function (e) {
  const rows = document.querySelectorAll('#tableBody tr')
  let row = currentCell.row
  let col = currentCell.col

  if (e.key === ' ' && col === 5) {
    e.preventDefault()
    const checkbox = rows[row].querySelector("input[type='checkbox']")
    if (checkbox) {
      checkbox.checked = !checkbox.checked
      updateCell(row, 'tekshirildi', checkbox.checked)
    }
    return
  }

  if (e.key === 'ArrowDown') row++
  if (e.key === 'ArrowUp') row--
  if (e.key === 'ArrowRight') col++
  if (e.key === 'ArrowLeft') col--
  if (e.key === 'Enter') {
      e.preventDefault();
      row++;
  }

  if (!rows[row]) return

  const cells = rows[row].querySelectorAll('td')
  const target = cells[col]

  if (target) {
    target.focus()
    setActiveCell(row, col, target)
  }
})

function setActiveCell(row, col, element) {
  currentCell.row = row
  currentCell.col = col

  document.querySelectorAll('td').forEach((td) => td.classList.remove('active-cell'))
  element.classList.add('active-cell')
}

// ================= IndexedDB =================
let db
const request = indexedDB.open('InkasDB', 1)

request.onupgradeneeded = (e) => {
  db = e.target.result
  if (!db.objectStoreNames.contains('data')) {
    db.createObjectStore('data', { keyPath: 'id', autoIncrement: true })
  }
}

request.onsuccess = (e) => {
  db = e.target.result
  loadDataFromDB()
}

function saveDataToDB() {
  if (!db) return;
  const transaction = db.transaction(['data'], 'readwrite')
  const store = transaction.objectStore('data')
  store.clear()
  currentData.forEach((item) => {
      const { id, ...rest } = item; // Удаляем старый ID перед сохранением
      store.add(rest);
  });
}

function loadDataFromDB() {
  const transaction = db.transaction(['data'], 'readonly')
  const store = transaction.objectStore('data')
  const request = store.getAll()
  request.onsuccess = () => {
    if (request.result.length > 0) {
      currentData = request.result
      renderTable(currentData)
    }
  }
}
