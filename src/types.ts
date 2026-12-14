export type Platform = 'daangn' | 'bunjang' | 'joongna'

export type ItemStatus = 'selling' | 'sold' | 'done'

/** 물건 (CLAUDE.md 5절 모델 그대로, 필드 추가 없음 · spec 5-1) */
export type Item = {
  id: string
  title: string
  /** 사용자가 입력한 가격(원). AI가 정하지 않는다 */
  price: number
  /** 사용자가 입력한 하자·구성품 문장 그대로 */
  defects: string
  /** 사진은 저장하지 않는다 (P-02②) → 항상 빈 배열로 저장 */
  photos: string[]
  platforms: Platform[]
  status: ItemStatus
  soldPlatform: Platform | null
  /** epoch ms */
  soldAt: number | null
  /** epoch ms */
  completedAt: number | null
  cleaned: Partial<Record<Platform, boolean>>
  /** 저장 시점의 앱별 초안 (사용자 수정본). 예전·예시 데이터에는 없을 수 있다 (UT-05) */
  drafts?: Draft[]
}

/** 1-01 입력값 */
export type DraftInput = {
  title: string
  price: number
  defects: string
  platforms: Platform[]
}

export type SentenceKind = 'normal' | 'price' | 'defect'

export type Sentence = { text: string; kind: SentenceKind }

/** 앱별 초안 */
export type Draft = {
  platform: Platform
  title: string
  sentences: Sentence[]
  /** 기본 문구로 채워졌는지 (P-01 ②③) */
  isFallback: boolean
}
