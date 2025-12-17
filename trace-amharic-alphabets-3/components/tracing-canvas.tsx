"use client"

import type React from "react"

import { useRef, useEffect, useState } from "react"
import { Button } from "./ui/button"
import { RotateCcw, Sparkles } from "lucide-react"

interface TracingCanvasProps {
  letter: string
  onComplete: () => void
  isCompleted: boolean
}

export function TracingCanvas({ letter, onComplete, isCompleted }: TracingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [isDrawing, setIsDrawing] = useState(false)
  const [hasDrawn, setHasDrawn] = useState(false)
  const [showCelebration, setShowCelebration] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas size
    const updateCanvasSize = () => {
      const container = canvas.parentElement
      if (!container) return

      const size = Math.min(container.clientWidth, 500)
      canvas.width = size
      canvas.height = size

      drawLetter()
    }

    const drawLetter = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Draw dotted outline of letter
      ctx.font = `bold ${canvas.width * 0.7}px Arial`
      ctx.textAlign = "center"
      ctx.textBaseline = "middle"
      ctx.fillStyle = "rgba(139, 92, 246, 0.15)"
      ctx.fillText(letter, canvas.width / 2, canvas.height / 2)

      // Draw dotted border
      ctx.setLineDash([10, 10])
      ctx.strokeStyle = "rgba(139, 92, 246, 0.3)"
      ctx.lineWidth = 3
      ctx.strokeText(letter, canvas.width / 2, canvas.height / 2)
      ctx.setLineDash([])
    }

    updateCanvasSize()
    window.addEventListener("resize", updateCanvasSize)

    return () => {
      window.removeEventListener("resize", updateCanvasSize)
    }
  }, [letter])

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

    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (!ctx) return

    ctx.lineWidth = 16
    ctx.lineCap = "round"
    ctx.strokeStyle = "rgb(139, 92, 246)"
    ctx.lineTo(coords.x, coords.y)
    ctx.stroke()
  }

  const stopDrawing = (e?: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (e) e.preventDefault()
    setIsDrawing(false)

    const canvas = canvasRef.current
    const ctx = canvas?.getContext("2d")
    if (ctx) {
      ctx.beginPath()
    }
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    setHasDrawn(false)

    // Redraw the letter outline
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
    onComplete()

    setShowCelebration(true)
    setTimeout(() => setShowCelebration(false), 2000)

    // Play success sound
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()

      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)

      oscillator.frequency.value = 800
      oscillator.type = "sine"
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)

      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.5)
    } catch (error) {
      console.log("[v0] Audio context not available")
    }
  }

  return (
    <div className="space-y-4 relative">
      {showCelebration && (
        <div className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center">
          <div className="animate-[ping_1s_ease-in-out_2]">
            <Sparkles className="w-32 h-32 text-yellow-400" />
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute w-4 h-4 rounded-full animate-[ping_1.5s_ease-out]"
                style={{
                  backgroundColor: ["#8B5CF6", "#F59E0B", "#10B981"][i % 3],
                  left: `${50 + Math.cos((i * 2 * Math.PI) / 20) * 30}%`,
                  top: `${50 + Math.sin((i * 2 * Math.PI) / 20) * 30}%`,
                  animationDelay: `${i * 0.05}s`,
                }}
              />
            ))}
          </div>
        </div>
      )}

      <div className="bg-gradient-to-br from-primary/5 to-secondary/5 rounded-2xl p-4 border-4 border-dashed border-primary/30">
        <canvas
          ref={canvasRef}
          onMouseDown={startDrawing}
          onMouseMove={draw}
          onMouseUp={stopDrawing}
          onMouseLeave={stopDrawing}
          onTouchStart={startDrawing}
          onTouchMove={draw}
          onTouchEnd={stopDrawing}
          onTouchCancel={stopDrawing}
          className="w-full touch-none cursor-crosshair bg-white rounded-xl shadow-inner"
          style={{ maxWidth: "500px", margin: "0 auto", display: "block" }}
        />
      </div>

      <div className="flex items-center justify-center gap-3">
        <Button
          variant="outline"
          size="lg"
          onClick={clearCanvas}
          className="gap-2 h-12 px-6 rounded-xl border-2 bg-transparent"
        >
          <RotateCcw className="w-4 h-4" />
          Clear
        </Button>

        <Button
          size="lg"
          onClick={handleComplete}
          disabled={!hasDrawn || isCompleted}
          className="gap-2 h-12 px-8 rounded-xl bg-gradient-to-r from-success to-accent hover:opacity-90 text-white"
        >
          {isCompleted ? "✅ Completed!" : "🎉 Done!"}
        </Button>
      </div>

      {isCompleted && (
        <div className="text-center py-4 bg-success/10 rounded-xl border-2 border-success/30">
          <p className="text-lg font-bold text-success animate-bounce">Great job! Keep learning! 🌟</p>
        </div>
      )}
    </div>
  )
}
