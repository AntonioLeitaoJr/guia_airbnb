# TE904 Eventos V2 — EVT-02 / EVT-03 — 28/12/2026

Escopo: calendário informativo de shows e eventos em Belém, distritos, região metropolitana e região ampliada. Meta: zero novos serviços pagos. Este registro é técnico; não autoriza publicidade automática, revenda, uso de dados pessoais, imagens de terceiros, scraping não autorizado ou contratação.

## Evidência de consultas reais (leitura pública, limitada)

| Fonte | Consulta de 28/12/2026 | Resultado | Decisão |
|---|---|---|---|
| Virtualticket | [Catálogo oficial PA](https://virtualticket.com.br/api/public/v1/events?state=PA&per_page=50) | JSON válido; total 1. Bloco Vai Safadão — Belém, 17/01/2027, Circuito Mangueirão. | Adaptador experimental implementado; candidato ainda não publicado. |
| ST Ingressos | [Catálogo oficial PA](https://stingressos.com.br/api/public/v1/events?state=PA&per_page=50) | JSON válido; total 1. Réveillon da Nobre, Abaetetuba, 31/12/2026. | Fora da área definida; zero candidatos regionais nesta consulta. |
| Mapa Cultural PA | [API da instância](https://mapacultural.pa.gov.br/api/event/find?%40select=id%2Cname%2Cterms%2Coccurrences.%7Bid%2Cspace.%7Bname%2CEn_Municipio%7D%2Crule%7D&%40order=id+DESC&%40limit=5&%40page=1&status=EQ%281%29) | JSON válido com 5 registros; ocorrências, espaços, município, regra e termos. Inclui dados de Castanhal e a linguagem "Música Popular". Nenhum show futuro elegível na amostra. | Corrigida a aceitação da categoria observada. Mantido desativado; consulta limitada não comprova cobertura integral. |

ST Ingressos e Virtualticket documentam a mesma estrutura de catálogo REST público, segmentada por domínio e sem autenticação. Documentação: https://stingressos.com.br/docs/api e https://virtualticket.com.br/docs/api. A listagem real não contém categoria musical; o adaptador devolve candidatos explicitamente não classificados, sem ligação com a rota pública. Antes de publicar: confirmar regras de reutilização, classificação de eventos, alteração/cancelamento e cobertura. Não presumir ausência de eventos quando houver erro.

## Fontes priorizadas e tratativas

| Fonte | Situação | Próxima ação |
|---|---|---|
| Fever | MCP oficial com busca por localização; concertos Candlelight em Belém. Solicitação técnica enviada. | Aguardar credenciais machine-to-machine, cobertura, autorização, limites e eventuais custos. https://developer.feverup.com/en/ |
| StubHub NORAM / viagogo | API e afiliados; inscrição grátis não equivale a acesso irrestrito. Consulta enviada. | Aguardar orientação Partnerize e cobertura Brasil; separar revenda de venda oficial. https://www.stubhub.com/affiliates |
| Bandsintown | Catálogo web regional; múltiplos artistas requerem aprovação. Consulta enviada. | Aguardar autorização ou formulário técnico apropriado. https://help.artists.bandsintown.com/en/articles/7053475-what-is-the-bandsintown-api |
| Ticketmaster / Bilheteria Digital | Discovery API existente; aquisição da Bilheteria Digital anunciada em 10/12/2026. Consulta enviada. | Confirmar se e quando os eventos BD entram no catálogo; testar Discovery Feed BR com credenciais já disponíveis, sem expor chave. https://blog.ticketmaster.com.br/novidades/ticketmaster-adquire-bilheteria-digital-e-amplia-sua-atuacao-no-brasil-500/ |
| Show Pará | Bilheteria regional. Proposta enviada. | Aguardar feed/API autorizados. https://bilheteria.showpara.com.br/ |
| Palco Belém | Agenda local. Proposta enviada. | Aguardar autorização ou feed. https://palcobelem.com.br/ |
| Mapa Cultural PA | API responde. Consulta técnica enviada. | Aguardar licença, filtros, limites e situação de cancelamentos. |
| AC Produções / Link Produtora | E-mails anteriores enviados; sem resposta identificada até início desta etapa. | Monitorar; não coletar automaticamente sem permissão. |
| IngressoFLY / Eventim / Ingresse / Sympla / demais | Catálogo regional, integração de descoberta não homologada. | Consultar canal comercial/formulário oficial; não presumir que API de organizador dá acesso ao mercado. |
| AllEvents / PredictHQ / OpenAgenda / SeatGeek | Candidatos de avaliação. | Testar somente se necessário e sem custos ou compromissos. Songkick possui licença paga e não é prioridade. |

## Implementação experimental

- Novo adaptador `lib/events-public-catalog.ts` e testes em `tests/events-public-catalog.test.ts`, **sem integração à rota pública**.
- Valida estado PA, municípios autorizados, data local, status ativo, evento presencial, link HTTPS oficial e limites de paginação/tempo/tamanho. Separa catálogo incompleto de resposta completa; não publica dados sem classificação.
- Ampliação do filtro regional (Combu, Santo Antônio do Tauá, Vigia) já proposta; Abaetetuba não incluída automaticamente.
- Mapa Cultural: reconhece linguagem "Música Popular" observada, além de "Música"; continua desativado.
- Node 24.24.0: 10 testes sintéticos passam. Build completo e typecheck do aplicativo não executados; requerem dependências do projeto. Testes de rede das 3 APIs realizados separadamente, com consultas reais acima.

## Portões de ativação

1. Confirmar licença/condições de cada fonte e classificação musical; não usar imagem/descrição de terceiros.
2. Comparar cobertura com os oito eventos curados e referência adicional (Bloco Vai Safadão, Candlelight, Xuxa, eventos de Ananindeua).
3. Planejar persistência com último snapshot válido por fonte e atualização a cada 6h na infraestrutura Cloudflare, avaliando limites gratuitos; não tratar falha/consulta incompleta como ausência de eventos.
4. Testar desduplicação entre fontes, cancelamentos, horários, URLs e cinco idiomas. Validar build, CI e preview antes de propor merge.
5. Sem merge, ativação de fonte, deploy de produção, cadastro de afiliados, contratos ou cobrança nesta etapa.
