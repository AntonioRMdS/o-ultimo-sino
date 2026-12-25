/* O ÚLTIMO SINO: todo o conteúdo do jogo. Para criar raça, classe, carta, item, inimigo ou local,
   acrescente um registro aqui; o motor (motor.js) e as telas (telas.js) leem estas tabelas.

   EFEITO = [operação, alvo, n, extra]
   Alvos: T escolhido · H meu herói · EH herói inimigo · S a própria criatura · A* minhas criaturas · A+ todos os meus
          Ar minha criatura aleatória · E* criaturas inimigas · E+ todos os inimigos · Er inimigo aleatório · Ec criatura inimiga aleatória
   Operações: dano cura armadura compra mana sino invoca(n=id,extra=qtd) melhora([atq,vida]) impeto_atq(só no turno)
              veneno sangra congela escudo silencia destroi arma([atq,uso,veneno]) revive
   Texto: $n = dano (soma bônus) · &n = cura (soma bônus) */

const PALAVRAS = {
  guarda:['Guardião','Os inimigos precisam atacar esta criatura primeiro.'],
  impeto:['Ímpeto','Pode atacar no turno em que entra.'],
  escudo:['Escudo','Ignora o próximo dano que receber.'],
  furtivo:['Furtivo','Não pode ser alvo até atacar.'],
  regen:['Regeneração','Recupera vida no início do seu turno.'],
  furia:['Fúria','Ganha ataque sempre que sobrevive a um dano.'],
  peconha:['Peçonha','Envenena quem ela fere.'],
  dreno:['Dreno','O dano que causa cura o seu herói.'],
  magia:['Poder mágico','Aumenta o dano dos seus feitiços.'],
  veneno:['Veneno','Sofre esse dano no início do próprio turno; depois cai 1.'],
  sangra:['Sangramento','Sofre esse dano cada vez que ataca.'],
  gelo:['Congelado','Não ataca no próximo turno.'],
  silencio:['Silêncio','Remove palavras-chave, bônus e efeitos da criatura.'],
};

const ATRIBUTOS = {
  forca:['Força','A cada 4 pontos: +1 de dano com armas e cartas de Habilidade.'],
  intel:['Inteligência','A cada 4 pontos: +1 de dano com Feitiços.'],
  agil:['Agilidade','A cada 4 pontos: +1 carta na mão inicial.'],
  vital:['Vitalidade','Cada ponto: +1 de vida máxima.'],
  espir:['Espírito','A cada 4 pontos: +1 em todas as curas. A cada 2: +1 de armadura inicial.'],
};

const RACAS = {
  humano:{nome:'Humano',lema:'Versáteis e teimosos',hist:'Ergueram Valdoria em volta dos sinos e juraram nunca deixá-los calar.',
    attr:{forca:1,intel:1,agil:1,vital:1,espir:1},mods:{},afin:'Sem fraquezas',limite:'Sem especialidade',
    poder:{nome:'Determinação',txt:'Compra 1 carta e ganha 1 de mana neste turno.',fx:[['compra','H',1],['mana','H',1]]},
    fala:'Mais um filho de Valdoria. Que bom. Precisamos de quem ainda se importe.'},
  elfo:{nome:'Elfo',lema:'Magia e precisão',hist:'De Eldrath, onde as árvores guardam a memória das primeiras badaladas.',
    attr:{intel:2,agil:2},mods:{vidaMax:-2},afin:'Feitiços',limite:'−2 de vida',
    poder:{nome:'Visão da Lua',txt:'Compra 2 cartas.',fx:[['compra','H',2]]},
    fala:'Eldrath mandou alguém, enfim? A floresta também ouviu o silêncio, então.'},
  anao:{nome:'Anão',lema:'Defesa e forja',hist:'Em Kar-Dûm fundiram o bronze dos sete sinos. Só eles sabem rachá-lo.',
    attr:{vital:3,forca:1},mods:{armaIni:1},afin:'Armadura',limite:'Pouca agilidade',
    poder:{nome:'Pele de Pedra',txt:'Ganha 6 de armadura.',fx:[['armadura','H',6]]},
    fala:'Um anão! Foi seu povo que fundiu o nosso sino. Talvez saiba por que ele se partiu.'},
  orc:{nome:'Orc',lema:'Força bruta',hist:'As tribos de Grimgor marcham ao som de tambores e desconfiam do bronze.',
    attr:{forca:3,vital:2},mods:{},afin:'Habilidades e armas',limite:'Pouca magia',
    poder:{nome:'Grito de Grimgor',txt:'Suas criaturas ganham +2 de ataque neste turno.',fx:[['impeto_atq','A*',2]]},
    fala:'Não vou fingir que a vila não está com medo de você. Eu não estou.'},
  draconato:{nome:'Draconato',lema:'Sangue elemental',hist:'Nascidos em Drakhar, trazem no peito uma brasa que nunca dormiu.',
    attr:{forca:2,intel:2},mods:{},afin:'Dano em área',limite:'Pouco espírito',
    poder:{nome:'Sopro Ancestral',txt:'Causa 2 de dano a todas as criaturas inimigas.',fx:[['dano','E*',2]]},
    fala:'O calor que vem de você derreteu a geada da minha porta. Entre, por favor.'},
  morto:{nome:'Morto-vivo',lema:'A morte como ofício',hist:'Em Nythar os mortos acordam quando um sino falha. Você acordou ontem.',
    attr:{espir:2,intel:2},mods:{vidaMax:1},afin:'Criaturas que caem',limite:'Curas desconfiadas',
    poder:{nome:'Voltar do Pó',txt:'Revive a sua última criatura caída.',fx:[['revive','H',1]]},
    fala:'Você deveria estar debaixo da capela. Se está de pé, é porque o sino falhou mesmo.'},
  halfling:{nome:'Halfling',lema:'Sorte e passo leve',hist:'Dizem que nenhum halfling jamais chegou atrasado a uma badalada.',
    attr:{agil:3,espir:1},mods:{},afin:'Ritmo do sino',limite:'Pouca força',
    poder:{nome:'Ouvido Fino',txt:'O seu sino avança 2 passos.',fx:[['sino','H',2]]},
    fala:'Quase não vi você entrar. Isso pode nos salvar, sabia?'},
  sombrio:{nome:'Elfo sombrio',lema:'Venenos e sombras',hist:'Exilados sob a terra, aprenderam a viver onde nenhum sino alcança.',
    attr:{agil:2,intel:1,forca:1},mods:{vidaMax:-1},afin:'Veneno',limite:'−1 de vida',
    poder:{nome:'Beijo da Aranha',txt:'Aplica Veneno 3 em um inimigo.',alvo:'inimigo',fx:[['veneno','T',3]]},
    fala:'Seu povo vive no silêncio. Então sabe melhor do que nós o que está vindo.'},
};

