# O Último Sino

![O Último Sino](miniatura.jpg)

RPG de cartas de fantasia medieval, em português, para jogar no navegador do celular ou do computador.

**Jogar:** https://antoniormds.github.io/o-ultimo-sino/

## Como funciona

- 8 raças em versões feminina e masculina, 4 classes, talentos, atributos, equipamentos e loja.
- Batalhas por turnos com mana e baralho de 30 cartas.
- **Badalada:** a cada terceira carta jogada, o sino toca e dispara o efeito da classe.
- O progresso fica salvo no navegador do aparelho.

## Estrutura

| Arquivo | Função |
|---|---|
| `js/dados.js` | Conteúdo: raças, classes, cartas, itens, inimigos, locais e missões |
| `js/historia.js` | Cenas, pistas, diálogos, finais e diário de mistérios |
| `js/motor.js` | Regras do combate e IA, sem dependência da tela |
| `js/heroi.js` | Criação, níveis, atributos e talentos |
| `arte/` | Ilustrações das cartas, raças, classes, capa e banner |
| `js/arte.js` | Exibe as ilustrações e desenha em SVG o que ainda não tem arte final |
| `js/telas.js` e `js/combate.js` | Interface |
| `js/cofre.js` | Salvamento |

Para criar uma carta, raça ou inimigo com efeitos que já existem, acrescente um registro em `js/dados.js`. Para ilustrar uma carta, salve `arte/<id>.webp` e inclua o id em `ILUSTRADAS`.

## Rodar localmente

Abra `index.html` no navegador. Não há instalação nem compilação.
