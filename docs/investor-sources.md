# Fontes e premissas do Investor Pitch Deck

Revisão: 09/12/2026. Esta relação registra apenas fontes públicas e premissas
autorizadas para divulgação. Documentação restrita foi consultada para conferência,
sem reprodução de seu conteúdo ou de detalhes operacionais.

## Conferência pós-auditoria — fonte primária fornecida

Documento: **O impacto da IA nos hábitos de consumo do brasileiro**, Globo E&I —
Inteligência Setorial / Offerwise. PDF original fornecido pela responsável:
`pesquisa-inteligencia-artificial-2026-globo-ads-12.pdf`.
SHA-256: `66ee29f6b4c3688e7ba1323038b2c7ea162cea77380e3021d633b0a594c68aef`.
Paginação abaixo corresponde às páginas físicas do PDF, começando pela capa.
O PDF original não foi copiado para os arquivos publicáveis da apresentação.

| Página | Conferência direta do gráfico/texto | Tratamento no slide 3 |
|---|---|---|
| 3 | Quantitativa online, em parceria com Offerwise; ambos os sexos, 18+, classes ABCDE, Brasil; agosto/2026; 1.000 casos | Base e contexto metodológico |
| 9 | Frequência de uso na rotina: soma Frequentemente + Muito Frequentemente; aplicativos de bancos e serviços financeiros com IA: 59% | Uso frequente ou muito frequente; não mera experimentação |
| 10 | Todos os respondentes tiveram contato prévio com ferramentas de IA generativa | Limitação explícita da amostra |
| 17 | Situações de conforto: utilizar informações da IA para apoiar decisões financeiras, 55% | Conforto declarado; sem inferir autorização para execução financeira |
| 25 | Aplicações de IA desejadas no futuro: planejamento financeiro personalizado, 28% | Interesse em aplicação futura, sem converter em demanda pelo Junta.ai |

O relatório mostra as formulações dos itens e os percentuais, mas não apresenta
questionário integral, bases específicas por item, ponderação nem detalhamento
da agregação da escala de conforto. A base geral é de 1.000 casos; não foram
inventados denominadores específicos nem extrapolações populacionais.
As páginas 3, 9, 10, 17 e 25 foram extraídas e os gráficos inspecionados visualmente.
A publicação Globo Gente vinculada no slide é a página pública de referência;
os três valores foram conferidos no PDF fornecido, não no resumo dessa página.

## Atualização institucional e técnica pós-auditoria

- Equipe comercial: sete integrantes; seis nomes, descrições e arquivos de avatar
  anteriores preservados. Livia Ribas: Gestora de Desenvolvimento de Negócios e
  Parcerias; LinkedIn fornecido `https://www.linkedin.com/in/livia-ribas/`.
  Em 09/12/2026, o avatar fornecido pela responsável substituiu o monograma LR.
  Origem: `Avatar de Mulher Ruiva Pensativa.png`.
  SHA-256 da origem: `81d5e8734a8c869090c0859df3334ee691370f94af5925e56ee03ccb86d76166`.
  Asset: `assets/images/team/livia.webp`, 384×384, sRGB com alfa, WebP lossless.
  SHA-256: `10f57c8729e9b241d066663332caec14345dd29b7424136dae960d041b790e03`.
  Conversão da imagem inteira, sem recorte, máscara, recoloração ou fundo opaco.
  Alfa e cores visíveis idênticos à referência redimensionada. CSS específico usa
  contain, background transparente e border-radius zero, preservando o contorno
  circular e gradiente que já fazem parte da imagem. Homologação visual e funcional recebida em 09/12/2026; fornecimento do asset resolvido.
- URLs LinkedIn dos seis integrantes: dados institucionais públicos em
  `frontend-v2/src/pages/Sobre/sections/Team/teamMembers.js`, no repositório oficial.
  Nenhum GitHub individual foi acrescentado. O link geral Sobre foi mantido.
- MCP Server e consumidor: implementação experimental existente; integração em
  validação, sem homologação produtiva. Diagramas, descrição, notas e legenda
  derivam dos mesmos dados e preservam os fluxos experimentais tracejados.
- Railway: infraestrutura adotada/prevista, sem comprovação independente do runtime
  produtivo. Vercel: confirmação pública registrada na auditoria. Docker: build
  confirmado. Não se afirma homologação da topologia nem certificação OWASP.
