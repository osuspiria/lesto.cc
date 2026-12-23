# lesto.cc — instruções para o Claude Code

Site estático (HTML + CSS + JavaScript, sem build). Publicado no GitHub Pages a partir do ramo `main`, domínio `lesto.cc` (ficheiro `CNAME`).

## Ficheiros
- `conteudo.js` — **todo o conteúdo**: nome, sobre, contacto e a lista `projetos`. Quase todos os pedidos mexem só aqui.
- `fotos/` — imagens dos projetos.
- `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` — ícone do site: a pessoa em blocos do logótipo (sem o pé), azul-ciano sobre preto.
- `index.html`, `style.css`, `app.js` — estrutura, estilo e comportamento. Não mexer salvo pedido explícito.

## Acrescentar um cartão de projeto
Quando o Oleg disser "acrescenta um cartão…":
1. Acrescenta um objeto no **início** do array `projetos` em `conteudo.js`, com esta forma:
   ```js
   {
     titulo: 'Nome da peça',
     local: 'Cidade',
     data: { pt: 'março 2026', en: 'march 2026' },
     tipo: { pt: 'instalação sonora', en: 'sound installation' },
     com: 'artista ou coletivo',
     link: 'https://…',            // site da peça/artista ('' se não houver)
     fotos: ['fotos/nome-1.jpg', 'fotos/nome-2.jpg'],  // a 1.ª é a capa; o cartão mostra só a 1.ª ([] se não houver)
     videos: ['https://youtu.be/J-SL541mAvs'],          // opcional: links do YouTube (youtu.be, watch?v=, shorts/, embed/)
     texto: { pt: '', en: '' }     // descrição opcional; parágrafos separados por linha em branco
   }
   ```
2. Escreve sempre PT (português de Portugal, minúsculas no tipo/data) **e** EN (também em minúsculas: `june 2025`, nunca `June 2025`). Se faltar a tradução, traduz tu.
3. Não inventes informação. Campos desconhecidos ficam `''`. Mantém o texto do Oleg tal como ele escreveu (corrige só gralhas óbvias e avisa).
4. Fotos: copia para `fotos/`, nome em minúsculas sem espaços nem acentos (`nome-da-peca-1.jpg`), converte para JPG e reduz para no máximo 1600 px no lado maior (qualidade ~82). Ex.: `sips -Z 1600 -s format jpeg -s formatOptions 82 in.heic --out fotos/x.jpg` (macOS) ou `magick in.jpg -resize 1600x1600\> -quality 82 fotos/x.jpg`.
5. Vídeos: o campo `videos` é opcional (omite ou `[]` se não houver). Sem fotos, a capa do cartão é a miniatura do 1.º vídeo. O contador do cartão mostra fotos e vídeos (ex.: `6 · ▶ 1`). Na janela, os vídeos aparecem depois do texto e antes das restantes fotos (embed `youtube-nocookie.com`). Aberto como `file://` o YouTube recusa o leitor (erro 153, falta o Referer), por isso aí aparece a miniatura com ▶ a ligar para o YouTube; para testar o leitor embutido localmente usa `python -m http.server` e abre `http://localhost:8000`.
6. Testa localmente abrindo `index.html` no browser (funciona sem servidor).
7. `git add -A && git commit -m "projeto: <titulo>" && git push`. O site atualiza em ~1 minuto.

## Esquema
Um projeto pode ter um campo `esquema`: caixas ligadas por linhas, desenhadas em código. A capa do cartão é a 1.ª foto, como nos outros projetos (o esquema só é capa se não houver fotos nem vídeos). Na janela, o esquema fica no topo e as fotos (de processo, sem tratamento) aparecem todas na galeria, pequenas, depois do texto. Ver o projeto `carried by light | held by the eyes` em `conteudo.js`.
- `capaPos` (opcional, em qualquer projeto): que parte da 1.ª foto aparece na capa 4:3 do cartão, como `object-position` de CSS (ex.: `'50% 100%'` = parte de baixo; por omissão, o centro).
- `cada`: segundos entre envios (relógio real). Nesse ritmo sai um impulso do primeiro nó e percorre as ligações; no canto aparece a contagem até ao próximo.
- `nos`: `{ id, de, via, x, y, t }` — `de` é o nó de onde vem a ligação (o primeiro não tem), `via` é a legenda da ligação (só aparece na janela; opcional), `x` de 0 a 1 (posição horizontal do centro), `y` é a linha (0, 1, 2…), `t` é o texto (string ou `{ pt, en }`), curto e em minúsculas.

