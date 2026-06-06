# Encontre seu Local - Sistema de Busca Geográfica Resiliente

Módulo de busca de endereços e estabelecimentos comerciais que consome APIs geográficas externas de forma assíncrona, robusta e otimizada por meio de um proxy em Node.js e cache em memória no cliente.

---

## Tecnologias Utilizadas

- **Backend:** Node.js, Express, CORS, Fetch API nativo.
- **Frontend:** HTML5 Semântico, CSS3 (Variáveis nativas e temas dinâmicos), JavaScript ES6+ (Async/Await, Coleção Map).
- **Mapas:** Leaflet.js, CartoDB Tiles (Voyager / Dark All).
- **APIs Consumidas:** ViaCEP (Resolução de códigos postais) e Photon Komoot/OpenStreetMap (Geocodificação reversa e localização).

---

## Como Executar o Projeto (Guia de Reprodução)

### Pré-requisitos
Certifique-se de ter o [Node.js](https://nodejs.org/) instalado em sua máquina (versão 18 ou superior recomendada).

### Passo a Passo

1. **Clonar o Repositório:**
   git clone [https://github.com/SEU_USUARIO/NOME_DO_REPOSITORIO.git](https://github.com/SEU_USUARIO/NOME_DO_REPOSITORIO.git)
   cd NOME_DO_REPOSITORIO

2. Instalar as Dependências:
    O projeto utiliza o Express e o CORS no backend. Instale-os rodando no terminal:
    npm install express cors

3. Iniciar o Servidor:
    Execute o script do backend:
    node server.js

4. Acessar a Aplicação:
    Abra o seu navegador web de preferência e acesse o endereço fornecido no terminal:
    http://localhost:3000