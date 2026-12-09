# Validação do Investor Pitch Deck

Revisão: 09/12/2026. Apresentação comercial homologada visual e funcionalmente pela responsável. Commit, push e PR autorizados; merge, bypass e produção continuam sujeitos a aprovação separada.

## Escopo homologado

- Quinze slides comerciais em /investor/, sem alterar a rota acadêmica /.
- Documento acadêmico inteiro idêntico a 237619f:index.html, incluindo estilos, scripts, notas, fragmentos e diagrama; sete páginas no exportador.
- Noto Sans, Primary #7140FA sólido nos destaques, gradientes institucionais preservados e títulos sem cortes nas verificações executadas.
- Apresentação widescreen, apresentação compacta com reflow/rolagem e leitura vertical. Smartphone inicia em leitura; apresentação compacta não aplica escala proporcional aos textos.
- Teclado, botões e swipe percorrem fragmentos antes de mudar de slide. Índice, links diretos, histórico entre URLs, progresso e tela cheia preservados.
- Diagrama horizontal/vertical gerado dos mesmos dados, backend autoritativo, MCP Server experimental e integração em validação. Railway adotada/prevista, sem comprovação independente de runtime produtivo; Vercel e Docker build qualificados.
- Sete integrantes em 4+3; duas colunas em tablet e uma em smartphone. Seis descrições e avatares anteriores preservados; Livia Ribas com cargo oficial, atribuições e LinkedIn fornecidos.
- Avatar definitivo de Livia: WebP lossless 384×384 com alfa, convertido sem recorte, máscara ou recoloração. Alfa e cores visíveis iguais à referência redimensionada. Sem monograma temporário.
- PDFs independentes rasterizados, com anotações URI; custos e ressalvas em notas/fontes. Nenhuma métrica comercial ou resultado de eficácia inventado.

## Testes e evidências

21 grupos da suíte principal aprovados. A suíte de refinamentos e a suíte pós-auditoria verificam onze viewports em dois modos: Chromium 22 combinações e WebKit 22 por suíte. Firefox apresentou Target crashed ao criar página, inclusive em about:blank; deve ser registrado como indisponível, nunca aprovado.

Viewports: 320×568, 375×667, 390×844, 430×932, 844×390, 768×1024, 820×1180, 1024×768, 1366×768, 1440×900 e 1920×1080. São emulações, não dispositivos físicos.

Verificações incluem comparação acadêmica integral e geometria contra baseline, 660 títulos por suíte de refinamentos, corpo efetivo mínimo de 16 px em reflow, sete nomes/links/avatares, hashes dos assets, fluxos dos dois diagramas, fragmentos para frente/trás, toque horizontal e scroll vertical, foco/axe, fallback WebGL e redução de movimento. No slide 5 em 390×844 o corpo passou de aproximadamente 5,84 px para 17 px efetivos.

Exportação: acadêmico com sete páginas e duas anotações URI; comercial com quinze páginas e 24 anotações URI, incluindo Livia. Todas as páginas rasterizadas do PDF correspondem às capturas de origem com erro médio de pixels igual a zero. O PDF acadêmico oficial anterior foi preservado. Links são verificados como anotações/destinos, sem garantir disponibilidade permanente das plataformas externas.

Evidências permanecem somente em diretórios ignorados: artifacts/pr-preflight/, artifacts/livia-avatar-20261209/ e artifacts/post-audit/. Relatórios históricos completos foram preservados localmente em artifacts/pr-preflight/docs-before/. Nenhum PDF, screenshot, pesquisa original, cache ou log é necessário no Git. As suítes não dependem dessas evidências para executar; comparações históricas anteriores ao commit permanecem nos registros locais.

## Reprodução

Requer Node.js 22.12+ e motores Playwright disponíveis. Após npm ci, instale os motores necessários com npx playwright install chromium firefox webkit. Não há script de build/lint: a aplicação é estática. Instalação de motores é responsabilidade do ambiente de revisão, não parte dos testes.

