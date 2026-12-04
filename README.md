# Propostas Visto Studio

- `gerador/` é o gerador: preencha, veja a prévia e clique em Publicar.
- Cada proposta fica em uma pasta própria (`nome-do-cliente/index.html`) com os dados dentro.
- `assets/proposta.css` e `assets/proposta.js` são o modelo visual de todas as propostas. Mudou ali, muda em todas.
- `ferramentas/gerar.js`: gera uma proposta a partir de um JSON (`node ferramentas/gerar.js dados.json`). É o que o Claude usa.
- Campos opcionais de personalização: `diagnostico` ([{titulo, texto}]) e `ideias` ([texto]).