const CLASSES = {
  guerreiro:{nome:'Guerreiro',lema:'Armadura, armas e pressão constante',attr:{forca:2,vital:1},
    poder:{nome:'Postura Firme',custo:2,txt:'Ganha 2 de armadura. Uma criatura sua ganha +1 de ataque neste turno.',fx:[['armadura','H',2],['impeto_atq','Ar',1]]},
    sinoTxt:'3 de armadura e +1 de ataque para suas criaturas neste turno.',sino:[['armadura','H',3],['impeto_atq','A*',1]],
    talentos:[
      {ramo:'Fúria',t:[['g_f1','Braço pesado','+1 de dano com Habilidades.',{danoHab:1}],['g_f2','Aço faminto','+1 de dano com armas.',{danoArma:1}],['g_f3','Avalanche','Sua Badalada também causa 1 de dano às criaturas inimigas.',{sino:[['dano','E*',1]]}]]},
      {ramo:'Muralha',t:[['g_m1','Placas grossas','Começa com +4 de armadura.',{armaIni:4}],['g_m2','Linha de escudos','Seus Guardiões têm +1 de vida.',{vidaGuarda:1}],['g_m3','Inabalável','Ganha 1 de armadura no início do turno.',{turno:[['armadura','H',1]]}]]}]},
  mago:{nome:'Mago',lema:'Feitiços e controle do campo',attr:{intel:2,espir:1},
    poder:{nome:'Fagulhas',custo:2,txt:'Causa 1 de dano a dois inimigos aleatórios.',fx:[['dano','Er',1],['dano','Er',1]]},
    sinoTxt:'1 de dano em um inimigo aleatório.',sino:[['dano','Er',1]],
    talentos:[
      {ramo:'Brasa',t:[['m_b1','Piromante','+1 de dano com Feitiços.',{danoFei:1}],['m_b2','Fagulha tripla','Fagulhas causa 1 de dano a mais um inimigo.',{poder:[['dano','Er',1]]}],['m_b3','Sino em chamas','Sua Badalada causa mais 2 de dano aleatório.',{sino:[['dano','Er',2]]}]]},
      {ramo:'Geada',t:[['m_g1','Manto de gelo','Começa com +3 de armadura.',{armaIni:3}],['m_g2','Toque gélido','Fagulhas também congela uma criatura inimiga.',{poder:[['congela','Ec',1]]}],['m_g3','Coração do inverno','Sua Badalada dá 2 de armadura e compra 1 carta.',{sino:[['armadura','H',2],['compra','H',1]]}]]}]},
  paladino:{nome:'Paladino',lema:'Proteção, cura e resistência',attr:{espir:2,vital:1},
    poder:{nome:'Mãos de Luz',custo:2,txt:'Cura &3 em um aliado.',alvo:'aliado',fx:[['cura','T',3]]},
    sinoTxt:'Cura &2 em todos os seus.',sino:[['cura','A+',2]],
    talentos:[
      {ramo:'Luz',t:[['p_l1','Voz serena','+1 em todas as curas.',{cura:1}],['p_l2','Fé diária','Cura 1 do seu herói no início do turno.',{turno:[['cura','H',1]]}],['p_l3','Eco sagrado','Sua Badalada dá Escudo a uma criatura sua.',{sino:[['escudo','Ar',1]]}]]},
      {ramo:'Vigília',t:[['p_v1','Primeiro posto','Começa com um Vigia em campo.',{comeca:'vigia'}],['p_v2','Ombro a ombro','Seus Guardiões têm +1 de vida.',{vidaGuarda:1}],['p_v3','Ordem do bronze','Sua Badalada dá +1/+1 a uma criatura sua.',{sino:[['melhora','Ar',[1,1]]]}]]}]},
  ladino:{nome:'Ladino',lema:'Veneno, furtividade e ritmo rápido',attr:{agil:2,forca:1},
    poder:{nome:'Unção',custo:2,txt:'Aplica Veneno 2 em um inimigo.',alvo:'inimigo',fx:[['veneno','T',2]]},
    sinoTxt:'Compra 1 carta.',sino:[['compra','H',1]],
    talentos:[
      {ramo:'Peçonha',t:[['l_p1','Dose dupla','+1 em todo Veneno que você aplica.',{veneno:1}],['l_p2','Mão treinada','Unção custa 1 a menos.',{poderCusto:1}],['l_p3','Névoa verde','Sua Badalada aplica Veneno 1 às criaturas inimigas.',{sino:[['veneno','E*',1]]}]]},
      {ramo:'Sombra',t:[['l_s1','Bolsos fundos','+1 carta na mão inicial.',{maoIni:1}],['l_s2','Fio perfeito','+1 de dano com armas.',{danoArma:1}],['l_s3','Golpe certeiro','+1 de dano com Habilidades.',{danoHab:1}]]}]},
};

