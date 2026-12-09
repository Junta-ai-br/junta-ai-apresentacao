# Implementação do Investor Pitch Deck

A apresentação é estática, sem framework de aplicação, backend ou etapa de build. A rota / continua o registro acadêmico integral de 237619f; /investor/ é independente e contém quinze slides.

## Componentes

- investor/index.html: conteúdo comercial, notas e referências; equipe de sete integrantes e links institucionais.
- assets/css/deck.css: identidade, cards, navegação e reflow; investor-refinement.css: Primary sólido e diagrama responsivo.
- assets/js/deck.js: runtime exclusivo do Investor. Apresentação compacta até 1.100 CSS px, um slide por vez sem escala e scroll vertical; leitura com todos os slides/fragmentos visíveis. Índice usa acesso direto; botões e swipe usam sequência de fragmentos.
- assets/js/background.js: fundo Three.js comercial, redução de carga móvel, pausa em página oculta e fallback estático.
- assets/data/investor-architecture.json e scripts/render-investor-architecture.mjs: fonte única e gerador dos SVGs horizontal/vertical e legenda textual.
- assets/images/: marca, QR e sete avatares; Livia usa WebP lossless com alfa e imagem inteira, sem máscara CSS.
- scripts/browser-support.mjs e serve.mjs: servidor local; resolução offline das dependências fixadas nos testes.
- scripts/export-pdf.mjs: exportações independentes, rasterização widescreen, anotações URI e comparação de fidelidade.
- scripts/validate-decks.mjs, validate-refinements.mjs e validate-post-audit.mjs: regressão acadêmica integral, layout/títulos/arquitetura, equipe, transparência, gestos e responsividade.

Desktop e PDF preservam a composição widescreen. Em leitura/apresentação compacta os cards reorganizam colunas; o diagrama usa composição vertical e legenda horizontal. O fundo não altera o documento acadêmico, que mantém seus scripts e estilos originais.

A estrutura de equipe usa 4+3 no widescreen, duas colunas no tablet e uma no smartphone. Todos os dados anteriores foram preservados, sem links GitHub individuais. O cargo e LinkedIn da Livia são os fornecidos pela responsável.

## Revisão e distribuição

Execute npm ci e npm run dev; acesse http://127.0.0.1:4173/investor/. A aplicação carrega Reveal, Three e fontes por CDN; os testes usam dependências locais do lockfile. Orientações completas e ressalvas: [validação](investor-validation.md), [fontes](investor-sources.md) e [PDF](pdf-export.md).

Na Vercel, revisar o preview da branch/PR em /investor/ e conferir / para preservação histórica. Não é necessário adicionar PDF, logs, caches, screenshots, pesquisa original ou evidências de auditoria ao Git. Merge e produção dependem de aprovação separada.