Execute npm test, npm run test:refinements e npm run test:post-audit. Para preservar saídas anteriores, defina DECK_ARTIFACTS_DIR=../artifacts/pr-preflight (relativo aos scripts). Para PDFs, defina DECK_PDF_DIR=../artifacts/pr-preflight/pdf e execute npm run export:pdf -- --review e npm run export:pdf:investor -- --review.

Os motores usam a instalação padrão do Playwright e, quando necessário, a instalação local ignorada de revisão no Windows. Uma limitação de motor deve ser lida nos resultados por navegador, não inferida pelo código de saída global.

## Oito pendências residuais

| ID | Estado | Ressalva para publicação |
|---|---|---|
| VIS-05 | Parcial | Falta tipografia em Firefox funcional e dispositivos reais. Não anunciar cobertura integral; bloqueia se essa cobertura for critério obrigatório. |
| ARCH-07 | Parcial | Runtime Railway independente não comprovado. Manter adotada/prevista; não anunciar produção homologada. |
| UX-09 | Parcial | Faltam leitores de tela e avaliação assistiva específica. A homologação visual/funcional recebida não equivale a conformidade WCAG integral. |
| TEST-04 | Parcial | Firefox indisponível. Não anunciar esse motor aprovado; bloqueia se for alvo obrigatório. |
| CONTENT-03 | Parcial | PDF não traz questionário integral, bases por item e ponderações. Não extrapolar a amostra ou afirmar metodologia completa. |
| ARCH-08 | Implementado, não validado | Efetividade produtiva da segurança não auditada. Texto baseado no código não é certificação ou homologação do produto. |
| CONTENT-04 | Pesquisa | TAM/SAM/SOM quantitativos e benchmark nominal por consolidar. Conteúdo permanece qualitativo. |
| CONTENT-09 | Pesquisa | CAC/LTV, conversão, retenção, receita, custos, margem e projeções não validados. Não divulgar números inventados. |

Nenhum bloqueador técnico do deck foi demonstrado no alcance validado. Essas ressalvas acompanham a PR; não autorizam alegações produtivas ou comerciais além das fontes. Atualizar o site institucional e a documentação interna continua sendo tarefa independente.

## Matriz de rastreabilidade

66 concluídos e validados tecnicamente, cinco parciais, um implementado não validado e duas pendências de pesquisa. Fornecimento do avatar resolvido e homologação visual/funcional recebida. V = concluído/validado no alcance acima; P = parcial; I = implementado/não validado; R = pesquisa; A, D e N na coluna anterior registram asset, divergência e novo requisito da auditoria original.