/* tipo: criatura feitico habilidade equipamento reliquia · r: raridade 1 comum 2 rara 3 épica 4 lendária
   entra: ao entrar · cai: ao cair · sino: extra se esta carta causar a Badalada · alvo: que alvo ela pede */
const CARTAS = {};
const carta = (cls, id, nome, custo, tipo, r, arte, o) => CARTAS[id] = {id, cls, nome, custo, tipo, r, arte, txt:'', ...o};
const cr = (cls,id,nome,custo,atq,vida,r,arte,o={}) => carta(cls,id,nome,custo,'criatura',r,arte,{atq,vida,kw:{},...o});

// Neutras
cr('neutra','cao','Cão de Guarda',1,1,3,1,['lobo','mata','#8a6a4c'],{kw:{guarda:1}});
cr('neutra','recruta','Recruta de Pedraclara',1,2,2,1,['gente','luz',{pele:'#d9a07a',cab:'#5b3524',traje:'#7d8c99',cabeca:'elmo',arma:'lanca'}]);
cr('neutra','batedora','Batedora da Estrada',2,1,2,1,['gente','mata',{pele:'#a56b48',cab:'#2c1a18',traje:'#4f6b4a',cabeca:'capuz'}],{txt:'Ao entrar: compra 1 carta.',entra:[['compra','H',1]]});
cr('neutra','lanceiro','Lanceiro da Muralha',2,2,3,1,['gente','luz',{pele:'#e0ac85',cab:'#7a4526',traje:'#8f3d4a',cabeca:'elmo',arma:'lanca'}],{kw:{guarda:1}});
cr('neutra','corvo','Corvo do Campanário',2,2,2,1,['corvo','noite','#2b2433'],{txt:'Badalada: compra 1 carta.',sino:[['compra','H',1]]});
cr('neutra','javali','Javali do Brejo',3,3,2,1,['javali','mata','#6d4a3a'],{kw:{impeto:1}});
cr('neutra','curandeira','Curandeira Andarilha',3,2,3,1,['gente','luz',{pele:'#c98e68',cab:'#d8d0c4',traje:'#d9cdb4',cabeca:'veu'}],{txt:'Ao entrar: cura &3 em um aliado.',alvo:'aliado',entra:[['cura','T',3]]});
cr('neutra','mercenario','Mercenário de Kar-Dûm',3,3,4,1,['gente','brasa',{pele:'#cf8d68',cab:'#a8492b',barba:1,traje:'#6b5a52',cabeca:'elmo',arma:'machado'}]);
cr('neutra','trol','Trol da Ponte',4,3,5,2,['trol','noite','#6f8f86'],{kw:{regen:2}});
cr('neutra','golemsino','Golem de Bronze',4,3,5,2,['golem','luz','#6fae9c'],{kw:{guarda:1},txt:'Badalada: ganha Escudo.',sino:[['escudo','S',1]]});
cr('neutra','urso','Urso das Colinas',5,4,6,1,['urso','mata','#5a3d30'],{kw:{furia:1}});
cr('neutra','cavaleira','Cavaleira Errante',5,4,4,2,['gente','brasa',{pele:'#8a5a3e',cab:'#23151a',traje:'#c4b08a',cabeca:'elmo',arma:'espada'}],{kw:{escudo:1}});
cr('neutra','drake','Drake Jovem',6,5,5,3,['draco','brasa','#c2503f'],{txt:'Ao entrar: causa 3 de dano a um inimigo.',alvo:'inimigo',entra:[['dano','T',3]]});
cr('neutra','gigante','Gigante de Musgo',7,7,8,2,['trol','mata','#7d8f5b'],{kw:{guarda:1}});
carta('neutra','bandagem','Bandagens',1,'habilidade',1,['frasco','luz','#e8d9c4'],{alvo:'aliado',txt:'Cura &4 em um aliado.',fx:[['cura','T',4]]});
carta('neutra','sineta','Sineta de Mão',1,'feitico',2,['sino','noite','#d8a35c'],{txt:'O sino avança mais 1 passo. Compra 1 carta.',fx:[['sino','H',1],['compra','H',1]]});
carta('neutra','exorcizar','Calar',2,'feitico',2,['olho','cinza','#d8cfe0'],{alvo:'criaturaInimiga',txt:'Causa $1 de dano e silencia uma criatura.',fx:[['silencia','T',1],['dano','T',1]]});
carta('neutra','lanterna','Lanterna do Peregrino',2,'reliquia',2,['lanterna','noite','#f0b45e'],{turnos:4,txt:'Por 4 turnos: cura &2 do seu herói no início do turno.',fx:[['cura','H',2]]});
// Guerreiro
carta('guerreiro','talho','Talho Sangrento',1,'habilidade',1,['espada','brasa','#d9dde2'],{alvo:'criaturaInimiga',txt:'Causa $2 de dano e aplica Sangramento 2.',fx:[['dano','T',2],['sangra','T',2]]});
cr('guerreiro','escudeiro','Escudeira Leal',2,1,4,1,['gente','brasa',{pele:'#e3b18c',cab:'#b86a34',traje:'#7e8b97',cabeca:'elmo'}],{kw:{guarda:1}});
carta('guerreiro','golpe','Golpe Pesado',2,'habilidade',1,['machado','brasa','#c9ced6'],{alvo:'criaturaInimiga',txt:'Causa $5 de dano a uma criatura.',fx:[['dano','T',5]]});
carta('guerreiro','escudos','Erguer Escudos',2,'habilidade',1,['escudo','luz','#9d4152'],{txt:'Ganha 6 de armadura. Badalada: compra 1 carta.',fx:[['armadura','H',6]],sino:[['compra','H',1]]});
carta('guerreiro','machado','Machado de Guerra',3,'equipamento',1,['machado','noite','#b9c2cc'],{txt:'Arma 3/3: seu herói ataca com 3 de dano, três vezes.',fx:[['arma','H',[3,3]]]});
cr('guerreiro','estandarte','Porta-Estandarte',3,2,3,2,['gente','brasa',{pele:'#7d9759',cab:'#241b1b',presas:1,traje:'#8f3d4a',cabeca:'nada',arma:'bandeira'}],{txt:'Ao entrar: suas criaturas ganham +1 de ataque.',entra:[['melhora','A*',[1,0]]]});
cr('guerreiro','berserker','Berserker de Grimgor',4,3,5,2,['gente','brasa',{pele:'#6f8a4e',cab:'#c2503f',presas:1,traje:'#4b3431',cabeca:'nada',arma:'machado'}],{kw:{furia:2}});
carta('guerreiro','redemoinho','Redemoinho de Aço',4,'habilidade',1,['giro','brasa','#dfe3e8'],{txt:'Causa $2 de dano a todas as criaturas inimigas. Badalada: ganha 4 de armadura.',fx:[['dano','E*',2]],sino:[['armadura','H',4]]});
carta('guerreiro','sentenca','Sentença',3,'habilidade',3,['espada','cinza','#e9e4ee'],{alvo:'criaturaFerida',txt:'Destrói uma criatura inimiga ferida.',fx:[['destroi','T',1]]});
carta('guerreiro','martelo','Martelo do Sineiro',5,'equipamento',3,['martelo','luz','#6fae9c'],{txt:'Arma 4/3. Badalada: ganha 5 de armadura.',fx:[['arma','H',[4,3]]],sino:[['armadura','H',5]]});
cr('guerreiro','colosso','Colosso de Ferro',7,6,8,4,['golem','brasa','#8f98a3'],{kw:{guarda:1,escudo:1}});
// Mago
carta('mago','seta','Seta Arcana',1,'feitico',1,['raio','noite','#c79bf0'],{alvo:'inimigo',txt:'Causa $2 de dano. Badalada: causa mais $2.',fx:[['dano','T',2]],sino:[['dano','T',2]]});
carta('mago','gelo','Lasca de Gelo',2,'feitico',1,['gelo','gelo','#dff4fa'],{alvo:'inimigo',txt:'Causa $2 de dano e congela.',fx:[['dano','T',2],['congela','T',1]]});
cr('mago','aprendiz','Aprendiz da Torre',2,1,4,1,['gente','noite',{pele:'#e8bf9b',cab:'#7a3b5e',traje:'#5a4a8c',cabeca:'chapeu'}],{kw:{magia:1}});
cr('mago','runica','Guardiã Rúnica',3,2,3,1,['golem','gelo','#7d8fc2'],{kw:{guarda:1},txt:'Badalada: 2 de dano em um inimigo aleatório.',sino:[['dano','Er',2]]});
carta('mago','tomo','Tomo das Marés',3,'feitico',1,['livro','gelo','#4f7fa8'],{txt:'Compra 2 cartas.',fx:[['compra','H',2]]});
carta('mago','lanca','Lança de Chama',4,'feitico',1,['fogo','brasa','#f2823a'],{alvo:'inimigo',txt:'Causa $5 de dano.',fx:[['dano','T',5]]});
carta('mago','nevasca','Nevasca',5,'feitico',2,['neve','gelo','#eaf7fb'],{txt:'Causa $2 de dano a todas as criaturas inimigas e as congela.',fx:[['dano','E*',2],['congela','E*',1]]});
cr('mago','elemental','Elemental de Geada',4,3,5,2,['espirito','gelo','#bfe6f2'],{txt:'Ao entrar: congela um inimigo.',alvo:'inimigo',entra:[['congela','T',1]]});
carta('mago','orbe','Orbe da Tempestade',3,'reliquia',3,['orbe','noite','#9fb6ff'],{turnos:4,txt:'Por 4 turnos: 2 de dano em um inimigo aleatório no início do turno.',fx:[['dano','Er',2]]});
cr('mago','vel','Vel, a Última Arquimaga',6,4,6,4,['gente','noite',{pele:'#6c5a8e',cab:'#efe9f2',orelha:1,traje:'#3d2f66',cabeca:'chapeu',arma:'cajado'}],{kw:{magia:2}});
carta('mago','meteoro','Meteoro',7,'feitico',3,['meteoro','brasa','#ff9a4a'],{txt:'Causa $5 de dano a todos os inimigos.',fx:[['dano','E+',5]]});
// Paladino
carta('paladino','luz','Luz Serena',1,'feitico',1,['sol','luz','#fff0c2'],{alvo:'aliado',txt:'Cura &4 em um aliado. Badalada: compra 1 carta.',fx:[['cura','T',4]],sino:[['compra','H',1]]});
cr('paladino','acolita','Acólita do Sino',2,2,2,1,['gente','luz',{pele:'#d39a72',cab:'#3a2320',traje:'#efe6d2',cabeca:'veu'}],{kw:{escudo:1}});
carta('paladino','bencao','Bênção de Bronze',2,'feitico',1,['mao','luz','#e2b984'],{alvo:'criaturaAliada',txt:'Uma criatura sua ganha +2/+2.',fx:[['melhora','T',[2,2]]]});
carta('paladino','aurora','Martelo da Aurora',3,'equipamento',1,['martelo','luz','#f0d9a0'],{txt:'Arma 2/3. Cura &2 do seu herói.',fx:[['arma','H',[2,3]],['cura','H',2]]});
carta('paladino','clarao','Clarão Sagrado',3,'feitico',1,['sol','brasa','#ffe08a'],{alvo:'inimigo',txt:'Causa $3 de dano. Cura &3 do seu herói.',fx:[['dano','T',3],['cura','H',3]]});
carta('paladino','vigilia','Convocar a Vigília',3,'habilidade',1,['estandarte','luz','#6fae9c'],{txt:'Invoca dois Vigias 1/3 com Guardião.',fx:[['invoca','H','vigia',2]]});
cr('paladino','jurado','Protetor Jurado',4,3,4,2,['gente','luz',{pele:'#a56b48',cab:'#1f1519',barba:1,traje:'#e6dcc4',cabeca:'elmo',arma:'espada'}],{kw:{guarda:1,escudo:1}});
cr('paladino','escolta','Escolta da Alvorada',5,4,5,1,['gente','brasa',{pele:'#e9c39d',cab:'#d8a95c',traje:'#d3ae6a',cabeca:'aro',arma:'lanca'}],{txt:'Ao entrar: cura &3 em todos os seus.',entra:[['cura','A+',3]]});
carta('paladino','juramento','Juramento Coletivo',4,'feitico',3,['escudo','luz','#f0d9a0'],{txt:'Suas criaturas ganham +1/+1 e Escudo.',fx:[['melhora','A*',[1,1]],['escudo','A*',1]]});
carta('paladino','relicario','Relicário de Odila',3,'reliquia',3,['lanterna','luz','#6fae9c'],{turnos:4,txt:'Por 4 turnos: cura &1 em todos os seus e ganha 1 de armadura.',fx:[['cura','A+',1],['armadura','H',1]]});
cr('paladino','serafim','Serafim de Bronze',7,5,7,4,['espirito','luz','#8fd0bd'],{kw:{escudo:1,regen:2,guarda:1}});
// Ladino
carta('ladino','lamina','Lâmina Oculta',1,'habilidade',1,['adaga','noite','#d6dbe2'],{alvo:'inimigo',txt:'Causa $2 de dano.',fx:[['dano','T',2]]});
carta('ladino','truque','Truque de Mãos',1,'habilidade',1,['mao','noite','#c99a7a'],{txt:'Ganha 1 de mana neste turno e compra 1 carta.',fx:[['mana','H',1],['compra','H',1]]});
cr('ladino','sombra','Sombra do Beco',2,3,2,1,['gente','noite',{pele:'#6c5a8e',cab:'#ddd',orelha:1,traje:'#2f2740',cabeca:'capuz'}],{kw:{furtivo:1}});
carta('ladino','peconha','Frasco de Peçonha',2,'habilidade',1,['frasco','veneno','#a5d04f'],{alvo:'inimigo',txt:'Aplica Veneno 3.',fx:[['veneno','T',3]]});
carta('ladino','adagas','Adagas Gêmeas',2,'equipamento',1,['adaga','veneno','#cfd8c4'],{txt:'Arma 2/2. Seus golpes aplicam Veneno 1.',fx:[['arma','H',[2,2,1]]]});
cr('ladino','envenenadora','Envenenadora',3,2,4,1,['gente','veneno',{pele:'#e0ac85',cab:'#3c5a34',traje:'#556b2f',cabeca:'capuz'}],{txt:'Ao entrar: aplica Veneno 2 em um inimigo.',alvo:'inimigo',entra:[['veneno','T',2]]});
carta('ladino','golpebaixo','Golpe Baixo',3,'habilidade',1,['adaga','brasa','#eceff3'],{alvo:'inimigo',txt:'Causa $4 de dano. Badalada: compra 1 carta.',fx:[['dano','T',4]],sino:[['compra','H',1]]});
cr('ladino','facas','Mestra das Facas',4,4,3,2,['gente','brasa',{pele:'#8a5a3e',cab:'#8f2f3c',traje:'#3b2b33',cabeca:'nada',arma:'espada'}],{kw:{impeto:1}});
carta('ladino','nuvem','Nuvem Tóxica',4,'feitico',3,['nuvem','veneno','#9cc653'],{txt:'Aplica Veneno 3 em todas as criaturas inimigas.',fx:[['veneno','E*',3]]});
carta('ladino','marca','Marca da Morte',5,'habilidade',3,['caveira','noite','#e6dfe9'],{alvo:'criaturaInimiga',txt:'Destrói uma criatura inimiga.',fx:[['destroi','T',1]]});
cr('ladino','viuva','A Viúva Cinzenta',5,4,5,4,['gente','veneno',{pele:'#b9b2c4',cab:'#efe9f2',orelha:1,traje:'#4a4458',cabeca:'veu'}],{kw:{furtivo:1,peconha:3}});
// Invocações e cartas dos inimigos
cr('x','vigia','Vigia',1,1,3,1,['gente','luz',{pele:'#d9a07a',cab:'#5b3524',traje:'#6fae9c',cabeca:'elmo',arma:'lanca'}],{kw:{guarda:1},ficha:1});
cr('x','ossada','Ossada',1,1,1,1,['esqueleto','cinza','#ded6c8'],{ficha:1});
cr('x','filhote','Filhote da Bruma',1,2,1,1,['lobo','cinza','#a9a3b5']);
cr('x','lobo','Lobo da Bruma',2,2,2,1,['lobo','noite','#8d86a3'],{kw:{impeto:1}});
cr('x','alfa','Alfa da Matilha',4,4,3,2,['lobo','brasa','#4a3f52'],{txt:'Ao entrar: criaturas aliadas ganham +1 de ataque.',entra:[['melhora','A*',[1,0]]]});
carta('x','mordida','Mordida',1,'habilidade',1,['presas','brasa','#f1e8dc'],{alvo:'inimigo',txt:'Causa $1 de dano e aplica Sangramento 1.',fx:[['dano','T',1],['sangra','T',1]]});
carta('x','uivo','Uivo',2,'habilidade',1,['lobo','noite','#8d86a3'],{txt:'Criaturas ganham +1 de ataque neste turno. Invoca um Filhote.',fx:[['impeto_atq','A*',1],['invoca','H','filhote',1]]});
cr('x','capanga','Capanga',2,3,2,1,['gente','mata',{pele:'#d39a72',cab:'#3a2320',barba:1,traje:'#6b4a38',cabeca:'nada',arma:'machado'}]);
cr('x','besteiro','Besteiro da Emboscada',3,2,3,1,['gente','mata',{pele:'#c98e68',cab:'#54402c',traje:'#4f5b3c',cabeca:'capuz'}],{txt:'Ao entrar: 2 de dano em um inimigo aleatório.',entra:[['dano','Er',2]]});
cr('x','saqueador','Saqueadora',3,3,3,1,['gente','noite',{pele:'#e0ac85',cab:'#b5502f',traje:'#5c3342',cabeca:'capuz',arma:'espada'}],{kw:{furtivo:1}});
carta('x','rede','Rede',1,'habilidade',1,['teia','mata','#d6c9a8'],{alvo:'criaturaInimiga',txt:'Congela uma criatura e causa $1 de dano.',fx:[['congela','T',1],['dano','T',1]]});
cr('x','servo','Servo de Cinza',3,2,3,1,['esqueleto','brasa','#9b8f8a'],{txt:'Ao cair: invoca uma Ossada.',cai:[['invoca','H','ossada',1]]});
cr('x','espectro','Espectro Sem Voz',3,3,2,2,['espirito','cinza','#b9b2d0'],{kw:{furtivo:1}});
cr('x','carnical','Carniçal',4,4,4,2,['trol','cinza','#8a7f8f'],{kw:{dreno:1}});
carta('x','maldicao','Maldição Rouca',2,'feitico',1,['caveira','veneno','#cfd9b8'],{alvo:'inimigo',txt:'Aplica Veneno 2.',fx:[['veneno','T',2]]});
cr('x','ocoguarda','Guarda Oco',5,4,6,2,['golem','cinza','#6d6478'],{kw:{guarda:1}});
carta('x','coro','Coro Oco',5,'feitico',3,['sino','cinza','#8a7f8f'],{txt:'Invoca três Ossadas.',fx:[['invoca','H','ossada',3]]});
carta('x','dobre','Dobre Fúnebre',4,'feitico',3,['sino','brasa','#5b4a5e'],{txt:'Causa $2 de dano a todos os inimigos.',fx:[['dano','E+',2]]});
cr('x','fera','Fera da Gruta',6,6,6,3,['urso','cinza','#4a3f52'],{kw:{furia:2}});

