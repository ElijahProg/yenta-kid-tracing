"use client"

import type React from "react"
import { useRef, useEffect, useState } from "react"
import { SimpleButton } from "./simple-button"

interface TracingCanvasProps {
  letter: string
  onComplete: () => void
  isCompleted: boolean
}

export function TracingCanvasSimple({ letter, onComplete, isCompleted }: TracingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [hasDrawn, setHasDrawn] = useState(false)
  const [showCelebration, setShowCelebration] = useState(false)
  const [tracingPoints, setTracingPoints] = useState<{ x: number; y: number }[]>([])
  const [isAccurate, setIsAccurate] = useState(false)
  const letterPathRef = useRef<ImageData | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const updateCanvasSize = () => {
      const container = canvas.parentElement
      if (!container) return

      const size = Math.min(container.clientWidth, 500)
      canvas.width = size
      canvas.height = size

      drawLetter()
      capturLetterPath()
    }

    const drawLetter = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      ctx.font = `bold ${canvas.width * 0.7}px Arial`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillStyle = "rgba(139, 92, 246, 0.15)"
      ctx.fillText(letter, canvas.width / 2, canvas.height / 2)

      ctx.setLineDash([10, 10])
      ctx.strokeStyle = "rgba(139, 92, 246, 0.3)"
      ctx.lineWidth = 3
      ctx.strokeText(letter, canvas.width / 2, canvas.height / 2)
      ctx.setLineDash([])
    }

    const capturLetterPath = () => {
      // Draw the letter in full opacity to capture its path
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.font = `bold ${canvas.width * 0.7}px Arial`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillStyle = "rgb(139, 92, 246)"
      ctx.fillText(letter, canvas.width / 2, canvas.height / 2)

      // Capture the image data
      letterPathRef.current = ctx.getImageData(0, 0, canvas.width, canvas.height)

      // Redraw the transparent letter for display
      drawLetter()
    }

    updateCanvasSize()
    window.addEventListener("resize", updateCanvasSize)

    return () => {
      window.removeEventListener("resize", updateCanvasSize)
    }
  }, [letter])

  const isPointOnLetter = (x: number, y: number, tolerance = 40): boolean => {
    if (!letterPathRef.current) return false

    const imageData = letterPathRef.current
    const canvas = canvasRef.current
    if (!canvas) return false

    // Check pixels in a radius around the point
    for (let dx = -tolerance; dx <= tolerance; dx++) {
      for (let dy = -tolerance; dy <= tolerance; dy++) {
        const checkX = Math.floor(x + dx)
        const checkY = Math.floor(y + dy)

        if (checkX < 0 || checkX >= canvas.width || checkY < 0 || checkY >= canvas.height) {
          continue
        }

        const index = (checkY * canvas.width + checkX) * 4
        const alpha = imageData.data[index + 3]

        if (alpha > 0) {
          return true
        }
      }
    }

    return false
  }

  const calculateAccuracy = (points: { x: number; y: number }[]): number => {
    if (points.length === 0) return 0

    let hitCount = 0
    points.forEach((point) => {
      if (isPointOnLetter(point.x, point.y)) {
        hitCount++
      }
    })

    return (hitCount / points.length) * 100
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

    const x = ((clientX - rect.left) / rect.width) * canvas.width
    const y = ((clientY - rect.top) / rect.height) * canvas.height

    return { x, y }
  }

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    setIsDrawing(true)
    setHasDrawn(true)

    const coords = getCoordinates(e)
    if (!coords) return

    setTracingPoints([coords])

    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!ctx) return

    ctx.beginPath()
    ctx.moveTo(coords.x, coords.y)
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return
    e.preventDefault()

    const coords = getCoordinates(e)
    if (!coords) return

    setTracingPoints((prev) => [...prev, coords])

    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!ctx) return

    ctx.lineWidth = 16
    ctx.lineCap = "round"
    ctx.strokeStyle = "rgb(139, 92, 246)"
    ctx.lineTo(coords.x, coords.y)
    ctx.stroke()
  }

  const stopDrawing = () => {
    setIsDrawing(false)
    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (ctx) {
      ctx.beginPath()
    }

    if (tracingPoints.length > 10) {
      const accuracy = calculateAccuracy(tracingPoints)
      console.log("[v0] Tracing accuracy:", accuracy.toFixed(2) + "%")
      setIsAccurate(accuracy >= 60) // Need at least 60% accuracy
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
    ctx.fillText(letter, canvas.width / 2, canvas.height / 2)

    ctx.setLineDash([10, 10])
    ctx.strokeStyle = "rgba(139, 92, 246, 0.3)"
    ctx.lineWidth = 3
    ctx.strokeText(letter, canvas.width / 2, canvas.height / 2)
    ctx.setLineDash([])
  }

  const handleComplete = () => {
    if (!isAccurate) {
      return
    }

    onComplete()
    setShowCelebration(true)
    setTimeout(() => setShowCelebration(false), 2000)
  }

  return (
    <div className="space-y-4 relative">
      {showCelebration && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center bg-yellow-400/20">
          <div className="text-9xl animate-bounce">🎉</div>
        </div>
      )}

      <div className="bg-gradient-to-br from-purple-100 to-yellow-100 rounded-2xl p-4 border-4 border-dashed border-purple-300">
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
        <div className="text-center">
          {isAccurate ? (
            <p className="text-green-600 font-semibold">Great tracing! Click Done to continue.</p>
          ) : (
            <p className="text-orange-600 font-semibold">Try to trace closer to the letter outline.</p>
          )}
        </div>
      )}

      <div className="flex items-center justify-center gap-3">
        <SimpleButton variant="outline" onClick={clearCanvas}>
          <span className="text-xl">↻</span> Clear
        </SimpleButton>

        <SimpleButton onClick={handleComplete} disabled={!hasDrawn || isCompleted || !isAccurate}>
          {isCompleted ? "✅ Completed!" : "🎉 Done!"}
        </SimpleButton>
      </div>

      {isCompleted && (
        <div className="text-center py-4 bg-green-100 rounded-xl border-2 border-green-300">
          <p className="text-lg font-bold text-green-700 animate-bounce">Great job! Keep learning! 🌟</p>
        </div>
      )}
    </div>
  )
}
