import { DialogueLine, InventoryItem, InventoryItemId } from './types';

export const ITEM_CATALOG: Record<InventoryItemId, InventoryItem> = {
  talisman: {
    id: 'talisman',
    name: 'Talismã Apagado',
    description: 'Amuleto frio preso à gargantilha. Antes abria portais; agora permanece mudo.',
    active: false,
  },
  drawing: {
    id: 'drawing',
    name: 'Desenho Rasgado',
    description: 'Feito a giz de cera: você segura a mão do seu amigo sombrio coberto de constelações sob a noite estrelada.',
  },
  hairpin: {
    id: 'hairpin',
    name: 'Grampo de Cabelo',
    description: 'Pequeno grampo metálico escondido dentro do ursinho de pelúcia. Serve para abrir trincos.',
  },
  master_key: {
    id: 'master_key',
    name: 'Chave Mestra do Pátio',
    description: 'Pesada chave de latão da Diretora. Abre o portão principal de ferro.',
  },
  bread: {
    id: 'bread',
    name: '3 Pães Frescos',
    description: 'Três pães macios ainda mornos da cozinha do orfanato para a viagem.',
  },
  apple: {
    id: 'apple',
    name: 'Maçã Vermelha',
    description: 'Uma maçã bem vermelha e crocante guardada na despensa.',
  },
  bandaid: {
    id: 'bandaid',
    name: 'Band-aids',
    description: 'Curativos adesivos da enfermaria para pequenos cortes na fuga.',
  },
  bandage: {
    id: 'bandage',
    name: 'Faixas Esterilizadas',
    description: 'Rolos de atadura limpa caso a trilha pela floresta seja perigosa.',
  },
};

export const INTRO_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Garota',
    mood: 'shocked',
    text: '...Mais um pesadelo. O vento está entrando pela janela entreaberta...',
  },
  {
    speaker: 'Garota',
    mood: 'melancholic',
    text: 'O talismã no meu pescoço está gelado. Ele não responde desde a madrugada... Preciso investigar o quarto e encontrar uma forma de sair.',
  },
];

export const TALISMAN_FAIL_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Garota',
    mood: 'melancholic',
    text: 'Está frio... ele não responde. O véu entre os mundos permanece fechado.',
  },
];

export const CAUGHT_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Preceptora',
    mood: 'caretaker',
    text: 'Mas o que faz fora da cama a esta hora?! Volte imediatamente para a entrada do corredor!',
  },
  {
    speaker: 'Garota',
    mood: 'determined',
    text: 'Droga... A luz da lanterna dela me alcançou. Preciso segurar [Shift] atrás dos armários, caixas e sombras na parede para me esconder, e andar agachada nas tábuas soltas.',
  },
];

export const FOYER_ARRIVAL_DIALOGUE: DialogueLine[] = [
  {
    speaker: 'Garota',
    mood: 'determined',
    text: 'O portão principal está bem ali... Mas antes de ir embora para a floresta, vou precisar pegar um pouco de comida.',
  },
  {
    speaker: 'Garota',
    mood: 'melancholic',
    text: 'Seguindo reto até aquela entrada ali à direita fica a Cozinha. E pulando na escadaria de pedra à direita posso subir a rampa até a Enfermaria...',
  },
];

export function getEndingCutsceneDialogue(flags: Record<string, boolean>): DialogueLine[] {
  const friendName = flags.read_nurse_note ? 'Ianua' : 'meu Amigo';
  return [
    {
      speaker: 'Garota',
      mood: 'determined',
      text: 'O portão cedeu! A chuva fria da estrada da floresta toca meu rosto... Finalmente estou fora daqueles muros.',
    },
    {
      speaker: 'Garota',
      mood: 'shocked',
      text: 'Espere... o talismã! Ele esquentou de repente... Um único pulso dourado na direção das árvores!',
    },
    {
      speaker: 'Garota',
      mood: 'hopeful',
      text: `Você ainda está aí fora, não está, ${friendName}? Eu vou encontrar você.`,
    },
  ];
}

