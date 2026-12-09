# Junta.ai | Apresentação Oficial 💜

## Duas apresentações

- `/`: apresentação acadêmica histórica, com sete slides.
- `/investor/`: Investor Pitch Deck, com quinze slides e equipe atual.

No Investor Pitch Deck, use **Opções** para alternar entre apresentação e leitura
vertical, abrir o índice ou entrar em tela cheia. Smartphones e tablets iniciam em
leitura; a apresentação compacta reorganiza o slide e permite rolagem vertical.
Teclado, swipe e botões percorrem os fragmentos antes de mudar de slide.
A apresentação acadêmica mantém integralmente o HTML e a navegação de `237619f`.

Para executar localmente: `npm ci` e `npm run dev`. Abra
`http://127.0.0.1:4173/investor/` para revisar o pitch. Testes: `npm test`.
Validação adicional: `npm run test:refinements` e `npm run test:post-audit`.
No Windows, `npm.cmd` evita dependência da política de execução do PowerShell.

PDFs independentes: `npm run export:pdf` (acadêmico) e
`npm run export:pdf:investor` (comercial). Veja a
[implementação e validação](docs/investor-implementation.md) e a
[relação de fontes e premissas](docs/investor-sources.md).

**Converse. Entenda. Planeje.**

Apresentação interativa do **Junta.ai**, um assistente financeiro conversacional desenvolvido para ajudar pessoas a compreender, organizar e planejar suas finanças de maneira simples, acessível e humanizada.

O projeto nasceu como trabalho final do curso de **Desenvolvimento Full Stack da +praTi e Codifica**, com a proposta de explorar como inteligência artificial, engenharia de software e experiência do usuário podem contribuir para uma relação mais consciente e tranquila com o dinheiro.

## 🚀 Acesse a apresentação

**[Visualizar apresentação interativa](https://junta-ai-apresentacao.vercel.app/)**

A apresentação foi desenvolvida para execução diretamente no navegador, preservando animações, transições e elementos visuais interativos.
Use as setas do teclado para navegar na apresentação.

## Exportar o PDF oficial

Requer Node.js 22 ou superior. Na primeira execução:

```powershell
npm.cmd ci
npx.cmd playwright install chromium
```

Para gerar e validar os sete slides, execute:

```powershell
npm.cmd run export:pdf
```

O arquivo final é `artifacts/Junta-ai_Apresentacao_Oficial.pdf`. A pasta também contém
capturas de referência, páginas do PDF renderizadas novamente, uma visão geral dos sete
slides e o relatório `validation.json`. No Linux/macOS, use `npm` e `npx`.
Consulte [o diagnóstico e os critérios de validação](docs/pdf-export.md).

## 💡 O que você vai encontrar

Organizada em sete slides, a apresentação percorre os principais aspectos do projeto:

1. **Junta.ai:** propósito e proposta de valor.
2. **O problema:** limitações das ferramentas tradicionais de organização financeira.
3. **Ciência aplicada:** bem-estar financeiro, comportamento e experiência do usuário.
4. **Como funciona:** da conversa em linguagem natural à organização das informações.
5. **Demonstração:** acesso ao produto em funcionamento.
6. **Arquitetura:** integração entre frontend, backend, inteligência artificial e segurança.
7. **Encerramento:** convite para conhecer e experimentar o Junta.ai.

## 🛠️ Tecnologias utilizadas

Esta apresentação foi construída como uma aplicação web estática, utilizando:

- **HTML5 e CSS3:** estrutura, identidade visual e animações.
- **JavaScript:** comportamento e interatividade.
- **Reveal.js:** navegação e transições entre slides.
- **Three.js / WebGL:** elementos tridimensionais e efeitos visuais.
- **SVG:** ícones, diagramas e elementos gráficos.
- **Vercel:** hospedagem e publicação contínua.

## 🔗 Conheça o Junta.ai

**[Site oficial](https://junta-ai.com)** · **[Conheça a equipe](https://junta-ai.com/sobre)** · **[Organização no GitHub](https://github.com/Junta-ai-br)**

O desenvolvimento do Junta.ai continua além desta apresentação, com foco na evolução do assistente conversacional, na segurança das operações e na experiência das pessoas que utilizam a plataforma.

---

**Junta.ai | Seu dinheiro. Do seu jeito.**

*Projeto desenvolvido no programa de Desenvolvimento Full Stack da +praTi e Codifica.*
