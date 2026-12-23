import { useEffect } from 'react'
import { startMock } from './lib/mockSource'

export default function App() {
  useEffect(() => {
    let count = 0
    const stop = startMock((s) => { count += s.length })
    const t = setInterval(() => { console.log('samples/s:', count); count = 0 }, 1000)
    return () => { stop(); clearInterval(t) }
  }, [])
  return (
    <main className="min-h-screen bg-gray-950 text-gray-100 p-6">
      <h1 className="text-3xl font-bold">MyoScope</h1>
      <div className="mt-4 h-64 rounded-xl bg-gray-800" />
    </main>
  )
}