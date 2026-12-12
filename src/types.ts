export type CardKind = 'truth' | 'secret' | 'dare';
export type CardMode = 'family' | 'friends';

export type GameCard = {
  id: string;
  kind: CardKind;
  text: string;
  textFa?: string;
  mode?: CardMode;
  custom?: boolean;
};

export type Player = {
  id: string;
  name: string;
};
