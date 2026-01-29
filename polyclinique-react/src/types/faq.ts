export interface FAQ {
  id: string;
  question: string;
  questionFr: string;
  answer: string;
  answerFr: string;
  category?: FAQCategory;
  isActive?: boolean;
  order?: number;
}

export type FAQCategory = 
  | 'general'
  | 'appointments'
  | 'services'
  | 'insurance'
  | 'emergency'
  | 'visiting';