const INICIAL = { // 15 cartas × 2 = 30
  comum:['recruta','batedora','lanceiro','corvo','javali','mercenario','curandeira'],
  guerreiro:['talho','escudeiro','golpe','escudos','machado','estandarte','berserker','redemoinho'],
  mago:['seta','gelo','aprendiz','runica','tomo','lanca','nevasca','elemental'],
  paladino:['luz','luz','acolita','bencao','aurora','clarao','vigilia','jurado','escolta'],
  ladino:['lamina','truque','sombra','peconha','adagas','envenenadora','golpebaixo','facas'],
};
const PREMIOS = {comum:['cao','trol','golemsino','urso','cavaleira','drake','gigante','bandagem','sineta','exorcizar','lanterna'],
  guerreiro:['sentenca','martelo','colosso'],mago:['orbe','vel','meteoro'],paladino:['juramento','relicario','serafim'],ladino:['nuvem','marca','viuva']};

const ITENS = {
  lamina_velha:{nome:'Espada de Milícia',slot:'arma',r:1,arte:'espada',cor:'#c9ced6',txt:'+1 de dano com armas.',mods:{danoArma:1},preco:50},
  cajado:{nome:'Cajado de Freixo',slot:'arma',r:2,arte:'cajado',cor:'#9fb6ff',txt:'+1 de dano com Feitiços.',mods:{danoFei:1},preco:90},
  garra:{nome:'Punhal de Presa',slot:'arma',r:2,arte:'adaga',cor:'#f1e8dc',txt:'+1 de dano com Habilidades.',mods:{danoHab:1},preco:90},
  badalo:{nome:'O Badalo Partido',slot:'arma',r:4,arte:'martelo',cor:'#6fae9c',txt:'Você começa a batalha com o sino a 1 passo de tocar.',mods:{sinoIni:2}},
  gibao:{nome:'Gibão de Couro',slot:'armadura',r:1,arte:'peitoral',cor:'#8a5a3e',txt:'+3 de vida máxima.',mods:{vidaMax:3},preco:45},
  malha:{nome:'Malha de Kar-Dûm',slot:'armadura',r:2,arte:'peitoral',cor:'#9aa5b1',txt:'Começa com +4 de armadura.',mods:{armaIni:4},preco:95},
  couroFera:{nome:'Couro da Fera',slot:'armadura',r:3,arte:'peitoral',cor:'#5a4a66',txt:'+4 de vida máxima e +2 de armadura inicial.',mods:{vidaMax:4,armaIni:2}},
  anel:{nome:'Anel da Vigília',slot:'acessorio',r:1,arte:'anel',cor:'#e2b984',txt:'+1 em todas as curas.',mods:{cura:1},preco:50},
  amuleto:{nome:'Amuleto do Corvo',slot:'acessorio',r:2,arte:'anel',cor:'#b49adf',txt:'+1 carta na mão inicial.',mods:{maoIni:1},preco:100},
  insignia:{nome:'Insígnia da Guarda',slot:'acessorio',r:3,arte:'escudo',cor:'#9d4152',txt:'Começa com um Vigia em campo.',mods:{comeca:'vigia'}},
};
const SLOTS = {arma:'Arma',armadura:'Armadura',acessorio:'Acessório'};
const RARIDADE = ['','Comum','Rara','Épica','Lendária'];

