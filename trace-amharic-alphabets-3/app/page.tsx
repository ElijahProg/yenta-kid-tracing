"use client"

import type React from "react"

import { useRef, useEffect, useState } from "react"

const AMHARIC_LETTERS = [
  "ሀ",
  "ሁ",
  "ሂ",
  "ሃ",
  "ሄ",
  "ህ",
  "ሆ",
  "ለ",
  "ሉ",
  "ሊ",
  "ላ",
  "ሌ",
  "ል",
  "ሎ",
  "ሐ",
  "ሑ",
  "ሒ",
  "ሓ",
  "ሔ",
  "ሕ",
  "ሖ",
  "መ",
  "ሙ",
  "ሚ",
  "ማ",
  "ሜ",
  "ም",
  "ሞ",
  "ረ",
  "ሩ",
  "ሪ",
  "ራ",
  "ሬ",
  "ር",
  "ሮ",
]

export default function Page() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [completedIndices, setCompletedIndices] = useState<number[]>([])
  const [isDrawing, setIsDrawing] = useState(false)
  const [hasDrawn, setHasDrawn] = useState(false)
  const [tracingPoints, setTracingPoints] = useState<{ x: number; y: number }[]>([])
  const [isAccurate, setIsAccurate] = useState(false)
  const [showCelebration, setShowCelebration] = useState(false)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const letterPathRef = useRef<ImageData | null>(null)
  const letterPixelsRef = useRef<{ x: number; y: number }[]>([])

  const currentLetter = AMHARIC_LETTERS[currentIndex]
  const isCompleted = completedIndices.includes(currentIndex)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const updateCanvasSize = () => {
      const container = canvas.parentElement
      if (!container) return

      const size = Math.min(container.clientWidth - 32, 500)
      canvas.width = size
      canvas.height = size

      drawLetter()
      captureLetterPath()
    }

    const drawLetter = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.font = `bold ${canvas.width * 0.7}px Arial`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillStyle = "rgba(139, 92, 246, 0.15)"
      ctx.fillText(currentLetter, canvas.width / 2, canvas.height / 2)

      ctx.setLineDash([10, 10])
      ctx.strokeStyle = "rgba(139, 92, 246, 0.3)"
      ctx.lineWidth = 3
      ctx.strokeText(currentLetter, canvas.width / 2, canvas.height / 2)
      ctx.setLineDash([])
    }

    const captureLetterPath = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.font = `bold ${canvas.width * 0.7}px Arial`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillStyle = "rgb(139, 92, 246)"
      ctx.fillText(currentLetter, canvas.width / 2, canvas.height / 2)
      letterPathRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height)

      const pixels: { x: number; y: number }[] = []
      const imageData = letterPathRef.current
      for (let y = 0; y < canvas.height; y += 5) {
        for (let x = 0; x < canvas.width; x += 5) {
          const index = (y * canvas.width + x) * 4
          if (imageData.data[index + 3] > 128) {
            pixels.push({ x, y })
          }
        }
      }
      letterPixelsRef.current = pixels

      drawLetter()
    }

    updateCanvasSize()
    window.addEventListener("resize", updateCanvasSize)
    return () => window.removeEventListener("resize", updateCanvasSize)
  }, [currentLetter])

  const isPointOnLetter = (x: number, y: number, tolerance = 40): boolean => {
    if (!letterPathRef.current || !canvasRef.current) return false
    const imageData = letterPathRef.current
    const canvas = canvasRef.current

    for (let dx = -tolerance; dx <= tolerance; dx++) {
      for (let dy = -tolerance; dy <= tolerance; dy++) {
        const checkX = Math.floor(x + dx)
        const checkY = Math.floor(y + dy)
        if (checkX < 0 || checkX >= canvas.width || checkY < 0 || checkY >= canvas.height) continue
        const index = (checkY * canvas.width + checkX) * 4
        if (imageData.data[index + 3] > 0) return true
      }
    }
    return false
  }

  const calculateLetterCoverage = (points: { x: number; y: number }[]): number => {
    if (letterPixelsRef.current.length === 0) return 0

    let coveredCount = 0
    const coverRadius = 30

    letterPixelsRef.current.forEach((letterPixel) => {
      const isCovered = points.some((point) => {
        const dx = point.x - letterPixel.x
        const dy = point.y - letterPixel.y
        return Math.sqrt(dx * dx + dy * dy) <= coverRadius
      })
      if (isCovered) coveredCount++
    })

    return (coveredCount / letterPixelsRef.current.length) * 100
  }

  const calculateAccuracy = (
    points: { x: number; y: number }[],
  ): { hitAccuracy: number; coverage: number; overall: boolean } => {
    if (points.length === 0) return { hitAccuracy: 0, coverage: 0, overall: false }

    let hitCount = 0
    points.forEach((point) => {
      if (isPointOnLetter(point.x, point.y)) hitCount++
    })
    const hitAccuracy = (hitCount / points.length) * 100

    const coverage = calculateLetterCoverage(points)

    const overall = hitAccuracy >= 70 && coverage >= 50 && points.length >= 30

    return { hitAccuracy, coverage, overall }
  }

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    let clientX: number, clientY: number

    if ("touches" in e) {
      const touch = e.touches[0]
      if (!touch) return null
      clientX = touch.clientX
      clientY = touch.clientY
    } else {
      clientX = e.clientX
      clientY = e.clientY
    }

    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    }
  }

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    setIsDrawing(true)
    setHasDrawn(true)
    const coords = getCoordinates(e)
    if (!coords) return
    setTracingPoints([coords])
    const ctx = canvasRef.current?.getContext("2d")
    if (ctx) {
      ctx.beginPath()
      ctx.moveTo(coords.x, coords.y)
    }
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    e.preventDefault()
    const coords = getCoordinates(e)
    if (!coords) return
    setTracingPoints((prev) => [...prev, coords])
    const ctx = canvasRef.current?.getContext("2d")
    if (ctx) {
      ctx.lineWidth = 16
      ctx.lineCap = "round"
      ctx.strokeStyle = "rgb(139, 92, 246)"
      ctx.lineTo(coords.x, coords.y)
      ctx.stroke()
    }
  }

  const stopDrawing = () => {
    setIsDrawing(false)
    const ctx = canvasRef.current?.getContext("2d")
    if (ctx) ctx.beginPath()
    if (tracingPoints.length > 10) {
      const result = calculateAccuracy(tracingPoints)
      setIsAccurate(result.overall)
    }
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    setHasDrawn(false)
    setTracingPoints([])
    setIsAccurate(false)

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.font = `bold ${canvas.width * 0.7}px Arial`
    ctx.textAlign = "center"
    ctx.textBaseline = "middle"
    ctx.fillStyle = "rgba(139, 92, 246, 0.15)"
    ctx.fillText(currentLetter, canvas.width / 2, canvas.height / 2)
    ctx.setLineDash([10, 10])
    ctx.strokeStyle = "rgba(139, 92, 246, 0.3)"
    ctx.lineWidth = 3
    ctx.strokeText(currentLetter, canvas.width / 2, canvas.height / 2)
    ctx.setLineDash([])
  }

  const handleComplete = () => {
    if (!isAccurate || isCompleted) return
    setCompletedIndices([...completedIndices, currentIndex])
    setShowCelebration(true)
    setTimeout(() => setShowCelebration(false), 2000)
    setTimeout(() => {
      if (currentIndex < AMHARIC_LETTERS.length - 1) {
        setCurrentIndex(currentIndex + 1)
        setHasDrawn(false)
        setTracingPoints([])
        setIsAccurate(false)
      }
    }, 2500)
  }

  const goToLetter = (index: number) => {
    setCurrentIndex(index)
    setHasDrawn(false)
    setTracingPoints([])
    setIsAccurate(false)
    clearCanvas()
  }

  const goNext = () => {
    if (currentIndex < AMHARIC_LETTERS.length - 1) goToLetter(currentIndex + 1)
  }

  const goPrev = () => {
    if (currentIndex > 0) goToLetter(currentIndex - 1)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-400 via-yellow-300 to-green-400 p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl md:text-5xl font-bold text-center mb-2 text-white drop-shadow-lg">
          Amharic Alphabet Tracing
        </h1>
        <p className="text-center text-white/90 mb-6 text-lg">
          Trace the letter {currentLetter} - {currentIndex + 1} of {AMHARIC_LETTERS.length}
        </p>

        <div className="bg-white rounded-3xl shadow-2xl p-6 mb-6">
          {showCelebration && (
            <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center bg-yellow-400/20">
              <div className="text-9xl animate-bounce">🎉</div>
            </div>
          )}

          <div className="bg-gradient-to-br from-purple-100 to-yellow-100 rounded-2xl p-4 border-4 border-dashed border-purple-300 mb-4">
            <canvas
              ref={canvasRef}
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
              className="w-full touch-none cursor-crosshair bg-white rounded-xl shadow-inner"
              style={{ maxWidth: "500px", margin: "0 auto", display: "block" }}
            />
          </div>

          {hasDrawn && !isCompleted && (
            <div className="text-center mb-4">
              {isAccurate ? (
                <p className="text-green-600 font-semibold text-lg">Great tracing! Click Done to continue.</p>
              ) : (
                <p className="text-orange-600 font-semibold text-lg">Try to trace closer to the letter outline.</p>
              )}
            </div>
          )}

          <div className="flex items-center justify-center gap-3 mb-4">
            <button
              onClick={clearCanvas}
              className="px-6 py-3 bg-white border-2 border-purple-300 text-purple-700 font-semibold rounded-xl hover:bg-purple-50 transition-colors"
            >
              <span className="text-xl">↻</span> Clear
            </button>
            <button
              onClick={handleComplete}
              disabled={!hasDrawn || isCompleted || !isAccurate}
              className="px-6 py-3 bg-purple-500 text-white font-semibold rounded-xl hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              {isCompleted ? "✅ Completed!" : "🎉 Done!"}
            </button>
          </div>

          {isCompleted && (
            <div className="text-center py-4 bg-green-100 rounded-xl border-2 border-green-300 mb-4">
              <p className="text-lg font-bold text-green-700 animate-bounce">Great job! Keep learning! 🌟</p>
            </div>
          )}

          <div className="flex items-center justify-center gap-3">
            <button
              onClick={goPrev}
              disabled={currentIndex === 0}
              className="px-4 py-2 bg-yellow-400 text-yellow-900 font-semibold rounded-lg hover:bg-yellow-500 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              ← Previous
            </button>
            <span className="text-gray-600 font-medium">
              {currentIndex + 1} / {AMHARIC_LETTERS.length}
            </span>
            <button
              onClick={goNext}
              disabled={currentIndex === AMHARIC_LETTERS.length - 1}
              className="px-4 py-2 bg-yellow-400 text-yellow-900 font-semibold rounded-lg hover:bg-yellow-500 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            >
              Next →
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-2xl p-6">
          <h2 className="text-2xl font-bold text-center mb-4 text-purple-700">All Letters</h2>
          <div className="grid grid-cols-7 gap-2">
            {AMHARIC_LETTERS.map((letter, index) => (
              <button
                key={index}
                onClick={() => goToLetter(index)}
                className={`
                  aspect-square rounded-lg font-bold text-2xl transition-all relative
                  ${
                    index === currentIndex
                      ? "bg-purple-500 text-white ring-4 ring-purple-300"
                      : "bg-purple-100 text-purple-700 hover:bg-purple-200"
                  }
                `}
              >
                {letter}
                {completedIndices.includes(index) && (
                  <span className="absolute top-0 right-0 text-green-500 text-sm">✓</span>
                )}
              </button>
            ))}
          </div>
          <p className="text-center mt-4 text-gray-600">
            Progress: {completedIndices.length} / {AMHARIC_LETTERS.length} completed
          </p>
        </div>
      </div>
    </main>
  )
}
