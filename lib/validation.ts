import { z } from 'zod';

const noteBaseSchema = z.object({
  subject_id: z
    .number({ error: '단원을 선택해 주세요.' })
    .int('단원 번호가 올바르지 않습니다.')
    .positive('단원 번호가 올바르지 않습니다.'),
  title: z
    .string({ error: '제목을 입력해 주세요.' })
    .trim()
    .min(1, '제목을 입력해 주세요.')
    .max(100, '제목은 100자 이하로 입력해 주세요.'),
  question: z
    .string({ error: '문제를 입력해 주세요.' })
    .trim()
    .min(1, '문제를 입력해 주세요.')
    .max(2000, '문제는 2000자 이하로 입력해 주세요.'),
  correct_answer: z
    .string({ error: '정답을 입력해 주세요.' })
    .trim()
    .min(1, '정답을 입력해 주세요.'),
  my_answer: z.string().nullish(),
  explanation: z.string().nullish(),
  reviewed: z.boolean({ error: '복습 여부는 true/false 여야 합니다.' }),
});

// 생성 시에는 reviewed 를 생략하면 false. 수정 시에는 default 가 덮어쓰지 않도록 따로 둔다.
export const noteCreateSchema = noteBaseSchema.extend({
  reviewed: noteBaseSchema.shape.reviewed.default(false),
});

export const noteUpdateSchema = noteBaseSchema
  .partial()
  .refine((v) => Object.keys(v).length > 0, {
    message: '수정할 내용을 하나 이상 보내 주세요.',
  });

export function firstErrorMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? '입력값이 올바르지 않습니다.';
}
