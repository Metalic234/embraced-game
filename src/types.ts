export type CardKind = 'truth' | 'secret' | 'dare';

export type GameCard = {
  id: string;
  kind: CardKind;
  text: string;
  custom?: boolean;
};

export type Player = {
  id: string;
  name: string;
};
