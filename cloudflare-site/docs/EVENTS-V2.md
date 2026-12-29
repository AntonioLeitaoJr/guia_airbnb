# TE904 Eventos V2 — fase 1 (17/12/2026)

## Estado
- Oito anúncios factuais consultados em 17/12/2026 em páginas individuais da AC Produções e Link Produtora. São uma base curada, não uma coleta automatizada; o site informa a data da consulta e remete ao organizador. Datas podem mudar.
- Ticketmaster continua como API automática, com limite de busca, timeout, deduplicação exata, filtro de município e exclusão de status cancelado/adiado/reagendado. Não é garantida a cobertura de todos os shows.
- Mapa Cultural do Pará: adaptador experimental baseado na documentação pública de Mapas Culturais; `EVENTS_MAPA_ENABLED` está desativado por padrão. A resposta real da instância do Pará, o formato das ocorrências e a licença aplicável devem ser homologados antes de ativá-lo. Ausência de registros não comprova ausência de eventos.
- A atualização programada a cada seis horas e a persistência de último resultado válido ainda NÃO foram implementadas. O cabeçalho HTTP de cache não equivale a cache persistente nem a cron. Nenhuma publicação automática das produtoras foi homologada.

## Fontes
| Fonte | Estado | Referência |
| --- | --- | --- |
| AC Produções | Curadoria factual; consulta automatizada pendente de permissão e formato | https://acproducoes.net.br/shows |
| Link Produtora | Curadoria factual; consulta automatizada pendente de permissão e formato | https://linkprodutora.com.br/ |
| Mapa Cultural do Pará | API experimental, desativada | https://mapacultural.pa.gov.br/ |
| Ticketmaster | API existente | https://developer.ticketmaster.com/products-and-docs/apis/discovery-api/v2/ |
| Na Grade | Não coletar automaticamente sem autorização escrita | https://nagrade.app/termos |
| Palco Belém | Não realizar coleta abusiva; validar autorização e mecanismo | https://palcobelem.com.br/termos |
| Eventim | Pendente de mecanismo autorizado | https://www.eventim.com.br/help/terms/ |

## Validação
Executar em cloudflare-site com Node 22.13+:
```sh
node --experimental-strip-types --test tests/events.test.ts
pnpm exec tsc --noEmit
pnpm build
```
Os testes usam dados sintéticos, não consultam APIs. Homologar interface nos cinco idiomas, URL de fonte, ausência de eventos passados, fallback com chave ausente e resposta real do Mapa.

## Próxima fase
1. Consultar AC e Link sobre feed JSON/RSS/iCal autorizado de eventos e cancelamentos. Não usar APIs privadas, contornar bloqueios, copiar imagens ou coletar dados pessoais.
2. Homologar a API pública da instância do Pará em consulta limitada; validar campos, licença, cobertura e cancelamentos.
3. Criar coletor agendado (preferência: Cloudflare Cron/KV, após verificar configuração e limites gratuitos). Armazenar snapshots por fonte, atualização real por fonte, TTL razoável, limite de tamanho e política de falha que não confunda indisponibilidade com resposta vazia. Invalidar cancelamentos e expirar registros não reconfirmados.
4. Validar em ambiente isolado; somente então habilitar fontes e publicar. Meta de custo adicional zero; sem assinaturas, sem tokens de IA.
5. Manter curadoria apenas como contingência, não como solução definitiva.

## Continuidade
A validação de APIs públicas, novas tratativas e adaptadores experimentais de 28/12/2026 estão em [EVENTS-V2-SOURCES.md](EVENTS-V2-SOURCES.md). Esta página preserva o registro histórico da fase 1.

