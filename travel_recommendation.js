// travel_recommendation.js

// Carga del JSON
async function fetchData() {
  const response = await fetch('travel_recommendation_api.json'); // ajusta la ruta si tu JSON está en otra carpeta
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return await response.json();
}

// Normaliza cadenas: minúsculas, sin espacios extra y sin acentos
function normalize(str) {
  return (str || '')
    .toString()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '') // requiere flag 'u'
    .toLowerCase()
    .trim();
}

// Tarjeta de recomendación
function createRecommendationCard(place) {
  const card = document.createElement('div');
  card.className = 'recommendation-card';
  card.innerHTML = `
    <img src="${place.imageUrl}" alt="${place.name}"
         onerror="this.onerror=null; this.src='img/home-background.jpg';">
    <h3>${place.name}</h3>
    <p>${place.description}</p>
    <button class="btn-visit">Visit</button>
  `;
  return card;
}

// Búsqueda unificada
function search() {
  const inputEl = document.getElementById('searchInput');
  const resultsContainer = document.getElementById('recommendationResults');
  const keyword = normalize(inputEl.value);

  resultsContainer.innerHTML = '';

  if (!keyword) {
    resultsContainer.innerHTML = '<p>Type a keyword to search.</p>';
    return;
  }

  fetchData()
    .then(data => {
      // Construir un pool único con todas las entradas
      const pool = [];

      if (Array.isArray(data.countries)) {
        data.countries.forEach(c =>
          (c.cities || []).forEach(city => pool.push(city))
        );
      }
      if (Array.isArray(data.beaches)) pool.push(...data.beaches);
      if (Array.isArray(data.temples)) pool.push(...data.temples);

      // Filtrar por nombre o descripción
      const results = pool.filter(p => {
        const n = normalize(p.name);
        const d = normalize(p.description);
        return n.includes(keyword) || d.includes(keyword);
      });

      if (results.length === 0) {
        resultsContainer.innerHTML = '<p>No recommendations found for this keyword.</p>';
        return;
      }

      results.forEach(place =>
        resultsContainer.appendChild(createRecommendationCard(place))
      );
    })
    .catch(err => {
      console.error('Error fetching data:', err);
      resultsContainer.innerHTML = '<p>Error loading recommendations. Please try again.</p>';
    });
}

// Limpiar resultados e input
function clearResults() {
  document.getElementById('searchInput').value = '';
  document.getElementById('recommendationResults').innerHTML = '';
}

// Opcional: permitir Enter para buscar
document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('searchInput');
  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        search();
      }
    });
  }
});