const x2 = (...ids) => ids.flatMap(i => [i,i]);
const INIMIGOS = {
  matilha:{nome:'Matilha da Bruma',vida:28,mods:{},arte:['lobo','noite','#8d86a3'],
    poder:{nome:'Farejar',custo:2,txt:'Invoca um Filhote.',fx:[['invoca','H','filhote',1]]},
    sinoTxt:'Criaturas ganham +1 de ataque neste turno.',sino:[['impeto_atq','A*',1]],
    baralho:x2('filhote','filhote','lobo','lobo','alfa','mordida','uivo','javali','cao','urso')},
  bando:{nome:'Tobias Mão-Leve',vida:32,mods:{armaIni:4,maoIni:1},arte:['gente','mata',{pele:'#e0a983',cab:'#8a4b28',traje:'#6b4a38',cabeca:'capuz',barba:1}],
    poder:{nome:'Pedrada',custo:2,txt:'1 de dano em um inimigo aleatório.',fx:[['dano','Er',1]]},
    sinoTxt:'Compra 1 carta.',sino:[['compra','H',1]],
    baralho:x2('capanga','capanga','besteiro','besteiro','saqueador','rede','peconha','recruta','mercenario','facas','bandagem')},
  cinzas:{nome:'Os Calados de Santar',vida:36,mods:{comeca:'servo',maoIni:1},arte:['esqueleto','cinza','#ded6c8'],
    poder:{nome:'Desenterrar',custo:2,txt:'Invoca uma Ossada.',fx:[['invoca','H','ossada',1]]},
    sinoTxt:'Veneno 1 em todas as criaturas inimigas.',sino:[['veneno','E*',1]],
    baralho:x2('servo','servo','espectro','espectro','carnical','carnical','maldicao','ocoguarda','ocoguarda','coro','trol')},
  fera:{nome:'Fera da Gruta',vida:40,mods:{comeca:'lobo',maoIni:1,danoHab:1},arte:['urso','cinza','#4a3f52'],
    poder:{nome:'Rugido',custo:2,txt:'Ganha 2 de armadura e uma criatura +1 de ataque no turno.',fx:[['armadura','H',2],['impeto_atq','Ar',1]]},
    sinoTxt:'1 de dano a todos os inimigos.',sino:[['dano','E+',1]],
    baralho:x2('lobo','lobo','lobo','alfa','alfa','mordida','uivo','urso','urso','fera','trol')},
  sineiro:{nome:'Morvane, o Sineiro Oco',vida:42,mods:{comeca:'servo',maoIni:1,armaIni:4,danoFei:1},chefe:1,arte:['morvane','brasa','#5b4a5e'],
    poder:{nome:'Eco dos Mortos',custo:2,txt:'Invoca uma Ossada e ganha 1 de armadura.',fx:[['invoca','H','ossada',1],['armadura','H',1]]},
    sinoTxt:'O sino rachado causa 1 de dano a todos os seus.',sino:[['dano','E+',1]],
    baralho:x2('servo','servo','espectro','espectro','carnical','carnical','maldicao','ocoguarda','ocoguarda','coro','dobre','lanca')},
};

