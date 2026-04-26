function exportToWord() {
    const from = document.getElementById("dateFrom").value;
    const to = document.getElementById("dateTo").value;

    const filtered = currentData.filter(item =>
        isInRange(item.sanasi, from, to)
    );

    const doc = new docx.Document({
        sections: [{
            children: filtered.map(
                i => new docx.Paragraph(
                    `${i.viloyat} | ${i.client} | ${i.kodi} | ${i.sanasi} | ${i.summa}`
                )
            )
        }]
    });

    docx.Packer.toBlob(doc).then(blob => {
        saveAs(blob, "report.docx");
    });
}
