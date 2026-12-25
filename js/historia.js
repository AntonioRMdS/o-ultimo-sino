/* A HISTÓRIA: cenas, pistas e mistérios. Para mudar um texto, edite só este arquivo.
   Cena = {paginas:[{quem, img | fig, filtro (sepia, cinza, escuro), txt, perguntas:[[botão, resposta, fig]]}], opcoes:[[botão, decisão, efeito]], depois:{decisão:{quem, img, txt}}}
   Aparece depois da vitória no local de mesmo nome (vila e santuário abrem pelo mapa). "antes_<local>" vem antes da luta.
   Trocas no texto: {fala} saudação por raça · {nome} herói · {final} desfecho de Tobias. */
const torreDes = (x, y, s, v) => `<g transform="translate(${x} ${y}) scale(${s} ${v ? -s : s})"><path d="M-9 0V-34L0-48 9-34V0M-9-34H9M-3 0V-10H3V0"/></g>`;
const FIGURAS = {
  desenho:`<svg viewBox="0 0 360 240" role="img" aria-label="Desenho infantil de sete torres, uma delas de cabeça para baixo, e uma figura sem rosto"><rect width="360" height="240" fill="#e8d9b8"/><path d="M0 0H360V9L0 14ZM0 240H360V228L0 234Z" fill="#d3bf95"/><g fill="none" stroke="#5a3b46" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${torreDes(42,150,1.05)}${torreDes(86,140,1.2)}${torreDes(132,152,1)}${torreDes(228,150,1.1)}${torreDes(274,142,1.2)}${torreDes(320,152,1)}<path d="M14 153Q180 143 346 154"/></g><g fill="none" stroke="#b4493a" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round">${torreDes(180,152,1.25,1)}</g><g fill="none" stroke="#2f2436" stroke-width="3" stroke-linecap="round"><circle cx="180" cy="66" r="17"/><path d="M180 83V122M180 94L158 110M180 94L202 110M180 122L168 143M180 122L192 143"/></g></svg>`,
  moeda:`<svg viewBox="0 0 360 240" role="img" aria-label="Moeda de prata com um sino e uma corda cortada"><rect width="360" height="240" fill="#2c2330"/><path d="M0 176Q90 150 190 172T360 160V240H0Z" fill="#3d2f38"/><path d="M40 206q22-12 44 0-6 14-24 13-18-2-20-13ZM270 204q24-12 46 2-8 12-26 11-17-3-20-13Z" fill="#251c28"/><ellipse cx="182" cy="196" rx="88" ry="12" fill="#1b141f"/><circle cx="180" cy="116" r="78" fill="#8f93a3"/><path d="M180 38a78 78 0 0 1 0 156 88 88 0 0 0 0-156Z" fill="#6b6f80"/><circle cx="178" cy="114" r="64" fill="#b9bdca" stroke="#7b7f90" stroke-width="4"/><path d="M178 70c-20 0-25 18-26 36-1 14-6 20-13 27h78c-7-7-12-13-13-27-1-18-6-36-26-36Z" fill="#5c6072"/><circle cx="178" cy="142" r="8" fill="#5c6072"/><path d="M178 70V58M171 47l5-7M181 49l4-9" stroke="#5c6072" stroke-width="6" stroke-linecap="round"/><path d="M130 82a58 58 0 0 1 34-24" fill="none" stroke="#eef0f6" stroke-width="5" stroke-linecap="round"/></svg>`,
  badalo:`<svg viewBox="0 0 360 240" role="img" aria-label="O badalo de bronze sobre a pedra"><rect width="360" height="240" fill="#221a33"/><path d="M180 0 300 240H60Z" fill="#4b3f6b" opacity=".45"/><path d="M50 176H310L338 240H22Z" fill="#565070"/><path d="M50 176H310L314 188H46Z" fill="#7b7596"/><g transform="rotate(-62 180 150)"><rect x="172" y="66" width="16" height="104" rx="6" fill="#4d9484"/><rect x="180" y="66" width="8" height="104" rx="4" fill="#35705f"/><circle cx="180" cy="60" r="15" fill="none" stroke="#4d9484" stroke-width="8"/><circle cx="180" cy="184" r="31" fill="#5fae9b"/><path d="M180 153a31 31 0 0 1 0 62 40 40 0 0 0 0-62Z" fill="#35705f"/><path d="M160 176a24 24 0 0 1 12-14" fill="none" stroke="#c9f0e2" stroke-width="5" stroke-linecap="round"/></g><g fill="#ffb26b"><circle cx="112" cy="118" r="2.5"/><circle cx="236" cy="96" r="3"/><circle cx="206" cy="64" r="2"/><circle cx="142" cy="84" r="2"/></g></svg>`,
};