| ID | Requisito | Auditoria original | Estado atual | Evidência / ressalva |
|---|---|---|---|---|
| VIS-05 | PARCIALMENTE IMPLEMENTADO | Tipografia em Firefox funcional e dispositivos reais | Não automaticamente; impede afirmar cobertura tipográfica completa ou homologação nesses ambientes. Bloqueia se essa cobertura for critério obrigatório de lançamento. |
| ARCH-07 | PARCIALMENTE IMPLEMENTADO | Comprovação independente do runtime Railway | Não, mantendo a qualificação adotada/prevista já exibida. Impede anunciar implantação produtiva comprovada. |
| UX-09 | PARCIALMENTE IMPLEMENTADO | Leitores de tela, dispositivos reais e homologação manual de acessibilidade | Não automaticamente; impede declarar conformidade ou acessibilidade integral. Se isso for requisito de publicação, deve bloquear até validação. |
| TEST-04 | PARCIALMENTE IMPLEMENTADO | Firefox, que cai na criação de página | Não automaticamente para os motores validados; impede declarar Firefox aprovado. Bloqueia se Firefox for alvo obrigatório homologado. |
| CONTENT-03 | PARCIALMENTE IMPLEMENTADO | Questionário integral, bases específicas por item e ponderação da pesquisa | Não: valores, itens e base geral foram conferidos, e limites estão documentados. Impede alegar metodologia completa ou extrapolar os resultados. |
| ARCH-08 | IMPLEMENTADO, NÃO VALIDADO | Efetividade produtiva dos controles de segurança | Não para publicar o deck qualificado, baseado em código e sem certificação. Não autoriza homologar a segurança do produto ou declarar conformidade integral. |
| CONTENT-04 | PENDENTE DE PESQUISA | TAM/SAM/SOM quantitativos e benchmark nominal atualizado | Não para a apresentação exploratória qualitativa atual. Necessário antes de inserir números de mercado ou comparações nominais. |
| CONTENT-09 | PENDENTE DE PESQUISA | CAC/LTV, conversão, retenção, receita, custos, margem e projeções | Não para o deck atual com premissas explícitas. Necessário antes de divulgar métricas ou projeções como validadas. |
| ACAD-01 | Sete slides | V | V | Documento completo e suite principal |
| ACAD-02 | Identidade histórica | D | V | Mesmo blob do baseline, CSS/scripts incluídos |
| ACAD-03 | Arquitetura histórica | D | V | SVG original visível; nenhuma transcrição acrescentada |
| ACAD-04 | Equipe histórica | V | V | Conteúdo/links originais intactos |
| ACAD-05 | PDF acadêmico | V | V | Sete páginas, mesmos bounds e links |
| INV-01 | Rota investor | V | V | Servidor local e suites |
| INV-02 | Quinze slides | V | V | DOM e PDF |
| INV-03 | Narrativa | P | V | Why Now corrigido e frente institucional pontual |
| INV-04 | Identidade | V | V | Capturas, fontes e estilos |
| INV-05 | Alegações comerciais | V | V | Hipóteses e ausência de resultados inventados |
| VIS-01 | Token oficial | V | V | CSS #7140FA e fonte oficial preservados |
| VIS-02 | Primary sólido | V | V | Quinze títulos, Chromium/WebKit |
| VIS-03 | Bem-estar sem clipping | V | V | Métricas/capturas e PDF |
| VIS-04 | Ampliar sem clipping | V | V | Métricas/capturas e PDF |
| VIS-05 | Tipografia global | P | P | Dois motores validados; Firefox e dispositivos reais pendentes |
| VIS-06 | Outros gradientes | V | V | Marca, cards, avatares e acadêmico preservados |
| ARCH-01 | Composição original | V | V | Horizontal mantida |
| ARCH-02 | Título aprovado | V | V | Slide 13 |
| ARCH-03 | Componentes | V | V | JSON/SVG e descrição |
| ARCH-04 | Fluxos | V | V | Onze caminhos iguais entre composições |
| ARCH-05 | Backend autoritativo | V | V | Mensagem e descrição mantidas |
| ARCH-06 | MCP | P | V | Implementação experimental / integração em validação |
| ARCH-07 | Infraestrutura | P | P | Qualificação corrigida; runtime Railway independente pendente |
| ARCH-08 | Segurança | I | I | Texto baseado no código; efetividade produtiva não auditada |
| ARCH-09 | Custos complementares | V | V | Notas e fontes |
| ARCH-10 | Diagrama responsivo | P | V | Vertical nos dois modos estreitos |
| ARCH-11 | Descrição acessível | V | V | Descrição equivalente e legenda compartilhada |
| UX-01 | Reflow real | P | V | Apresentação compacta sem escala |
| UX-02 | Apresentação | V | V | Widescreen e compacto |
| UX-03 | Leitura | V | V | Fluxo natural e fragmentos visíveis |
| UX-04 | Sem teclado | P | V | Botões revelam todos os fragmentos |
| UX-05 | Toque e swipe | V | V | CDP: sequência e scroll vertical |
| UX-06 | Índice/progresso | V | V | Suíte principal e controle de limites |
| UX-07 | Hash/histórico | V | V | Links diretos e back/forward preservados |
| UX-08 | Tela cheia | V | V | Entrada e saída no Chromium |
| UX-09 | Acessibilidade | P | P | Axe/reflow aprovados; leitores de tela e avaliação assistiva pendentes |
| UX-10 | Sem WebGL | V | V | Fallback e navegação testados |
| UX-11 | Movimento reduzido | V | V | Suites com emulação e teste com movimento normal |
| TEAM-01 | Sete integrantes | N | V | DOM, layout e PDF |
| TEAM-02 | Livia incluída | N | V | Sétimo card |
| TEAM-03 | Nome sem acento | N | V | Comparação exata |
| TEAM-04 | Cargo oficial | N | V | Comparação exata |
| TEAM-05 | Atribuições | N | V | Resumo visível e missão/responsabilidades em notas |
| TEAM-06 | LinkedIn Livia | N | V | URL fornecida e anotação PDF |
| TEAM-07 | Layout responsivo | N | V | 4+3 / duas colunas / uma coluna |
| TEAM-08 | Seis integrantes preservados | P | V | Descrições e hashes; LinkedIn institucional |
| TEAM-09 | Avatar definitivo | A | V | Atualizado em 09/12: WebP fornecido, alfa/cores preservados, sete imagens e PDF validados; homologação visual/funcional recebida em 09/12 |
| TEAM-10 | Acadêmico preservado | V | V | Documento original sem Livia |
| TEAM-11 | Nova equipe no PDF | N | V | Atualizado em 09/12: sete avatares e links, quinze páginas; avatar institucional da Livia incorporado |
| TEAM-12 | Narrativa institucional | N | V | Ajustes nos slides 10,11,12,14,15 |
| TEAM-13 | Registrar atualização do site | N | V | Tarefa independente em fontes; site não alterado |
| TEAM-14 | Registrar documentação interna | N | V | Tarefa independente em fontes; repositório não alterado |
| PDF-01 | Exportações independentes | V | V | Diretórios separados |
| PDF-02 | Sete páginas acadêmicas | V | V | Parser independente |
| PDF-03 | Quinze páginas comerciais | V | V | Parser independente |
| PDF-04 | Fidelidade | V | V | Erro médio zero contra origem |
| PDF-05 | Links | V | V | Duas/24 anotações URI verificadas |
| PDF-06 | Sem cortes | V | V | Bounds, imagens e fragmentos completos |
| TEST-01 | Reexecução | V | V | Três suites e duas exportações |
| TEST-02 | Regressão acadêmica | V | V | Igualdade integral, sem exclusões artificiais |
| TEST-03 | Viewports | V | V | Onze tamanhos, dois modos |
| TEST-04 | Navegadores | P | P | Chromium/WebKit aprovados; Firefox indisponível |
| TEST-05 | Evidências | V | V | Novas capturas, mosaicos e PDFs |
| TEST-06 | Whitespace | V | V | git diff --check |
| CONTENT-01 | Ciência e limites | V | V | Slide 5 preservado |
| CONTENT-02 | Indicadores aprovados | D | V | 59/55/28 conferidos no PDF |
| CONTENT-03 | Metodologia completa | R | P | Amostra/itens/páginas conferidos; questionário/bases específicas ausentes |
| CONTENT-04 | Mercado/benchmark | R | R | Não preenchidos artificialmente |
| CONTENT-05 | Preços hipotéticos | V | V | Freemium, R$14,90 e R$24,90 mantidos |
| CONTENT-06 | Go-to-market | V | V | Divulgação controlada e frente institucional |
| CONTENT-07 | Milestones | V | V | Sem transformar desenvolvimento em tração |
| CONTENT-08 | Encerramento | V | V | Sem rodada, valuation ou captação inventados |
| CONTENT-09 | Viabilidade financeira | R | R | CAC/LTV/retorno/custos por validar |
| CONTENT-10 | Placeholders | V | V | Nenhum editorial indevido; avatar temporário expressamente autorizado |
