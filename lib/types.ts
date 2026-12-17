export type Subject = { id: number; name: string };

export type Note = {
  id: number;
  subject_id: number;
  title: string;
  question: string;
  my_answer: string | null;
  correct_answer: string;
  explanation: string | null;
  reviewed: boolean;
  created_at: string;
  updated_at: string;
  subjects: { name: string } | null;
};

export type NoteInput = {
  subject_id: number;
  title: string;
  question: string;
  my_answer: string;
  correct_answer: string;
  explanation: string;
};