## Aspeto de teletexto
O site tem só este aspeto (`data-theme="tt"`, fundo preto; os temas claro e escuro deixaram de ter botão, as regras antigas ainda estão no `style.css`). No lugar do botão de tema está a tecla `ig` (teclas do topo todas em minúsculas: sobre, língua, ig), que abre o Instagram de `contacto.instagram`; o Instagram já não aparece no cartão "sobre". Os mesmos cartões, mas cada um como um pequeno ecrã de teletexto — fundo preto, letra VT323 (`fontes/`), número de página no topo (P101 = projeto mais recente, depois por data; P200 = sobre), faixa de cor com o título, capa em mosaico de 8 cores (a fotografia original só aparece na janela, ao abrir o cartão; no cartão fica sempre o mosaico). No topo, em vez do osciloscópio: uma linha fina com `P100` à esquerda e data e hora à direita; por baixo, uma pessoa em blocos a quem falta um bloco, o pé direito, que aparece um segundo em cada quatro (`TTM`, `TTF`, `ttFoot` em `app.js`), seguida do logótipo em blocos, "aproximadamente 0,99 pessoa" (textos em `entrada` no `conteudo.js`; o número varia e nunca dá 1,00; `linha` é uma segunda linha opcional, agora vazia). Regras no fim de `style.css`; o mosaico é desenhado por `mosaic()` em `app.js`. Não precisa de alterações quando se acrescenta um projeto.

## Frasco
O bicho (circuito integrado) e o multímetro voador estão fechados num frasco ao canto de baixo, à direita, com a etiqueta "em manutenção". Um clique no frasco solta-os durante um minuto (a etiqueta mostra a contagem); depois, ou com outro clique, voltam para dentro. No telemóvel (até 640 px) o frasco não está fixo no ecrã: fica no fim da página, depois dos cartões, e só se vê ao chegar ao fundo. Os dois estão desenhados em blocos de teletexto (cores puras, sem cantos redondos). Código junto ao do bicho em `app.js` (`jail`, `caged`, `jarBox`); estilo `.jar` no fim de `style.css`.

## Espalhado / arrumado
Na linha fixa do fundo do ecrã (teclas de cor, como no teletexto) há `baralhar` (espalha de novo, ao acaso), `alinhar` (linhas direitas) e `topo` (volta ao início). Nos dois casos a ordem é por data (`data.pt`: ano e mês), do mais recente para o mais antigo. Espalhados: direitos (sem inclinação), com posições ao acaso aos saltos de uma célula de 24 px, podendo sobrepor-se um pouco; o mais recente fica perto do início e por cima, o mais antigo vai para o fundo. Arrumados: linhas direitas, sem inclinação, com o "sobre" no fim. A escolha fica guardada no browser. Por omissão: espalhado.

## Xadrez (P300)
Cartão com o problema de xadrez do dia. **Está fora da página principal**: só aparece quando o endereço é `lesto.cc/#xadrez` (condição na constante `XQ` em `app.js`; para o voltar a pôr na página principal, tirar o teste ao `location.hash`). A lista está em `xadrez.js` (`window.LESTO_XADREZ`): um problema por dia, pela ordem da lista, e recomeça no fim. Cada linha: `de` (origem, `{ pt, en }`), `fen` (quem joga é quem está na vez no FEN), `mate` (em quantos lances), `sol` (solução em notação inglesa K Q R B N; em português o site mostra R D T B C). Tabuleiro em blocos, peças em letras (maiúsculas brancas, minúsculas e amarelo pretas). Um clique no cartão alterna "revelar"/solução. Antes de acrescentar um problema, verificar que a solução é única (as da lista foram verificadas por força bruta com `chess.js`). Sem `xadrez.js` ou com a lista vazia o cartão não aparece. Código: `xadrezHTML()` em `app.js`; estilo `.xb`, `.card.xadrez` no fim de `style.css`.

## Outros pedidos comuns
- Editar/remover projeto: edita/apaga o bloco correspondente em `conteudo.js`.
- Mudar texto do "sobre" ou contactos: `sobre` / `contacto` em `conteudo.js`.

## Estilo (não alterar sem pedido)
Fonte Archivo; fundo #f3f2f2 / tinta #201e1d (escuro: #171615 / #f3f2f2); acento rosa #fb72f3; cantos retos, contornos de 2px, sombras sólidas deslocadas. Imagens a cores.
