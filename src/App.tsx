import { useCallback, useEffect, useMemo, useState } from 'react'
import type { Item } from './types'
import { loadItems, saveItems } from './lib/storage'
import { getAlerts, HOUR } from './lib/alerts'
import { scenarioItems, SCENARIOS, SAMPLE_PHOTO_URL } from './mocks/scenarios'
import { ToastProvider, useToast } from './components/Toast'
import { Home } from './screens/Home'
import { Register, EMPTY_FORM, type FormState } from './screens/Register'

type Route = { name: 'home' } | { name: 'register' }

function AppInner() {
  const toast = useToast()
  const [route, setRoute] = useState<Route>({ name: 'home' })
  const [items, setItems] = useState<Item[]>([])
  const [loading, setLoading] = useState(true)
  const [loadFailed, setLoadFailed] = useState(false)
  // 사진은 저장하지 않고 이번 방문 동안 메모리에만 둔다 (P-02②)
  const [photos] = useState<Record<string, string>>({})
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [forceFail, setForceFail] = useState(false)
  const [now, setNow] = useState(() => Date.now())

  // 0-01 Loading: localStorage 읽기
  useEffect(() => {
    const res = loadItems()
    setItems(res.items)
    setLoadFailed(!res.ok)
    setLoading(false)
  }, [])

  // 저장 (실패해도 메모리 상태로 계속 동작)
  useEffect(() => {
    if (!loading) saveItems(items)
  }, [items, loading])

  // 홈으로 올 때마다 알림 조건을 다시 계산 (앱을 연 시점에 계산 · P-04③)
  useEffect(() => {
    if (route.name === 'home') setNow(Date.now())
  }, [route])

  const alerts = useMemo(() => getAlerts(items, now), [items, now])

  const fillSample = useCallback(() => setItems(scenarioItems()), [])

  const fillSampleForm = useCallback(() => {
    const s = SCENARIOS[0]
    setForm({
      photos: [{ id: 'sample', url: SAMPLE_PHOTO_URL }],
      title: s.title,
      price: String(s.price),
      defects: s.defects,
      platforms: s.platforms,
    })
  }, [])

  const startRegister = () => {
    setForm(EMPTY_FORM)
    setRoute({ name: 'register' })
  }

  const ageSold = useCallback(() => {
    const t = Date.now()
    setItems((prev) => prev.map((it) => (it.status === 'sold' ? { ...it, soldAt: t - 3 * HOUR } : it)))
    setNow(t)
  }, [])

  return (
    <>
      {route.name === 'home' && (
        <Home
          loading={loading}
          loadFailed={loadFailed}
          items={items}
          alerts={alerts}
          photoOf={(id) => photos[id]}
          onAdd={startRegister}
          onSold={() => toast('FE-12에서 연결')}
          onOpenCleanup={() => toast('FE-13에서 연결')}
          onFillSample={fillSample}
          onAgeSold={ageSold}
        />
      )}
      {route.name === 'register' && (
        <Register
          form={form}
          onChange={setForm}
          onBack={() => setRoute({ name: 'home' })}
          onSubmit={() => toast('FE-09에서 연결')}
          onFillSample={fillSampleForm}
          forceFail={forceFail}
          onToggleFail={setForceFail}
        />
      )}
    </>
  )
}

export default function App() {
  return (
    <ToastProvider>
      <AppInner />
    </ToastProvider>
  )
}
