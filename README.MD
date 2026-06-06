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

### Scripts e Protocolos de Validação
Para comprovar a eficiência das técnicas aplicadas (como o tratamento de erros e o cache em memória), utilize os roteiros de teste abaixo:

Roteiro de Teste 1: Validação do Fluxo com CEP (Location Bias)
Na barra de pesquisa da aplicação, digite um CEP válido (ex: 79002-130) e pressione Enter ou clique em buscar.
O que deve acontecer: O backend interceptará o CEP através da Expressão Regular, consultará o ViaCEP, preencherá o nome da rua/cidade silenciosamente e direcionará o mapa para Campo Grande - MS (ou a cidade correspondente), exibindo pontos de interesse locais relevantes de forma muito mais precisa.

Roteiro de Teste 2: Comprovação do Cache em Memória (Performance Absoluta)
Abra as Ferramentas do Desenvolvedor do seu navegador e clique na aba Network/Rede.
Na barra de pesquisa do sistema, faça uma busca inédita por um termo (ex: Posto de Combustível).
Observe o tempo de resposta na aba Network (deverá marcar algo entre 250ms e 600ms).
Limpe o campo de busca, digite exatamente o mesmo termo (Posto de Combustível) e clique em buscar novamente.
Comprovação Técnica: * A aba Network mostrará que nenhuma nova requisição de rede foi feita.
A interface da aplicação exibirá uma etiqueta visual explícita indicando: "Dados carregados do Cache".
O tempo de renderização cai para menos de 1ms, provando a eficácia da coleção Map().
