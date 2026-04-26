function normalize(str) {
    return String(str || "").toLowerCase().trim();
}

function globalFilter(data, query) {
    if (!query) return data;

    query = normalize(query);

    return data.filter(item => {
        return (
            normalize(item.viloyat).includes(query) ||
            normalize(item.client).includes(query) ||
            normalize(item.kodi).includes(query) ||
            normalize(item.summa).includes(query) ||
            normalize(item.sanasi).includes(query)
        );
    });
}


function isInRange(dateStr, from, to) {
    if (!from || !to) return true; // Агар сана танланмаган бўлса, ҳаммасини чиқаради
    const date = new Date(dateStr.split('.').reverse().join('-')); // DD.MM.YYYY ни форматлаш
    const startDate = new Date(from);
    const endDate = new Date(to);
    return date >= startDate && date <= endDate;
}