export interface InteractionResult {
  dialogue: DialogueLine[];
  addItems?: InventoryItemId[];
  removeItems?: InventoryItemId[];
  setFlags?: Record<string, boolean>;
  sound?: 'pickup' | 'unlock' | 'talisman_fail' | 'pulse';
  transitionToRoom?: { roomId: number; x?: number; y?: number };
  triggerEnding?: boolean;
}

export function resolveInteraction(
  objectId: string,
  flags: Record<string, boolean>,
  inventory: InventoryItemId[]
): InteractionResult {
  const hasItem = (id: InventoryItemId) => inventory.includes(id);

  switch (objectId) {
    case 'bed_empty_check':
      return {
        dialogue: [
          {
            speaker: 'Garota',
            mood: 'melancholic',
            text: 'A cama ao lado continua vazia e intacta. Nenhuma outra criança ficou neste dormitório.',
          },
        ],
      };

    case 'nightstand_drawing':
      if (!flags.got_drawing) {
        return {
          sound: 'pickup',
          addItems: ['drawing'],
          setFlags: { got_drawing: true },
          dialogue: [
            {
              speaker: 'Garota',
              mood: 'melancholic',
              text: 'Meu desenho feito a giz de cera... Eu segurando a mão de uma sombra alta com olhos brilhantes no meio da noite.',
            },
            {
              speaker: 'Garota',
              mood: 'determined',
              text: 'Eu sei que ele não foi embora por mal. Aperte [Q] quando quiser testar o talismã — mas sei que preciso procurá-lo no mundo real primeiro.',
            },
          ],
        };
      }
      return {
        dialogue: [
          {
            speaker: 'Garota',
            mood: 'melancholic',
            text: 'A vela na mesa de cabeceira quase derreteu por completo. Já peguei o desenho.',
          },
        ],
      };

    case 'teddy_bear':
      if (!flags.got_hairpin) {
        return {
          sound: 'pickup',
          addItems: ['hairpin'],
          setFlags: { got_hairpin: true },
          dialogue: [
            {
              speaker: 'Garota',
              mood: 'determined',
              text: 'Escondido na costura do ursinho... Achei um Grampo de Cabelo! Com ele posso tentar destrancar a porta do quarto.',
            },
          ],
        };
      }
      return {
        dialogue: [
          {
            speaker: 'Garota',
            mood: 'melancholic',
            text: 'O velho ursinho de pelúcia já está vazio. Obrigada por guardar meu segredo.',
          },
        ],
      };

    case 'door_bedroom_exit':
      if (flags.bedroom_unlocked) {
        return {
          transitionToRoom: { roomId: 1 },
          dialogue: [],
        };
      }
      if (hasItem('hairpin') && flags.got_drawing) {
        return {
          sound: 'unlock',
          removeItems: ['hairpin'],
          setFlags: { bedroom_unlocked: true },
          transitionToRoom: { roomId: 1 },
          dialogue: [
            {
              speaker: 'Garota',
              mood: 'determined',
              text: 'Girei o grampo com cuidado dentro da fechadura... *Clique!* O corredor principal está logo adiante. Preciso ter cuidado com a Preceptora.',
            },
          ],
        };
      }
      if (!flags.got_drawing) {
        return {
          dialogue: [
            {
              speaker: 'Garota',
              mood: 'melancholic',
              text: 'A porta está trancada por fora. Antes de tentar abrir, preciso olhar a mesa de cabeceira — deixei algo importante lá.',
            },
          ],
        };
      }
      return {
        dialogue: [
          {
            speaker: 'Garota',
            mood: 'determined',
            text: 'Trancada! Se eu tivesse algo fino e metálico... Talvez eu tenha escondido um grampo em algum brinquedo do quarto.',
          },
        ],
      };

    case 'corridor_portrait':
      return {
        dialogue: [
          {
            speaker: 'Garota',
            mood: 'melancholic',
            text: 'Retratos antigos dos fundadores do orfanato. Os olhos pintados parecem acompanhar cada passo no escuro...',
          },
        ],
      };

    case 'door_hall_to_office':
      return {
        sound: 'unlock',
        transitionToRoom: { roomId: 2 },
        dialogue: [
          {
            speaker: 'Garota',
            mood: 'determined',
            text: 'A porta da Secretaria está entreaberta. Entrei sem fazer barulho.',
          },
        ],
      };

    case 'adoption_dossier':
      if (!flags.read_adoption_docs) {
        return {
          sound: 'pickup',
          setFlags: { read_adoption_docs: true },
          dialogue: [
            {
              speaker: 'Garota',
              mood: 'shocked',
              text: 'Sob a luz do abajur... Uma pasta aberta com meu nome e um carimbo vermelho: "ADOÇÃO URGENTE"!',
            },
            {
              speaker: 'Garota',
              mood: 'determined',
              text: 'A carta diz que uma nova família chegará às 07h00 da manhã! Não posso esperar o amanhecer — preciso pegar a Chave Mestra aqui na mesa e fugir agora!',
            },
          ],
        };
      }
      return {
        dialogue: [
          {
            speaker: 'Garota',
            mood: 'determined',
            text: '"Chegada prevista: 07h00". Cada minuto conta agora.',
          },
        ],
      };

    case 'courtyard_keys':
      if (!flags.read_adoption_docs) {
        return {
          dialogue: [
            {
              speaker: 'Garota',
              mood: 'melancholic',
              text: 'Há uma chave pesada de latão sobre a escrivaninha... Mas aquela pasta aberta ao lado tem meu nome escrito na capa. Preciso ler os documentos primeiro.',
            },
          ],
        };
      }
      if (!flags.got_master_key) {
        return {
          sound: 'pickup',
          addItems: ['master_key'],
          setFlags: { got_master_key: true },
          dialogue: [
            {
              speaker: 'Garota',
              mood: 'determined',
              text: 'Peguei a Chave Mestra do Pátio da mesa! Agora só falta atravessar o saguão principal e abrir o portão.',
            },
          ],
        };
      }
      return {
        dialogue: [
          {
            speaker: 'Garota',
            mood: 'determined',
            text: 'A Chave Mestra já está comigo.',
          },
        ],
      };

    case 'door_office_to_lobby':
      if (!flags.got_master_key) {
        return {
          dialogue: [
            {
              speaker: 'Garota',
              mood: 'determined',
              text: 'O portão do saguão é trancado por fora. Não posso ir até lá sem pegar a Chave Mestra neste escritório.',
            },
          ],
        };
      }
      return {
        sound: 'unlock',
        transitionToRoom: { roomId: 3 },
        dialogue: [],
      };

    case 'stained_glass_inspect':
      return {
        dialogue: [
          {
            speaker: 'Garota',
            mood: 'melancholic',
            text: 'A tempestade castiga os vitrais coloridos. O portão principal está bem à frente.',
          },
        ],
      };

    case 'final_iron_gate':
      if (!hasItem('master_key')) {
        return {
          dialogue: [
            {
              speaker: 'Garota',
              mood: 'shocked',
              text: 'Pesado demais para forçar... Preciso da Chave Mestra do escritório da Diretora.',
            },
          ],
        };
      }
      if (!flags.got_bread || !flags.got_apple) {
        return {
          dialogue: [
            {
              speaker: 'Garota',
              mood: 'determined',
              text: 'Antes de partir pela estrada escura, vou precisar pegar um pouco de comida. Seguindo reto por aquela entrada ali à direita chego à Cozinha.',
            },
          ],
        };
      }
      return {
        sound: 'unlock',
        setFlags: { gate_unlocked: true, talisman_awakened: true },
        triggerEnding: true,
        dialogue: [],
      };

    case 'door_foyer_to_kitchen':
      return {
        sound: 'unlock',
        transitionToRoom: { roomId: 4, x: 98 },
        dialogue: [],
      };

    case 'door_foyer_to_infirmary':
      return {
        sound: 'unlock',
        transitionToRoom: { roomId: 5, x: 102 },
        dialogue: [],
      };

    case 'door_kitchen_to_foyer':
      return {
        sound: 'unlock',
        transitionToRoom: { roomId: 3, x: 992 },
        dialogue: [],
      };

    case 'door_infirmary_to_foyer':
      return {
        sound: 'unlock',
        transitionToRoom: { roomId: 3, x: 985, y: 368 },
        dialogue: [],
      };

    case 'kitchen_stove_inspect':
      return {
        dialogue: [
          {
            speaker: 'Garota',
            mood: 'melancholic',
            text: 'As brasas dentro do fogão de ferro ainda brilham fracas. O cheiro de pão quente enche a cozinha inteira.',
          },
        ],
      };

    case 'kitchen_bread':
      if (!flags.got_bread) {
        return {
          sound: 'pickup',
          addItems: ['bread'],
          setFlags: { got_bread: true },
          dialogue: [
            {
              speaker: 'Garota',
              mood: 'hopeful',
              text: 'Encontrei 3 pães fresquinhos sobre a mesa! Embrulhei todos para levar na fuga.',
            },
          ],
        };
      }
      return {
        dialogue: [
          {
            speaker: 'Garota',
            mood: 'melancholic',
            text: 'Já peguei os 3 pães da mesa.',
          },
        ],
      };

    case 'kitchen_apple':
      if (!flags.got_apple) {
        return {
          sound: 'pickup',
          addItems: ['apple'],
          setFlags: { got_apple: true },
          dialogue: [
            {
              speaker: 'Garota',
              mood: 'hopeful',
              text: 'Uma maçã bem vermelha na despensa! Agora já tenho comida suficiente antes de partir.',
            },
          ],
        };
      }
      return {
        dialogue: [
          {
            speaker: 'Garota',
            mood: 'melancholic',
            text: 'Já peguei a maçã vermelha.',
          },
        ],
      };

    case 'infirmary_supplies':
      if (!flags.got_medical_supplies) {
        return {
          sound: 'pickup',
          addItems: ['bandaid', 'bandage'],
          setFlags: { got_medical_supplies: true },
          dialogue: [
            {
              speaker: 'Garota',
              mood: 'determined',
              text: 'Peguei alguns band-aids e faixas limpas na bandeja da enfermaria. Podem salvar minha pele lá fora.',
            },
          ],
        };
      }
      return {
        dialogue: [
          {
            speaker: 'Garota',
            mood: 'melancholic',
            text: 'Os outros frascos estão vazios. Já peguei os band-aids e as faixas.',
          },
        ],
      };

    case 'nurse_note':
      return {
        sound: 'pickup',
        setFlags: { read_nurse_note: true },
        dialogue: [
          {
            speaker: 'Garota',
            mood: 'shocked',
            text: 'Uma anotação da enfermeira sobre a mesa: "Notei o isolamento dela em relação às outras crianças. Ela quase não conversa com ninguém..."',
          },
          {
            speaker: 'Garota',
            mood: 'shocked',
            text: '"Pretendo marcar uma consulta com um psicólogo para descobrir se ela está doente."',
          },
          {
            speaker: 'Garota',
            mood: 'determined',
            text: 'Psicólogo?! Que coisa ridícula! Eu estou perfeitamente bem — não tem nada de errado comigo!',
          },
          {
            speaker: 'Garota',
            mood: 'hopeful',
            text: 'Eu só gosto de manter distância das outras crianças porque assim sobra muito mais tempo para brincar em paz com o meu amigo do outro lado... com o Ianua.',
          },
        ],
      };

    default:
      return { dialogue: [] };
  }
}
