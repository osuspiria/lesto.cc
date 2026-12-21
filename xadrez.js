// lesto.cc — problema de xadrez do dia (página P300 do teletexto).
// Um problema por dia, pela ordem desta lista; quando chega ao fim, recomeça.
// Para acrescentar: mais uma linha com
//   de   — de onde vem a posição (partida, cilada, nome do mate), em minúsculas, pt e en
//   fen  — a posição em FEN; quem joga é quem está na vez no FEN (w = brancas, b = pretas)
//   mate — em quantos lances
//   sol  — a solução em notação inglesa (K Q R B N); no site, em português, aparece R D T B C
// Todas as posições desta lista foram verificadas por força bruta: o primeiro lance é o único que dá mate nesse número de lances.
window.LESTO_XADREZ = [
  { de: { pt: 'morphy – duque de brunswick e conde isouard, paris 1858', en: 'morphy – duke of brunswick and count isouard, paris 1858' }, fen: '4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 16', mate: 2, sol: 'Qb8+ Nxb8 Rd8#' },
  { de: { pt: 'cilada de blackburne', en: 'blackburne shilling trap' }, fen: 'r1b1kbnr/pppp1Npp/8/8/3nq3/8/PPPPBP1P/RNBQKR2 b Qkq - 1 7', mate: 1, sol: 'Nf3#' },
  { de: { pt: 'anderssen – kieseritzky, londres 1851 ("a imortal")', en: 'anderssen – kieseritzky, london 1851 ("the immortal")' }, fen: 'r1bk2nr/p2p1pNp/n2B4/1p1NP2P/6P1/3P1Q2/P1P1K3/q5b1 w - - 1 22', mate: 2, sol: 'Qf6+ Nxf6 Be7#' },
  { de: { pt: 'cilada do gambito englund', en: 'englund gambit trap' }, fen: 'r1b1k1nr/pppp1ppp/2n5/4P3/8/2Q2N2/PqP1PPPP/RN2KB1R b KQkq - 0 8', mate: 1, sol: 'Qc1#' },
  { de: { pt: 'mate de légal', en: 'légal’s mate' }, fen: 'rn1qkbnr/ppp2p1p/3p2p1/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 6', mate: 2, sol: 'Bxf7+ Ke7 Nd5#' },
  { de: { pt: 'cilada do gambito de budapeste', en: 'budapest gambit trap' }, fen: 'r1b1k2r/ppppqppp/2n5/4n3/1PP2B2/5N2/1P1NPPPP/R2QKB1R b KQkq - 0 8', mate: 1, sol: 'Nd3#' },
  { de: { pt: 'schulder – boden, londres 1853 (mate de boden)', en: 'schulder – boden, london 1853 (boden’s mate)' }, fen: '2k1rb1r/ppp3pp/2n2q2/3B1b2/5P2/2P1BQ2/PP1N1P1P/2KR3R b - - 0 14', mate: 2, sol: 'Qxc3+ bxc3 Ba3#' },
  { de: { pt: 'cilada da caro-kann', en: 'caro-kann trap' }, fen: 'r1bqkb1r/pp1npppp/2p2n2/8/3PN3/8/PPP1QPPP/R1B1KBNR w KQkq - 3 6', mate: 1, sol: 'Nd6#' },
  { de: { pt: 'mate abafado (o legado de philidor)', en: 'smothered mate (philidor’s legacy)' }, fen: '5r1k/6pp/7N/8/2Q5/8/8/6K1 w - - 0 1', mate: 2, sol: 'Qg8+ Rxg8 Nf7#' },
  { de: { pt: 'mate do louco', en: 'fool’s mate' }, fen: 'rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2', mate: 1, sol: 'Qh4#' },
  { de: { pt: 'mate de anastasia', en: 'anastasia’s mate' }, fen: '5r1k/4Nppp/8/7Q/3R4/8/5PPP/6K1 w - - 0 1', mate: 2, sol: 'Qxh7+ Kxh7 Rh4#' },
  { de: { pt: 'mate do pastor', en: 'scholar’s mate' }, fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4', mate: 1, sol: 'Qxf7#' },
  { de: { pt: 'mate do corredor', en: 'back-rank mate' }, fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1', mate: 1, sol: 'Rd8#' },
  { de: { pt: 'mate árabe', en: 'arabian mate' }, fen: '7k/1R6/5N2/8/8/8/8/6K1 w - - 0 1', mate: 1, sol: 'Rh7#' },
];
