import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSimulatedProgress } from './useSimulatedProgress'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms))

describe('useSimulatedProgress', () => {
  it('tidak terlihat saat tidak ada yang dimuat', () => {
    const { result } = renderHook(() => useSimulatedProgress(false))
    expect(result.current.visible).toBe(false)
  })

  it('naik bertahap tapi tidak pernah melewati 90% selama masih memuat', () => {
    const { result } = renderHook(() => useSimulatedProgress(true))
    expect(result.current).toEqual({ percent: 0, visible: true })

    advance(400)
    const early = result.current.percent
    expect(early).toBeGreaterThan(30)
    expect(early).toBeLessThan(90)

    advance(10_000)
    expect(result.current.percent).toBeGreaterThan(early)
    expect(result.current.percent).toBeLessThanOrEqual(90)
  })

  it('selesai → 100%, ditahan sebentar, lalu disembunyikan', () => {
    const { result, rerender } = renderHook(({ active }) => useSimulatedProgress(active), {
      initialProps: { active: true },
    })
    advance(300)

    rerender({ active: false })
    expect(result.current).toEqual({ percent: 100, visible: true })

    advance(400)
    expect(result.current.visible).toBe(false)
  })

  it('mulai lagi dari 0 untuk request berikutnya', () => {
    const { result, rerender } = renderHook(({ active }) => useSimulatedProgress(active), {
      initialProps: { active: true },
    })
    advance(1000)
    rerender({ active: false })
    advance(400)

    rerender({ active: true })
    expect(result.current).toEqual({ percent: 0, visible: true })
  })
})
