import * as chrono from 'chrono-node';
import nlp from 'compromise';
import { v4 as uuidv4 } from 'uuid';
import type { Task, Priority } from '../types/Task';

// ────────────────────────────────────────────────────────────
// 1) 한국어 → 영어 힌트 전처리
// ────────────────────────────────────────────────────────────
function koToEnHints(src: string): string {
  let s = src;

  // 상대일
  s = s
    .replace(/오늘/g, 'today')
    .replace(/내일/g, 'tomorrow')
    .replace(/모레/g, 'day after tomorrow')
    .replace(/어제/g, 'yesterday');

  // 주/달
  s = s
    .replace(/이번\s*주/g, 'this week')
    .replace(/다음\s*주/g, 'next week')
    .replace(/이번\s*달/g, 'this month')
    .replace(/다음\s*달/g, 'next month');

  // 요일 (…요일 만 변환)
  const yoilMap: Record<string, string> = {
    월요일: 'Monday',
    화요일: 'Tuesday',
    수요일: 'Wednesday',
    목요일: 'Thursday',
    금요일: 'Friday',
    토요일: 'Saturday',
    일요일: 'Sunday',
  };
  s = s.replace(
    /(월요일|화요일|수요일|목요일|금요일|토요일|일요일)/g,
    (_, k) => yoilMap[k] ?? k
  );

  // 특수 키워드
  s = s
    .replace(/정오/g, '12pm')
    .replace(/자정/g, '12am')
    .replace(/점심/g, '12pm')
    .replace(/아침/g, 'morning') // am 힌트
    .replace(/저녁/g, 'evening') // pm 힌트
    .replace(/밤/g, 'night');     // pm 힌트

  // "오전/오후/저녁/밤/새벽 + N시 [M분]" → "N[:M] am/pm"
  const periodToAmPm: Record<string, 'am' | 'pm'> = {
    오전: 'am',
    새벽: 'am',
    오후: 'pm',
    저녁: 'pm',
    밤: 'pm',
  };

  s = s.replace(
    /(오전|오후|저녁|밤|새벽)\s*(\d{1,2})\s*시(?:\s*(\d{1,2})\s*분)?/g,
    (_m, period: string, hh: string, mm?: string) => {
      const ampm = periodToAmPm[period] ?? 'am';
      const mins = mm ? mm.padStart(2, '0') : '00';
      return `${hh}:${mins} ${ampm}`;
    }
  );

  // "N시[ M분]" → "N[:M]" (am/pm 없음: chrono가 문맥으로 처리)
  s = s.replace(
    /(\d{1,2})\s*시(?:\s*(\d{1,2})\s*분)?/g,
    (_m, hh: string, mm?: string) => {
      const mins = mm ? mm.padStart(2, '0') : '00';
      return `${hh}:${mins}`;
    }
  );

  return s;
}

// ────────────────────────────────────────────────────────────
// 2) 카테고리/우선순위 규칙
// ────────────────────────────────────────────────────────────
const categoryRules: Record<string, string> = {
  병원: '건강',
  회의: '업무',
  보고서: '업무',
  장보기: '개인',
  운동: '건강',
  공부: '학습',
  발표: '업무',
  청소: '개인',
  코딩: '학습',
  요리: '개인',
};

const priorityKeywords: Record<string, Priority> = {
  긴급: '높음',
  중요: '높음',
  ASAP: '높음',
  '': '보통',
};

// ────────────────────────────────────────────────────────────
// 3) 메인 파서
// ────────────────────────────────────────────────────────────
export function parseTaskInput(input: string): import('../types/Task').Task {
  // 자연어 키워드 추출(분류용)
  const doc = nlp(input);
  const nouns = doc.nouns().out('array');
  const verbs = doc.verbs().out('array');
  const allKeywords = [...nouns, ...verbs];

  const matchedCategory = allKeywords.map(w => categoryRules[w]).find(Boolean);
  const category = matchedCategory ?? '기타';

  const matchedPriority = Object.entries(priorityKeywords).find(([k]) =>
    input.includes(k)
  );
  const priority = matchedPriority?.[1] ?? '보통';

  // ✅ 한국어 → 영어 힌트 변환 후 chrono로 파싱
  const hint = koToEnHints(input);
  const parsedDate = chrono.parseDate(hint, new Date(), { forwardDate: true }) || null;

  const task = {
    id: uuidv4(),
    title: input,
    dueDate: parsedDate,          // Date | null
    category,
    priority,
    createdAt: new Date(),
    durationMinutes: 60,          // 기본 1시간 (캘린더 표시용)
    status: '할 일' as const,
  };

  // 디버그 로그
  console.log('🧠 NLP input:', input);
  console.log('🔁 Preprocessed:', hint);
  console.log('⏰ Parsed dueDate:', parsedDate);

  return task;
}
