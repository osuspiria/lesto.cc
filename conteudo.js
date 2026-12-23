// Todo o conteúdo do site está aqui. Para acrescentar um projeto, copia um bloco
// de "projetos" e preenche. Fotos vão para a pasta fotos/ (ver CLAUDE.md).
window.LESTO = {

  // entrada no topo (tema teletexto): "aproximadamente 0,99 pessoa" — o número oscila à volta de 1 e nunca dá 1,00 — e uma linha por baixo
  entrada: {
    pt: { antes: 'aproximadamente', unidade: 'pessoa', linha: '' },   // linha: segunda linha, por baixo (vazia = não aparece)
    en: { antes: 'approximately', unidade: 'person', linha: '' }
  },

  sobre: {
    pt: [
      'oleg genchev-yermak (nikolaev, 1993).',
      'porto.',
      'tens uma ideia e ainda não sabes como a pôr a funcionar? escreve-me.',
      'membro do coletivo kindergarten.',
      'isto é um arquivo.',
      'ping@lesto.cc'
    ],
    en: [
      'oleg genchev-yermak (nikolaev, 1993).',
      'porto.',
      'got an idea and don’t know yet how to make it work? write to me.',
      'member of the kindergarten collective.',
      'this is an archive.',
      'ping@lesto.cc'
    ]
  },

  contacto: {
    email: 'ping@lesto.cc',
    instagram: 'lesto.cc',
    github: '',
    pt: 'tens uma ideia e ainda não sabes como a pôr a funcionar? escreve-me.',
    en: 'got an idea and don’t know yet how to make it work? write to me.'
  },

  projetos: [
    {
      titulo: 'carried by light | held by the eyes',
      local: 'Bussaco · Lisboa',
      data: { pt: 'novembro 2026', en: 'november 2026' },
      tipo: { pt: 'infraestrutura de dados, instalação, website', en: 'data infrastructure, installation, website' },
      com: 'Bruno José Silva',
      link: 'https://broteria.org/pt/eventos/700-carried-by-light-held-by-the-eyes-bruno-jose-silva', fotos: ['fotos/bussaco-0.jpg', 'fotos/bussaco-1.jpg', 'fotos/bussaco-2.jpg', 'fotos/bussaco-3.jpg', 'fotos/bussaco-4.jpg', 'fotos/bussaco-5.jpg', 'fotos/bussaco-6.jpg'],
      texto: {
        pt: 'um sensor PAR numa árvore da mata do bussaco mede a luz e envia uma leitura por minuto. a leitura passa pela base, chega ao servidor e segue para a galeria da brotéria, em lisboa, onde um raspberry pi comanda uma esfera de luz e mostra um dashboard num ecrã. no site há outro dashboard, para percorrer as leituras dia a dia.',
        en: 'a PAR sensor on a tree in the bussaco forest measures light and sends one reading per minute. the reading goes through the base, reaches the server and continues to the brotéria gallery, in lisbon, where a raspberry pi drives a light sphere and shows a dashboard on a screen. the website has another dashboard, to browse the readings day by day.'
      },
      capaPos: '50% 78%',
      // esquema na janela: ver CLAUDE.md → "Esquema"
      esquema: {
        cada: 60,
        nos: [
          { id: 'sensor', x: .5, y: 0, t: { pt: 'sensor PAR · árvore', en: 'PAR sensor · tree' } },
          { id: 'base', de: 'sensor', x: .5, y: 1, t: 'base aranet' },
          { id: 'vps', de: 'base', via: 'mqtt', x: .5, y: 2, t: { pt: 'servidor · mosquitto', en: 'server · mosquitto' } },
          { id: 'pi', de: 'vps', via: 'mqtt', x: .3, y: 3, t: 'raspberry pi' },
          { id: 'site', de: 'vps', x: .78, y: 3, t: 'site · dashboard' },
          { id: 'esfera', de: 'pi', x: .17, y: 4, t: { pt: 'esfera de luz', en: 'light sphere' } },
          { id: 'ecra', de: 'pi', x: .46, y: 4, t: { pt: 'ecrã', en: 'screen' } }
        ]
      }
    },
    {
      titulo: 'fluxo',
      local: 'Braga',
      data: { pt: 'junho 2025', en: 'june 2025' },
      tipo: { pt: 'instalação interativa', en: 'interactive installation' },
      com: 'coletivo kindergarten',
      link: '',
      fotos: ['fotos/fluxo-1.jpg', 'fotos/fluxo-0.jpg', 'fotos/fluxo-2.jpg', 'fotos/fluxo-3.jpg', 'fotos/fluxo-4.jpg', 'fotos/fluxo-5.jpg', 'fotos/fluxo-6.jpg'],
      videos: ['https://www.youtube.com/watch?v=J-SL541mAvs'],
      texto: { pt: '', en: '' }
    },
    {
      titulo: 'até que a terra nos separe',
      local: 'Porto',
      data: { pt: 'novembro 2025', en: 'november 2025' },
      tipo: { pt: 'instalação interativa', en: 'interactive installation' },
      com: 'Bruno Rodrigues Martins',
      link: 'https://brunorodriguesmartins.com/#/work/ate-que-a-terra-nos-separe', fotos: ['fotos/aqtns-0.jpg', 'fotos/aqtns-1.jpg', 'fotos/aqtns-2.jpg'], texto: { pt: '', en: '' }
    },
    {
      titulo: 'https://muro265.pt',
      local: 'Porto',
      data: { pt: '2024', en: '2024' },
      tipo: { pt: 'apoio criação website e infra', en: 'support with website creation and infra' },
      com: 'Constança Veiga',
      link: 'https://muro265.pt', fotos: ['fotos/muro265-1.jpg', 'fotos/muro265-0.jpg'], texto: { pt: '', en: '' }
    },
    {
      titulo: 'cacifo',
      local: 'Braga',
      data: { pt: 'agosto 2025', en: 'august 2025' },
      tipo: { pt: 'instalação sonora dentro de um cacifo de escola', en: 'sound installation inside a school locker' },
      com: 'Cosmic Burger',
      link: '', fotos: ['fotos/cacifo-0.jpg', 'fotos/cacifo-1.jpg', 'fotos/cacifo-2.jpg', 'fotos/cacifo-3.jpg', 'fotos/cacifo-4.jpg', 'fotos/cacifo-5.jpg', 'fotos/cacifo-6.jpg'], texto: { pt: '', en: '' }
    },
    {
      titulo: 'pathos',
      local: 'Braga',
      data: { pt: 'setembro 2023', en: 'september 2023' },
      tipo: { pt: 'circuito, instalações interativas', en: 'circuits, interactive installations' },
      com: 'coletivo kindergarten',
      link: '', fotos: ['fotos/pathos-0.jpg', 'fotos/pathos-1.jpg', 'fotos/pathos-2.jpg'], texto: { pt: '', en: '' }
    }
  ]
};
