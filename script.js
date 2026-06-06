document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const errorMessage = document.getElementById('error-message');
    const loadingState = document.getElementById('loading-state');
    const resultsContainer = document.getElementById('results-container');
    const cacheIndicatorContainer = document.getElementById('cache-indicator-container');
    const themeToggleBtn = document.getElementById('theme-toggle');
    const moonIcon = document.querySelector('.moon-icon');
    const sunIcon = document.querySelector('.sun-icon');
    
    // Configurações do Mapa (Leaflet)
    let map;
    let markersLayer = L.featureGroup();
    let currentMarkers = [];
    
    // Camadas de mapas customizados da CartoDB (Visual clean parecido com Apple Maps)
    const lightTiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO'
    });
    
    const darkTiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; OpenStreetMap &copy; CARTO'
    });

    // Iniciar Mapa centrado no mundo
    function initMap() {
        map = L.map('map').setView([20, 0], 2);
        
        // Verifica o tema do sistema para inicializar adequadamente
        const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) {
            setTheme('dark');
        } else {
            setTheme('light');
        }
        
        markersLayer.addTo(map);
        
        // Lidar com o redimensionamento da janela e sidebar
        setTimeout(() => map.invalidateSize(), 500);
    }

    // Toggle de Tema (Modo Claro / Escuro)
    function setTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        if (theme === 'dark') {
            map.removeLayer(lightTiles);
            darkTiles.addTo(map);
            moonIcon.classList.add('hidden');
            sunIcon.classList.remove('hidden');
        } else {
            map.removeLayer(darkTiles);
            lightTiles.addTo(map);
            sunIcon.classList.add('hidden');
            moonIcon.classList.remove('hidden');
        }
    }

    themeToggleBtn.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        setTheme(currentTheme === 'light' ? 'dark' : 'light');
    });

    // Variáveis de localização do usuário para melhorar a busca (Location Bias)
    // Se o usuário não permitir, assume o centro do Brasil
    let userLat = -14.2350;
    let userLng = -51.9253;
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((pos) => {
            userLat = pos.coords.latitude;
            userLng = pos.coords.longitude;
        }, () => console.log('Usando localização padrão (Brasil)'));
    }

    // Cache Mapeamento em Memória
    const apiCache = new Map();

    // Eventos de Busca
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });
    searchBtn.addEventListener('click', performSearch);

    async function performSearch() {
        const query = searchInput.value.trim();

        if (query.length < 3) {
            showError('Por favor, digite pelo menos 3 caracteres para buscar.');
            return;
        }

        const normalizedQuery = query.toLowerCase();

        hideError();
        hideResults();
        showLoading();

        if (apiCache.has(normalizedQuery)) {
            console.log("Recuperando do Cache:", normalizedQuery);
            const cachedData = apiCache.get(normalizedQuery);
            setTimeout(() => {
                hideLoading();
                renderResults(cachedData, true);
            }, 300);
            return;
        }

        try {
            // Passamos lat e lng para que o backend priorize resultados perto do usuário (ou no Brasil)
            const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&lat=${userLat}&lng=${userLng}`);
            
            if (!response.ok) {
                throw new Error('Erro na rede ao tentar buscar o local.');
            }

            const data = await response.json();

            if (!Array.isArray(data) || data.length === 0) {
                throw new Error('Nenhum local encontrado com esse nome/CEP.');
            }

            apiCache.set(normalizedQuery, data);
            hideLoading();
            renderResults(data, false);

        } catch (error) {
            hideLoading();
            showError(error.message || 'Falha ao buscar dados. Verifique sua conexão com a internet.');
        }
    }

    function renderResults(dataArray, isCached) {
        resultsContainer.innerHTML = '';
        markersLayer.clearLayers();
        currentMarkers = [];
        
        // Remover locais que por algum motivo não possuam lat/lng
        const validData = dataArray.filter(place => place.lat && place.lng);
        
        if(validData.length === 0) {
            showError('Locais encontrados não possuem coordenadas geográficas válidas para o mapa.');
            return;
        }

        validData.forEach((place, index) => {
            // 1. Criar o Card interativo
            const card = document.createElement('div');
            card.className = 'result-card';
            
            const typeText = place.type.toUpperCase();

            card.innerHTML = `
                <div class="icon-wrapper">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                </div>
                <div class="store-details">
                    <h2>${place.name}</h2>
                    <span class="badge type-tag">${typeText}</span>
                    <p style="margin-top: 8px;">${place.display_name}</p>
                </div>
            `;
            
            // 2. Criar o Pino (Marker) no Mapa
            const marker = L.marker([place.lat, place.lng]);
            const popupContent = `
                <h3>${place.name}</h3>
                <p>${place.display_name}</p>
            `;
            marker.bindPopup(popupContent);
            markersLayer.addLayer(marker);
            
            // Armazenar referência do marcador e card associado
            currentMarkers.push({ card, marker, lat: place.lat, lng: place.lng });

            // 3. Adicionar evento de CLIQUE no Card (FlyTo)
            card.addEventListener('click', () => {
                // Remove seleção visual dos outros cards
                currentMarkers.forEach(cm => cm.card.classList.remove('active'));
                card.classList.add('active');
                
                // Vôo suave da câmera até o ponto
                map.flyTo([place.lat, place.lng], 16, {
                    duration: 1.5,
                    easeLinearity: 0.25
                });
                
                // Após o vôo, abre o balão de informação (popup) no mapa
                setTimeout(() => {
                    marker.openPopup();
                }, 1600);
            });

            resultsContainer.appendChild(card);
        });

        // Enquadrar perfeitamente a câmera (Bounds) para todos os resultados encontrados!
        if (validData.length > 0) {
            map.fitBounds(markersLayer.getBounds(), { padding: [50, 50], maxZoom: 16 });
        }

        // Mostrar tag de cache
        if (isCached) {
            cacheIndicatorContainer.classList.remove('hidden');
        } else {
            cacheIndicatorContainer.classList.add('hidden');
        }

        resultsContainer.classList.remove('hidden');
    }

    // Utilitários de UI
    function showLoading() { loadingState.classList.remove('hidden'); }
    function hideLoading() { loadingState.classList.add('hidden'); }
    function showError(msg) { errorMessage.textContent = msg; errorMessage.classList.remove('hidden'); }
    function hideError() { errorMessage.classList.add('hidden'); }
    function hideResults() { resultsContainer.classList.add('hidden'); cacheIndicatorContainer.classList.add('hidden'); }

    // Iniciar tudo
    initMap();
});