const LOCAIS = {
  vila:{nome:'Pedraclara',tipo:'vila',x:50,y:85,txt:'Última vila antes da torre. A forja ainda funciona; a capela, não.'},
  estrada:{nome:'Estrada Velha',tipo:'luta',inimigo:'matilha',x:27,y:69,req:'vila',xp:50,ouro:40,item:'gibao',txt:'A bruma desceu da serra e trouxe lobos que não uivam.'},
  bosque:{nome:'Bosque Cinzento',tipo:'luta',inimigo:'bando',x:62,y:57,req:'estrada',xp:60,ouro:55,item:'garra',txt:'Alguém roubou o badalo do sino. As pegadas são de botas.'},
  gruta:{nome:'Gruta da Fera',tipo:'luta',inimigo:'fera',x:83,y:70,req:'bosque',xp:70,ouro:70,item:'couroFera',lado:1,txt:'Os caçadores pagam bem por esta pele. Nenhum voltou para cobrar.'},
  santuario:{nome:'Santuário Mudo',tipo:'evento',x:26,y:44,req:'bosque',lado:1,txt:'Um altar sem santo. Algo vibra debaixo da pedra.'},
  ruinas:{nome:'Ruínas de Santar',tipo:'luta',inimigo:'cinzas',x:66,y:37,req:'bosque',xp:90,ouro:70,item:'badalo',txt:'O bronze foi vendido aos mortos. Eles o guardam sem saber por quê.'},
  torre:{nome:'Torre do Sineiro',tipo:'luta',inimigo:'sineiro',x:46,y:16,req:'ruinas',xp:150,ouro:150,txt:'Sete sinos mantinham a Quietude dormindo. Este foi o primeiro a parar.'},
};

