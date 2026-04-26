document.getElementById('fileInput').addEventListener('change', function (e) {
  const file = e.target.files[0] // Исправлено с files на files[0]
  const reader = new FileReader()

  reader.onload = function (evt) {
    const data = new Uint8Array(evt.target.result)
    const wb = XLSX.read(data, { type: 'array' })

    const sheet = wb.Sheets[wb.SheetNames[0]]
    const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 })

    currentData = []

    for (let i = 1; i < rows.length; i++) {
      const r = rows[i]
      if (!r || r.length === 0) continue

      currentData.push({
        viloyat: r[0] || '', // Из 1-й колонки Excel
        kodi: r[1] || '', // Из 2-й колонки Excel
        sanasi: r[2] || '', // Из 3-й колонки Excel (теперь попадет в Сана)
        summa: r[3] || '', // Из 4-й колонки Excel (теперь попадет в Сумма)
        client: '', // Оставляем пустым (подтянется само по Коду или введете)
        tekshirildi: false,
        izoh: '',
      })
    }

    window.allData = currentData
    renderTable(currentData)
    saveDataToDB()
  }

  reader.readAsArrayBuffer(file)
})

function exportToExcel() {
  // Используем актуальные данные из таблицы
  const dataForExport = currentData.map((item) => ({
    ВИЛОЯТ: item.viloyat,
    КЛИЕНТ: item.client,
    КОД: item.kodi,
    САНА: item.sanasi,
    СУММА: item.summa,
    ТЕКШИРИЛДИ: item.tekshirildi ? '✓' : '',
    ИЗОҲ: item.izoh,
  }))

  const ws = XLSX.utils.json_to_sheet(dataForExport)
  const wb = XLSX.utils.book_new()

  XLSX.utils.book_append_sheet(wb, ws, 'Data')
  XLSX.writeFile(wb, 'backup.xlsx')
}
