const express = require('express');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Serve os arquivos estáticos (index.html, style.css, script.js)
app.use(express.static(__dirname));

// Rota de API do nosso backend em Node
app.get('/api/search', async (req, res) => {
    let query = req.query.q;
    
    if (!query) {
        return res.status(400).json({ erro: true, mensagem: 'Parâmetro de busca não fornecido.' });
    }

    try {
        // 1. DETECÇÃO DE CEP: "se a pessoa colocar o cep aparecer restaurantes por perto"
        const isCEP = /^\d{5}-?\d{3}$/.test(query.trim());
        if (isCEP) {
            const rawCep = query.replace(/\D/g, '');
            // Busca o endereço correspondente ao CEP no ViaCEP
            const cepRes = await fetch(`https://viacep.com.br/ws/${rawCep}/json/`);
            if (cepRes.ok) {
                const cepData = await cepRes.json();
                if (!cepData.erro) {
                    // Transforma a busca do usuário em uma busca de restaurantes na rua/cidade do CEP
                    query = `Restaurante ${cepData.logradouro} ${cepData.localidade}`;
                }
            }
        }

        // 2. BUSCA GLOBAL DE LOCAIS COM VIÉS DE LOCALIZAÇÃO (Location Bias)
        // Se o frontend enviar lat/lng (do usuário), o Photon vai priorizar resultados perto dele!
        let url = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=15`;
        if (req.query.lat && req.query.lng) {
            url += `&lat=${req.query.lat}&lon=${req.query.lng}`;
        }
        
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error('Erro ao comunicar com a API de Geocodificação');
        }
        
        const data = await response.json();
        
        // Mapeando a resposta em GeoJSON para um array limpo para o Frontend
        const formattedData = data.features.map(f => {
            const p = f.properties;
            // Cria um endereço juntando rua, cidade, estado e país (ignorando o que for null)
            const addressParts = [p.street, p.city, p.state, p.country].filter(Boolean);
            
            // Tratamento do tipo de local
            let localType = p.osm_value || p.osm_key || 'Local';
            if (localType === 'restaurant') localType = 'Restaurante';
            if (localType === 'fast_food') localType = 'Fast Food';
            if (localType === 'cafe') localType = 'Café';

            return {
                name: p.name || addressParts[0] || 'Local',
                display_name: addressParts.join(', ') || 'Endereço não detalhado',
                type: localType,
                lat: f.geometry.coordinates[1],
                lng: f.geometry.coordinates[0]
            };
        });
        
        res.json(formattedData);
    } catch (error) {
        console.error('Erro no servidor Node:', error.message);
        res.status(500).json({ erro: true, mensagem: 'Erro interno ao buscar os locais no backend.' });
    }
});

const server = app.listen(PORT, () => {
    console.log(`Servidor Node.js rodando com sucesso!`);
    console.log(`Acesse a aplicação no navegador em: http://localhost:${PORT}`);
});

server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
        console.error(`A porta ${PORT} já está em uso! Provavelmente há outro terminal rodando o projeto.`);
    } else {
        console.error('Erro inesperado no servidor:', error);
    }
});