const MISSOES = [
  {id:'m1',nome:'O dia em que o sino parou',tipo:'Principal',passos:[
    ['vila','Falar com Irmã Odila em Pedraclara'],['estrada','Limpar a Estrada Velha'],['bosque','Descobrir quem roubou o badalo'],
    ['ruinas','Recuperar o badalo em Santar'],['torre','Enfrentar o Sineiro e tocar o sino']]},
  {id:'s1',nome:'Pele que não apodrece',tipo:'Caçada',req:'bosque',passos:[['gruta','Derrotar a Fera da Gruta']]},
  {id:'s2',nome:'O altar sem santo',tipo:'Secundária',req:'bosque',passos:[['santuario','Investigar o Santuário Mudo']]},
];

const CENAS = {
  vila:{quem:'Irmã Odila',arte:['gente','luz',{pele:'#a56b48',cab:'#d8d0c4',traje:'#efe6d2',cabeca:'veu'}],
    txt:['{fala}','Há três noites o sino da torre não toca. Sem ele, a Quietude acorda: primeiro some o som dos bichos, depois o das pessoas.','O badalo foi arrancado. Siga a Estrada Velha e traga-o de volta, {nome}. E leve isto. É pouco, mas é o que temos.'],
    opcoes:[['Aceitar a missão','inicio']]},
  bosque:{quem:'Tobias Mão-Leve',arte:['gente','mata',{pele:'#e0a983',cab:'#8a4b28',traje:'#6b4a38',cabeca:'capuz',barba:1}],
    txt:['Chega, chega! Eu roubei o badalo, sim. O Sineiro pagou em prata velha e mandou deixar em Santar.','Só depois entendi o que ele queria. Tenho uma filha em Pedraclara. Deixe-me ir e eu abro a porta dos fundos da torre para você.'],
    opcoes:[['Deixar Tobias ir','poupar','Ele abre a porta dos fundos: o Sineiro começa com 6 de vida a menos.'],['Entregá-lo à Guarda','entregar','A Guarda paga 60 de ouro e a Insígnia da Guarda.']]},
  santuario:{quem:'Santuário Mudo',arte:['sino','noite','#6fae9c'],
    txt:['Debaixo do altar há um sino do tamanho de um punho. Ele treme quando você se aproxima, como se quisesse ser ouvido.'],
    opcoes:[['Encostar o ouvido','ouvir','Ganha 2 pontos de atributo.'],['Levar o sino','levar','Recebe 2 cópias de Sineta de Mão e 30 de ouro.']]},
  ruinas:{quem:'O badalo',arte:['martelo','cinza','#6fae9c'],
    txt:['Entre os ossos, o bronze ainda está morno. Quando você o ergue, os Calados se deitam, um por um, como quem finalmente pode dormir.','Ao norte, a torre acende uma única janela.'],
    opcoes:[['Seguir para a torre','nada']]},
  torre:{quem:'A torre',arte:['sino','luz','#6fae9c'],
    txt:['Morvane cai sem ruído. Debaixo do capuz não há rosto, só um eco repetindo o próprio nome, cada vez mais baixo.','Você prende o badalo e puxa a corda. O som atravessa Valdoria inteira. {final}','Então, muito longe, do lado de Eldrath, outro sino deveria responder. Ele não responde.'],
    opcoes:[['Continuar explorando Valdoria','nada']]},
};
const FINAIS = {poupar:'Na praça de Pedraclara, Tobias ergue a filha nos ombros para ela ouvir melhor.',entregar:'Na cadeia de Pedraclara, Tobias conta as badaladas. Na praça, uma menina pergunta por ele.'};
const NIVEL_MAX = 10, XP = n => 50 + 30*(n-1), TAM_BARALHO = 30;

