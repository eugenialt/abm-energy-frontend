import fs from "fs";

const query = `
[out:json][timeout:25];
area["ISO3166-1"="AT"][admin_level=2]->.searchArea;
node["place"="city"](area.searchArea);
out;
`;

async function fetchAustriaCities() {
  const servers = [
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.openstreetmap.ru/api/interpreter",
    "https://overpass-api.de/api/interpreter",
  ];

  for (const server of servers) {
    console.log(`Пробуем сервер: ${server}`);
    await new Promise(r => setTimeout(r, 2000)); // пауза 2 сек
    try {
      const response = await fetch(server, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "data=" + encodeURIComponent(query.trim()),
      });

      if (!response.ok) throw new Error(`Код ${response.status}`);

      const data = await response.json();
      const cities = {};

      data.elements.forEach((el) => {
        if (el.tags && el.tags.name && el.lat) {
          cities[el.tags.name] = [el.lat, el.lon];
        }
      });

      fs.writeFileSync(
        "../austria_cities.json",
        JSON.stringify(cities, null, 2),
      );
      console.log(`✅ Сохранено ${Object.keys(cities).length} городов`);
      return;
    } catch (err) {
      console.error(`❌ ${server} — ${err.message}`);
    }
  }
}

fetchAustriaCities();
