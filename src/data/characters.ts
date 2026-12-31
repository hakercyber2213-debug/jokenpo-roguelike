import { CharacterDef } from '@/types/game';

export const CHARACTERS: CharacterDef[] = [
    {
        id: 'knight',
        name: 'Sir Aldric',
        role: 'Cavaleiro',
        emoji: '🛡️',
        color: 'from-sky-600/30 to-blue-900/40 border-sky-400/60',
        accent: 'text-sky-300',
        hp: 120,
        atk: 19,
        crit: 5,
        coins: 25,
        skillName: 'Bastião Inabalável',
        skillIcon: '🛡️',
        skillDesc:
            'Bloqueia 100% do próximo dano e reflete 100% do ataque do Boss de volta nele.',
        phrases: [
            { cat: 'provocacao', text: 'Erga sua guarda, criatura! Hoje a honra prevalece!' },
            { cat: 'ameaca', text: 'Minha lâmina já derrubou monstros maiores que você.' },
            { cat: 'respeito', text: 'Que seja um duelo justo e digno de canções.' },
            { cat: 'ganancia', text: 'Esse ouro servirá melhor ao povo fora desta torre.' },
            { cat: 'sarcasmo', text: 'Chama isso de postura de combate? Que decepção.' },
            { cat: 'confianca', text: 'Meu escudo nunca rachou, e não será hoje.' },
            {
                cat: 'blefe',
                text: 'Vou atacar de frente com toda minha força... ou talvez não.'
            },
            { cat: 'filosofia', text: 'A verdadeira força protege, jamais oprime.' }
        ]
    },
    {
        id: 'archer',
        name: 'Lyra Olho-de-Falcão',
        role: 'Arqueira',
        emoji: '🏹',
        color: 'from-emerald-600/30 to-teal-900/40 border-emerald-400/60',
        accent: 'text-emerald-300',
        hp: 95,
        atk: 21,
        crit: 18,
        coins: 25,
        skillName: 'Tiro Certeiro',
        skillIcon: '🎯',
        skillDesc:
            'Causa dano crítico garantido imediato (1.8x ATK) no Boss e revela a próxima jogada dele!',
        phrases: [
            { cat: 'provocacao', text: 'Fica parado aí, você é um alvo grande demais.' },
            { cat: 'ameaca', text: 'Uma flecha no ponto certo e acabou pra você.' },
            { cat: 'respeito', text: 'Bons reflexos. Vai ser divertido mirar em você.' },
            { cat: 'ganancia', text: 'Cada flecha custa caro, então passe essas moedas.' },
            { cat: 'sarcasmo', text: 'Piscou, perdeu! E você pisca demais.' },
            { cat: 'confianca', text: 'Eu nunca erro quando puxo a corda.' },
            { cat: 'blefe', text: 'Já sei exatamente onde você vai se mexer.' },
            { cat: 'filosofia', text: 'Paciência e precisão vencem força bruta.' }
        ]
    },
    {
        id: 'mage',
        name: 'Mestre Zephyr',
        role: 'Mago',
        emoji: '🧙',
        color: 'from-purple-600/30 to-indigo-900/40 border-purple-400/60',
        accent: 'text-purple-300',
        hp: 90,
        atk: 20,
        crit: 8,
        coins: 25,
        skillName: 'Sifão Arcano',
        skillIcon: '✨',
        skillDesc:
            'Invoca 2 Cartas Mágicas aleatórias direto para o seu baralho e causa 15 de dano arcano.',
        phrases: [
            { cat: 'provocacao', text: 'Sua mente é tão simples quanto um livro aberto.' },
            { cat: 'ameaca', text: 'Os arcanos já selaram sua derrota neste andar.' },
            { cat: 'respeito', text: 'Fascinante... sua aura tem um poder curioso.' },
            { cat: 'ganancia', text: 'Preciso desse ouro para pergaminhos mais raros.' },
            { cat: 'sarcasmo', text: 'Tão previsível que quase me dá sono.' },
            { cat: 'confianca', text: 'O conhecimento sempre dobra a realidade.' },
            {
                cat: 'blefe',
                text: 'Senti uma distorção... minha próxima jogada vai te surpreender.'
            },
            { cat: 'filosofia', text: 'O acaso é apenas um padrão que você não entende.' }
        ]
    },
    {
        id: 'rogue',
        name: 'Vex Mão-Leve',
        role: 'Ladrão',
        emoji: '🗡️',
        color: 'from-amber-600/30 to-orange-900/40 border-amber-400/60',
        accent: 'text-amber-300',
        hp: 95,
        atk: 20,
        crit: 12,
        coins: 40,
        skillName: 'Saque Sombrio',
        skillIcon: '💰',
        skillDesc:
            'Rouba até 15 moedas direto do Boss e dobra o ganho de moedas da aposta no próximo turno.',
        phrases: [
            { cat: 'provocacao', text: 'Ei, olha o passarinho! ...Ops, peguei seu bolso.' },
            { cat: 'ameaca', text: 'Vou limpar sua carteira e sua barra de vida!' },
            { cat: 'respeito', text: 'Nada pessoal, chefão. É só negócio.' },
            { cat: 'ganancia', text: 'Aumenta essa aposta aí! Quero sair rico daqui!' },
            { cat: 'sarcasmo', text: 'Sério que você caiu nessa? Haha, clássico!' },
            { cat: 'confianca', text: 'A sorte sempre sorri pra quem sabe trapacear.' },
            { cat: 'blefe', text: 'Juro que vou jogar Pedra... confia em mim!' },
            { cat: 'filosofia', text: 'Regras foram feitas pra quem não sabe vencer.' }
        ]
    },
    {
        id: 'monk',
        name: 'Irmão Kael',
        role: 'Monge',
        emoji: '☯️',
        color: 'from-rose-600/30 to-amber-900/40 border-rose-400/60',
        accent: 'text-rose-300',
        hp: 110,
        atk: 18,
        crit: 8,
        coins: 25,
        skillName: 'Palma do Equilíbrio',
        skillIcon: '☯️',
        skillDesc:
            'Cura 30% do HP máximo, purifica debuffs e faz você vencer empates pelos próximos 2 turnos.',
        phrases: [
            { cat: 'provocacao', text: 'Sua agitação revela o medo em seu espírito.' },
            { cat: 'ameaca', text: 'A tempestade calma derruba a árvore mais rígida.' },
            { cat: 'respeito', text: 'Saúdo o guerreiro que habita em você.' },
            { cat: 'ganancia', text: 'O ouro é passageiro, mas será útil na jornada.' },
            { cat: 'sarcasmo', text: 'Muita fúria para tão pouco equilíbrio...' },
            { cat: 'confianca', text: 'Mente serena, mão firme, vitória natural.' },
            { cat: 'blefe', text: 'Como a água, minha forma muda antes do impacto.' },
            { cat: 'filosofia', text: 'Pedra, Papel e Tesoura são faces do mesmo ciclo.' }
        ]
    }
];
