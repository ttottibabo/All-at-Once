import type { Draft, DraftInput, Platform, Sentence } from '../types'
import { formatPrice } from '../lib/format'

/**
 * 앱별 판매글 Mock 생성기 (spec 5절)
 * - 외부 LLM 호출 없음
 * - 가격·하자는 사용자 입력값을 글자 그대로 넣는다 (P-02⑤)
 */

export const MOCK_DELAY_MS = 2500
export const TIMEOUT_MS = 20000

export type GenerateFailReason = 'fail' | 'offline' | 'timeout'

export class GenerateError extends Error {
  reason: GenerateFailReason
  constructor(reason: GenerateFailReason) {
    super(reason)
    this.reason = reason
  }
}

type Tone = { title: (t: string, p: string) => string; open: (t: string) => string[]; price: (p: string) => string; close: string[] }

const TONES: Record<Platform, Tone> = {
  daangn: {
    title: (t) => `${t} 팝니다`,
    open: (t) => [`${t} 판매해요.`],
    price: (p) => `가격은 ${p}이에요.`,
    close: ['동네 직거래 원해요. 편하게 채팅 주세요.', '집 근처에서 직거래로 거래해요. 채팅 주세요.', '시간 맞춰 직거래해요. 궁금한 점은 채팅으로 물어봐 주세요.'],
  },
  bunjang: {
    title: (t) => `${t} 판매`,
    open: (t) => [`${t} 판매합니다.`],
    price: (p) => `판매 가격 ${p}입니다.`,
    close: ['택배 거래 가능해요. 번개톡 주세요.', '직거래·택배 모두 가능합니다. 번개톡으로 문의 주세요.', '구매 전 궁금한 점은 번개톡으로 편하게 물어봐 주세요.'],
  },
  joongna: {
    title: (t, p) => `${t} 팝니다 (${p})`,
    open: (t) => [`${t} 판매합니다.`],
    price: (p) => `가격: ${p}`,
    close: ['직거래·택배 모두 가능합니다. 문의는 채팅 주세요.', '거래 방법은 채팅으로 맞춰 드려요.', '편한 거래 방법을 채팅으로 알려 주세요.'],
  },
}

function defectSentence(defects: string): string {
  return `하자·구성품: ${defects}`
}

/** 앱별 Mock 초안 1개. variant가 달라지면 문장이 조금씩 바뀐다 ([다시 만들기]) */
function mockDraft(input: DraftInput, platform: Platform, variant: number): Draft {
  const tone = TONES[platform]
  const price = formatPrice(input.price)
  const sentences: Sentence[] = [
    ...tone.open(input.title).map((text) => ({ text, kind: 'normal' as const })),
    { text: tone.price(price), kind: 'price' },
    { text: defectSentence(input.defects), kind: 'defect' },
    { text: tone.close[variant % tone.close.length], kind: 'normal' },
  ]
  return { platform, title: tone.title(input.title, price), sentences, isFallback: false }
}

/** 기본 문구 템플릿 (spec 6절) — 앱이 달라도 v1은 같은 문구 */
export function buildFallbackDraft(input: DraftInput, platform: Platform): Draft {
  return {
    platform,
    title: input.title,
    sentences: [
      { text: `${input.title} 팝니다.`, kind: 'normal' },
      { text: `가격 ${formatPrice(input.price)}.`, kind: 'price' },
      { text: `${defectSentence(input.defects)}.`, kind: 'defect' },
      { text: '직거래 선호해요.', kind: 'normal' },
    ],
    isFallback: true,
  }
}

export function buildFallbackDrafts(input: DraftInput): Draft[] {
  return input.platforms.map((p) => buildFallbackDraft(input, p))
}

/** P-01③ 검수: 입력 가격이 글자 그대로 있고, 하자 문장이 빠지지 않았는지 */
export function validateDraft(draft: Draft, input: DraftInput): boolean {
  const text = [draft.title, ...draft.sentences.map((s) => s.text)].join('\n')
  const hasPrice = text.includes(formatPrice(input.price))
  const hasDefects = text.includes(input.defects.trim())
  return hasPrice && hasDefects
}

/** 검수에 실패한 앱 초안만 기본 문구로 교체 (P-01③) */
export function applyValidation(drafts: Draft[], input: DraftInput): Draft[] {
  return drafts.map((d) => (validateDraft(d, input) ? d : buildFallbackDraft(input, d.platform)))
}

/**
 * Mock 초안 생성. 2.5초 뒤 결과를 준다.
 * forceFail=true 이면 실패, 오프라인이면 'offline' 실패, 20초 안에 응답이 없으면 'timeout' 실패 (P-01①).
 */
export function generateDrafts(
  input: DraftInput,
  { forceFail = false, variant = 0, signal }: { forceFail?: boolean; variant?: number; signal?: AbortSignal } = {},
): Promise<Draft[]> {
  const work = new Promise<Draft[]>((resolve, reject) => {
    const t = window.setTimeout(() => {
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return reject(new GenerateError('offline'))
      if (forceFail) return reject(new GenerateError('fail'))
      resolve(input.platforms.map((p) => mockDraft(input, p, variant)))
    }, MOCK_DELAY_MS)
    signal?.addEventListener('abort', () => {
      window.clearTimeout(t)
      reject(new DOMException('aborted', 'AbortError'))
    })
  })
  const timeout = new Promise<never>((_, reject) => {
    const t = window.setTimeout(() => reject(new GenerateError('timeout')), TIMEOUT_MS)
    signal?.addEventListener('abort', () => window.clearTimeout(t))
  })
  return Promise.race([work, timeout]).then((drafts) => applyValidation(drafts, input))
}

/** 복사용 텍스트: 제목 + 빈 줄 + 본문(문장마다 줄바꿈) */
export function draftToText(draft: Draft): string {
  return `${draft.title}\n\n${draft.sentences.map((s) => s.text).join('\n')}`
}