/* Sexo do herói: nomes no feminino e falas que mudam. Retratos em arte/raca_<raça>_<f|m>.webp. */
const SEXOS = {f:'Feminino', m:'Masculino'};
const FEMININO = {humano:'Humana', elfo:'Elfa', anao:'Anã', orc:'Orc', draconato:'Draconata', morto:'Morta-viva', halfling:'Halfling', sombrio:'Elfa sombria',
  guerreiro:'Guerreira', mago:'Maga', paladino:'Paladina', ladino:'Ladina'};
const FALA_F = {humano:'Mais uma filha de Valdoria. Que bom. Precisamos de quem ainda se importe.', anao:'Uma anã! Foi seu povo que fundiu o nosso sino. Talvez saiba por que ele se partiu.'};
const nomeRaca = (r, sexo) => sexo === 'f' ? FEMININO[r] : RACAS[r].nome;
const nomeClasse = (c, sexo) => sexo === 'f' ? FEMININO[c] : CLASSES[c].nome;

/* Ilustrações finais: arquivo em arte/<id>.webp, quadrado. Carta fora desta lista usa o desenho por código. */
const ILUSTRADAS = ['cao','recruta','batedora','lanceiro','corvo','bandagem','sineta','exorcizar',
  'javali','curandeira','mercenario','trol','golemsino','urso','cavaleira','drake','gigante','lanterna',
  'talho','escudeiro','golpe','escudos','machado','estandarte','berserker','redemoinho','sentenca','martelo','colosso',
  'seta','gelo','aprendiz','runica','tomo','lanca','nevasca','elemental','orbe','vel','meteoro',
  'filhote','lobo','alfa','uivo',
  'lamina','truque','sombra','peconha','adagas','envenenadora','golpebaixo','facas','nuvem','marca','viuva',
  'luz','acolita','bencao','aurora','clarao','vigilia','jurado','escolta','juramento','relicario','serafim',
  'mordida','capanga','besteiro','saqueador','rede','vigia','ossada','servo','espectro','carnical','maldicao','ocoguarda','coro','dobre','fera'];
const CLASSES_ILUSTRADAS = ['guerreiro','mago','paladino','ladino']; // arte/classe_<id>.webp
ILUSTRADAS.forEach(id => CARTAS[id].arte.img = `arte/${id}.webp`);
// Retratos de inimigos (combate e mapa) e de cenas: nome do arquivo em arte/
const RETRATOS = {matilha:'alfa', bando:'npc_tobias', fera:'fera', cinzas:'ossada', sineiro:'npc_morvane'};
const RETRATOS_CENA = {vila:'cena_odila', bosque:'cena_tobias', santuario:'npc_santuario', torre:'cena_torre'};
Object.entries(RETRATOS).forEach(([i, c]) => INIMIGOS[i].arte.img = `arte/${c}.webp`);
const RETRATO_VILA = 'npc_odila'; // mapa
Object.entries(RETRATOS_CENA).forEach(([i, c]) => CENAS[i].arte.img = `arte/${c}.webp`);
