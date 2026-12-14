import { ToastProvider } from './components/Toast'
import { Screen } from './components/Screen'
import { Button } from './components/Button'

export default function App() {
  return (
    <ToastProvider>
      <Screen bottom={<Button block>+ 물건 올리기</Button>}>
        <h1 className="text-xl font-bold">한번에판매</h1>
        <p className="mt-1 text-sm text-sub">한번에판매 · 팔리면 남은 글까지 한 번에 정리</p>
      </Screen>
    </ToastProvider>
  )
}
