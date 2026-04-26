document.getElementById("fileInput").addEventListener("change", function (e) {
    const file = e.target.files[0];
    const reader = new FileReader();

    reader.onload = function (evt) {
        const data = new Uint8Array(evt.target.result);
        const wb = XLSX.read(data, { type: "array" });

        const sheet = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

        currentData = [];

        for (let i = 1; i < rows.length; i++) {
            const r = rows[i];
            if (!r) continue;

            currentData.push({         // узгартирилди
                viloyat: r[0] || "",
                kodi: r[1] || "",
                sanasi: r[2] || "",
                summa: r[3] || "",
                tekshirildi: false,
                client: "",
                izoh: ""
            });
        }

        renderTable(currentData);
        saveDataToDB();
    };

    reader.readAsArrayBuffer(file);
});

function exportToExcel() {
    const dataForExport = currentData.map(item => ({
        viloyat: item.viloyat,
        client: item.client,
        kodi: item.kodi,
        sanasi: item.sanasi,
        summa: item.summa,
        tekshirildi: item.tekshirildi ? "✓" : "",
        izoh: item.izoh
    }));
    
    const ws = XLSX.utils.json_to_sheet(dataForExport);
    const wb = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(wb, ws, "Data");
    XLSX.writeFile(wb, "backup.xlsx");
}