const CENAS = {
  vila:{paginas:[
    {quem:'Irmã Odila', img:'cena_odila', txt:['{fala}', 'Há três noites o sino não toca. A vila fala baixo. Os cães abrem a boca e nada sai. As crianças esquecem palavras simples e param diante da própria casa, sem saber de quem é.']},
    {quem:'Irmã Odila', img:'cena_odila', txt:['O badalo foi arrancado. Siga a Estrada Velha e traga-o de volta, {nome}. E leve isto. É pouco, mas é o que temos.', 'Quando você já está de saída, ela olha para a torre: “O sineiro também não desceu.”'], perguntas:[
      ['O livro de registros', 'O livro da torre tem uma linha para cada badalada. Faltam as três últimas páginas. Foram tiradas com cuidado, por alguém que não queria estragar o resto.'],
      ['A escada da torre', 'Há sangue nos degraus e nenhum corpo. Você pergunta o que ela sabe do sineiro. Odila ajeita o véu, demora a responder e muda de assunto.'],
      ['O verso do sino', 'Odila copiou em um pano o que está gravado atrás do sino: “Não toque pela sétima vez.” Ela cuida da capela há quarenta anos e jura que nunca tinha visto aquilo.'],
      ['O desenho de uma criança', 'Uma criança da vila desenhou sete torres e uma figura sem rosto. Ninguém sabe dizer onde ela viu aquilo.', 'desenho']]}],
    opcoes:[['Aceitar a missão','inicio']]},

  estrada:{paginas:[
    {quem:'A caravana', img:'lobo', txt:['O Alfa cai sem um som. Os outros lobos param no meio da estrada e farejam em volta, como se não reconhecessem o próprio território.', 'Adiante há uma caravana tombada. As pessoas estão vivas, sentadas na lama, e nenhuma sabe de onde veio. Um homem procura alguém. Ele abre a boca para dizer o nome, e o nome não vem.']},
    {quem:'A moeda de prata', fig:'moeda', txt:['Entre marcas de botas brilha uma moeda antiga, com um sino e uma corda cortada. É o selo da Ordem dos Sineiros, extinta há mais de duzentos anos.', 'As botas seguem para o Bosque Cinzento.']}],
    opcoes:[['Seguir as pegadas','nada']]},

  bosque:{paginas:[
    {quem:'Tobias Mão-Leve', img:'cena_tobias', txt:['Chega, chega! Eu roubei o badalo, sim. O Sineiro pagou em prata velha e mandou deixar em Santar. Ele sabia a hora exata em que ninguém estaria olhando.', 'Gastei parte da prata antes de me arrepender. O resto era para ela.', 'Atrás de um tronco, uma menina risca a terra com um graveto. Ela não levanta os olhos.']},
    {quem:'Tobias Mão-Leve', img:'cena_tobias', txt:['Minha filha está perdendo a fala, e disseram que havia cura. Deixe-me levá-la para casa e eu abro a porta dos fundos da torre para você.'], perguntas:[
      ['O que a menina desenha', 'Sete torres, sempre as mesmas. É o traço do desenho de Pedraclara. Uma delas está de cabeça para baixo, com a ponta enterrada no chão.', 'desenho'],
      ['Quando ela começou', '“Semanas antes de o sino parar. Ela acordava de noite e riscava a parede. Nunca saiu da vila. Nunca viu torre nenhuma além da nossa.”'],
      ['O homem que pagou', '“Usava uma máscara de bronze. Não parecia mau, parecia cansado. Perguntou o nome da minha filha e pediu que eu repetisse, como quem tem medo de esquecer.”']]}],
    opcoes:[['Deixar Tobias ir','poupar','Ele abre a porta dos fundos: o Sineiro começa com 6 de vida a menos.'],['Entregá-lo à Guarda','entregar','A Guarda paga 60 de ouro e a Insígnia da Guarda.']]},

  gruta:{paginas:[
    {quem:'A Fera da Gruta', img:'fera', txt:['A Fera tomba, e a pedra das costas se racha. Por dentro há lascas de bronze, crescidas na carne como espinhos.', 'Na parede, runas de Kar-Dûm: “Quando o primeiro sino cair, a carne lembrará aquilo que a mente esqueceu.”']},
    {quem:'Uma lembrança alheia', img:'cena_torre', filtro:'sepia', txt:['Você toca o bronze e vê uma torre, de dia. Um sineiro jovem ri com um menino no colo e o deixa puxar a corda.', '“Devagar”, ele diz, e fala o nome do menino. Você vê a boca se mexer. O nome não tem som.']}],
    opcoes:[['Sair da gruta','nada']]},

  santuario:{paginas:[
    {quem:'Santuário Mudo', img:'npc_santuario', txt:['A Ordem dos Sineiros estudava aqui. Nas paredes há seis torres entalhadas, cada uma com o nome de um lugar. Ao lado, um sétimo sino, sem torre nenhuma, e uma frase: “Os de Kar-Dûm não dirão onde.”', 'Debaixo do altar, um sino do tamanho de um punho treme quando você se aproxima. Ele não faz som.']}],
    opcoes:[['Encostar o ouvido','ouvir','Ganha 2 pontos de atributo.'],['Levar o sino','levar','Recebe 2 cópias de Sineta de Mão e 30 de ouro.']],
    depois:{
      ouvir:{quem:'Uma lembrança alheia', img:'npc_santuario', filtro:'sepia', txt:['Você não escuta nada. Em vez disso, lembra: um pão partido ao meio, uma mulher que canta enquanto trabalha, um inverno que você nunca viveu. A lembrança tem séculos e não é sua.', 'Quando ela passa, você demora um instante para recordar o nome da rua onde cresceu.']},
      levar:{quem:'O sino de bolso', img:'npc_santuario', txt:['O sino cabe na mão e pesa como um martelo. Enquanto você se afasta, as torres da parede parecem seis pessoas à espera da sétima.']}}},

  ruinas:{paginas:[
    {quem:'Santar', img:'cena_santar', txt:['Mesas postas, portas abertas, cartas começadas sobre as escrivaninhas. Um homem estende uma moeda para um balcão vazio. Uma mulher para diante da própria porta e não a reconhece.', 'São pessoas de quem tiraram a memória. As mais antigas esqueceram até o próprio corpo, e delas só restam os ossos.'], perguntas:[
      ['A Biblioteca', 'Os registros falam da Primeira Voz, que deu nome às coisas. Quando ela desapareceu, os nomes começaram a sumir. Na margem, em outra letra: “Os sinos não destroem a Quietude. Só a mantêm do lado de fora.”'],
      ['A Casa do Sineiro', 'Três cadeiras, três canecas, um casaco pequeno no gancho. No batente, a altura de uma criança marcada ano após ano, até parar. O nome ao lado das marcas foi gasto de tanto alguém passar o dedo. Sobre a mesa, um diário assinado: Morvane.']]},
    {quem:'A Câmara do Sino', fig:'badalo', txt:['O badalo está sobre a pedra, ainda morno. Quando você o ergue, os Calados se deitam, um por um, como quem finalmente pode dormir. Alguns movem os lábios e, pela primeira vez em décadas, sai voz.', '“Ele ainda está lá embaixo”, diz um velho. Quando você pergunta quem, ele já fechou os olhos.', 'Ao norte, a torre acende uma única janela.']}],
    opcoes:[['Seguir para a torre','nada']]},

  antes_torre:{paginas:[
    {quem:'Morvane', img:'cena_morvane', txt:['O homem da máscara não se levanta. Olha para o badalo na sua mão.', '“Antes de pôr isso de volta, {nome}, me diga: você sabe o que cada badalada custa? Uma lembrança. De alguém que a ouviu. Há séculos. Os de Kar-Dûm sabiam e não contaram a ninguém.”'], perguntas:[
      ['Perguntar por Santar', '“Eu guardava o sino de lá. Uma mulher subiu com uma criança nos braços e implorou que eu não tocasse naquela noite. Não acreditei. Então ouvi, de dentro do sino, a voz do meu filho. Desci para procurá-lo. Quando voltei, o badalo tinha sumido, e a cidade já não sabia o próprio nome.”'],
      ['Perguntar pela família', 'Ele leva a mão à máscara. “Isto é um pedaço do sino de Santar. Sem ele, ninguém se lembraria de mim. Nem eu.” A mão desce. “Não lembro mais o rosto do meu filho. Só a voz. Ela ainda me chama.”'],
      ['Perguntar pelo pacto', '“A Quietude prometeu devolver o que perdi. Em vez disso, me mostrou a verdade: a memória de Santar está presa no bronze. Se os sinos se calarem, ela volta.” E o resto do mundo? “O resto do mundo nunca perguntou por eles.”'],
      ['Falar de Irmã Odila', '“Vinte anos puxei a corda desta torre. Ela me trazia pão e nunca perguntou nada.” Ele fica em silêncio. “Diga que o pão era bom.”']]},
    {quem:'Morvane', img:'cena_morvane', txt:['O sino sem badalo começa a vibrar sozinho. Vultos sobem pela escada, gente que ninguém mais lembra.', 'Morvane se levanta. “Você quer salvar uma vila”, diz. “Eu quero devolver uma cidade.”']}],
    opcoes:[['Enfrentar Morvane','lutar'],['Voltar ao mapa','recuar']]},

  torre:{paginas:[
    {quem:'A máscara', img:'dobre', txt:['A máscara se parte. Debaixo dela não há rosto, só uma sombra que repete um nome. É o nome do filho.', 'Antes de sumir, ele põe na sua mão um pedaço de bronze com uma frase gravada: “O último sino não deve ser encontrado. Deve ser lembrado.”']},
    {quem:'A badalada', img:'cena_torre', txt:['Você prende o badalo e puxa a corda. O som atravessa Valdoria inteira. Em Pedraclara, um cão late, alguém ri, alguém chora alto pela primeira vez em dias.', '{final}']},
    {quem:'A resposta', img:'cena_torre', txt:['Então vem o silêncio entre um toque e outro. Muito longe, do lado de Eldrath, outro sino deveria responder. Ele não responde.', 'Os outros respondem, um após o outro. Até o de Santar, que não tem badalo há décadas.']},
    {quem:'O sexto sino', img:'cena_torre', filtro:'cinza', txt:['Por último, atrasado, Eldrath toca. É o sexto.', 'No horizonte, uma região inteira perde as cores. As árvores continuam de pé e os rios seguem correndo, mas nenhuma criatura se move.']},
    {quem:'Uma voz antiga', img:'cena_torre', filtro:'escuro', txt:['A voz vem da escuridão, e não é a de Morvane.', '“Finalmente... vocês se lembraram de mim.”', 'Fim da Primeira Crônica.']}],
    opcoes:[['Continuar explorando Valdoria','nada']]},
};
const FINAIS = {poupar:'Tobias ergue a filha nos ombros para ela ouvir melhor.', entregar:'Na cadeia, Tobias conta as badaladas. Na praça, uma menina pergunta por ele.'};

/* Diário: cada mistério abre quando o local é concluído; "resposta" aparece quando outro local é concluído. */
const MISTERIOS = [
  {local:'vila', t:'Quem roubou o badalo, e por que o sineiro sumiu?', resposta:['torre','Tobias roubou, a mando do próprio sineiro. Morvane guardava a torre de Pedraclara desde a queda de Santar.']},
  {local:'estrada', t:'O que a Ordem dos Sineiros, extinta há séculos, tem a ver com o roubo?'},
  {local:'bosque', t:'Como uma criança que nunca saiu da vila conhece as sete torres?'},
  {local:'gruta', t:'De quem é o filho cujo nome não tem som?', resposta:['torre','De Morvane. O nome existe só na sombra que ficou dele.']},
  {local:'santuario', t:'Se há seis torres, onde está o sétimo sino?'},
  {local:'ruinas', t:'Quem ainda está debaixo de Santar?'},
  {local:'torre', cenas:['antes_torre'], t:'Se a Quietude vive do esquecimento, por que os sinos também fazem esquecer?'},
  {local:'torre', cenas:['torre'], t:'De quem é a voz que falou depois do sexto sino?'},
];