- Tarefas independentes: incluir Livia, LinkedIn e avatar na página Sobre;
  formalizar as atribuições internamente e alinhar os materiais institucionais.
  Os repositórios complementares permanecem sem alterações nesta entrega.

## Complemento do refinamento visual

- Token institucional de títulos: `--brand-primary: var(--purple-500)`, com
  `--purple-500: #7140FA`. Fontes oficiais:
  [foundation/colors.css](https://github.com/Junta-ai-br/junta-ai/blob/main/frontend-v2/src/styles/foundations/colors.css),
  [tema escuro](https://github.com/Junta-ai-br/junta-ai/blob/main/frontend-v2/src/styles/themes/dark.css) e
  [tema claro](https://github.com/Junta-ai-br/junta-ai/blob/main/frontend-v2/src/styles/themes/light.css).
  Aplicação restrita aos títulos comerciais; gradientes acadêmicos preservados.
- Arquitetura do slide 13: geometria derivada do SVG acadêmico; dados comuns às
  composições horizontal/vertical em `assets/data/investor-architecture.json`.
  Referências públicas: [frontend/package.json](https://github.com/Junta-ai-br/junta-ai/blob/main/frontend-v2/package.json)
  e [visão de responsabilidades da IA/backend](https://github.com/Junta-ai-br/junta-ai/blob/main/docs/ai/ai-overview.md).
  A documentação técnica de acesso restrito foi somente consultada; seu conteúdo
  não foi reproduzido. A visão pública de IA continua sendo a referência publicável
  para responsabilidades, execução configurável e experimentalismo do MCP.
- Vercel confirmada por cabeçalhos públicos de resposta de `junta-ai.com` em
  08/12/2026. Railway segue a diretriz de infraestrutura aprovada. Docker é
  identificado como build. NGINX não foi confirmado como runtime atual e foi omitido
  do comercial; Azure permanece apenas no registro acadêmico histórico.
- Custos Railway Pro, crédito/consumo e custo por usuário não validado foram
  preservados nas notas do slide 13 e neste documento, fora da composição principal.
  O mínimo informado de US$ 20/mês continua uma premissa sujeita a condições
  comerciais e consumo, não o custo operacional total do produto.

## Registro das fontes por slide

| Slide | Afirmação / tratamento | Fonte |
|---|---|---|
| 1 | Propósito e assinatura de marca | [README público](https://github.com/Junta-ai-br/junta-ai/blob/main/README.md) |
| 2 | Fricção, contexto e autonomia são problemas de descoberta; redução de esforço é hipótese | [H01–H06](https://github.com/Junta-ai-br/junta-ai/blob/main/docs/research/insights-and-hypotheses.md) |
| 3 | 59% uso frequente de apps financeiros com IA; 55% conforto com informações para apoiar decisões financeiras; 28% planejamento personalizado desejado no futuro | PDF original Globo E&I / Offerwise fornecido, pp. 3, 9, 10, 17 e 25, conforme conferência acima |
| 4 | Interpretação, proposta e execução financeira são etapas distintas | [Visão pública de IA](https://github.com/Junta-ai-br/junta-ai/blob/main/docs/ai/ai-overview.md) |
| 5 | Bem-estar financeiro percebido e referência de mensuração | [CFPB, guia original da Financial Well-Being Scale](https://www.consumerfinance.gov/data-research/research-reports/financial-well-being-scale/); [hipóteses do produto](https://github.com/Junta-ai-br/junta-ai/blob/main/docs/research/insights-and-hypotheses.md) |
| 6 | Capacidades presentes no código não comprovam validação publicada | [Estado do MVP](https://github.com/Junta-ai-br/junta-ai/blob/main/docs/product/mvp-status.md) |
| 7 | Público descrito por necessidades, sem demografia inventada | [Público-alvo](https://github.com/Junta-ai-br/junta-ai/blob/main/docs/product/target-users.md) |
| 8 | TAM/SAM/SOM como enquadramento qualitativo, sem estimativas numéricas | [Panorama público](https://github.com/Junta-ai-br/junta-ai/blob/main/docs/research/market-landscape.md), interpretação para esta narrativa |
| 9 | Comparação por abordagem, sem ranking, preços ou limitações atribuídas a concorrentes | Mesmo panorama público; posicionamento pretendido |
| 10 | Freemium, intermediário a partir de R$ 14,90/mês, premium R$ 24,90/mês; possibilidade de condições para fundadores | Premissas preliminares fornecidas e aprovadas pela responsável em 08/12/2026; não são ofertas disponíveis |
| 11 | Divulgação controlada, beta e expansão por aprendizado | Diretriz aprovada em 08/12/2026; canais são propostas a experimentar, sem parcerias contratadas presumidas |
| 12 | Base implementada, consolidação e possibilidades futuras sem datas | [Estado do MVP](https://github.com/Junta-ai-br/junta-ai/blob/main/docs/product/mvp-status.md), [roadmap público](https://github.com/Junta-ai-br/junta-ai/blob/main/docs/product/roadmap.md) |
| 13 | Autoridade do backend, IA configurável, MCP em evolução e segurança por escopo | [Visão de IA](https://github.com/Junta-ai-br/junta-ai/blob/main/docs/ai/ai-overview.md), [segurança pública](https://github.com/Junta-ai-br/junta-ai/blob/main/docs/security/sec-01-overview.md) |
| 13 | Railway como premissa; contratação Pro prevista, mínimo de US$ 20/mês com crédito de uso | Diretriz aprovada + [Railway Plans original](https://docs.railway.com/pricing/plans), conferido em 08/12/2026. Não representa o custo total da solução |
| 14 | Sete integrantes em 4+3; Livia com cargo oficial e avatar institucional fornecido, incorporado em 09/12/2026 | Relação e composição aprovadas; imagem fornecida pela responsável; [página institucional](https://junta-ai.com/sobre) e dados públicos para os seis integrantes anteriores |
| 15 | Convite para mentoria, incubação, aceleração, parcerias e relacionamento com investidores | Diretriz aprovada; sem rodada, valuation, participação ou valor de captação |

## Limites científicos e de pesquisa

- O slide científico usa a referência original do CFPB e explicita a necessidade
  de validação no produto. Não afirma certificação, validação brasileira do Junta.ai,
  causalidade sobre bem-estar nem aumento de poupança.
- As referências bibliográficas e percentuais históricos da versão acadêmica não
  foram alterados. Não foram transportados para o pitch como fatos verificados.
- O PDF original da Globo/Offerwise foi conferido. Os percentuais descrevem os
  entrevistados do estudo; não são penetração de mercado, intenção de assinatura,
  disposição a pagar nem dados de usuários do Junta.ai. A amostra foi conferida
  no PDF; questionário completo, bases por item e ponderações continuam ausentes.
- Benchmark público é qualitativo. Comparação nominal atualizada requer pesquisa
  específica nas fontes de cada concorrente.

## Assets institucionais

Origem: repositório público `Junta-ai-br/junta-ai`, commit
`6fd4be42687bc75e4ae9a46938e8c0460e105ac4`.

- `assets/images/brand.svg`: `frontend-v2/src/assets/logos/logo-icon.svg`.
- `assets/images/team/*.webp`: `frontend-v2/src/assets/avatares/equipe/ava-*-about.webp`;
  chaves `danieli`, `daniel`, `thais`, `simone`, `jordan` e `lari`.
- `assets/images/site-qr.svg`: QR da apresentação acadêmica, sem mudar sua matriz;
  decodificação automatizada deve retornar `https://junta-ai.com`.

O uso desses assets no deck foi solicitado pela responsável. Não há concessão de
licença geral de redistribuição do produto.

## Pendências para revisões futuras

| Pendência | Evidência necessária antes de divulgar números |
|---|---|
| TAM, SAM e SOM | Universo, fonte primária, data-base, recortes, unidade, fórmula e aprovação |
| Segmento prioritário | Entrevistas/testes, critérios de recrutamento e limitações |
| Preços e planos | Disposição a pagar, benefícios, limites, custo por usuário e aprovação comercial |
| CAC e canais | Experimentos de aquisição com período, gasto e critério de atribuição |
| LTV, retenção e conversão | Coortes, denominadores, janela temporal e qualidade dos registros |
| Projeções financeiras | Premissas aprovadas, cenários e custo efetivo de infraestrutura/IA |
| Benefício comportamental | Desenho de estudo, instrumento, amostra e resultados; sem transpor efeito de literatura |
| Integração em produção | Evidência ponta a ponta por versão, ambiente e cenário |
| MCP | Contratos, implementação e validação antes de anunciar como concluído |
| Parcerias e investidores | Autorização e acordo antes de divulgar nomes, termos ou rodada |

Essas lacunas não aparecem como placeholders na apresentação. Os blocos possuem
texto qualitativo utilizável; dados aprovados podem ser acrescentados nos slides
correspondentes, mantendo a rastreabilidade nesta tabela.
