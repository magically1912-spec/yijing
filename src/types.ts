export type Element = 'Wood' | 'Fire' | 'Earth' | 'Metal' | 'Water';

export interface Pillar {
  stem: string;
  branch: string;
  elementStem: Element;
  elementBranch: Element;
}

export interface BaZiChart {
  year: Pillar;
  month: Pillar;
  day: Pillar;
  hour: Pillar;
}

export interface Hexagram {
  number: number;
  name: string;
  chineseName: string;
  pinyin: string;
  binary: string; // e.g., "111111" for Qian
  judgment: string;
  image: string;
}

export interface Consultation {
  id: string;
  type: 'I Ching' | 'BaZi';
  question?: string;
  result: any;
  interpretation: string;
  timestamp: number;
}
