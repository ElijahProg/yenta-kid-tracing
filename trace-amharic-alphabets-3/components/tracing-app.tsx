"use client"

import { useState } from "react"
import { TracingCanvas } from "./tracing-canvas"
import { Button } from "./ui/button"
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react"

// Amharic alphabet characters (Fidel)
const amharicAlphabet = [
  { char: "ሀ", name: "hä" },
  { char: "ለ", name: "lə" },
  { char: "ሐ", name: "ḥä" },
  { char: "መ", name: "mə" },
  { char: "ሠ", name: "śä" },
  { char: "ረ", name: "rə" },
  { char: "ሰ", name: "sə" },
  { char: "ሸ", name: "šə" },
  { char: "ቀ", name: "qə" },
  { char: "በ", name: "bə" },
  { char: "ተ", name: "tə" },
  { char: "ቸ", name: "čə" },
  { char: "ኀ", name: "ḫä" },
  { char: "ነ", name: "nə" },
  { char: "ኘ", name: "ñə" },
  { char: "አ", name: "ʾä" },
  { char: "ከ", name: "kə" },
  { char: "ኸ", name: "ḫə" },
  { char: "ወ", name: "wə" },
  { char: "ዐ", name: "ʿä" },
  { char: "ዘ", name: "zə" },
  { char: "ዠ", name: "žə" },
  { char: "የ", name: "yə" },
  { char: "ደ", name: "də" },
  { char: "ጀ", name: "ǧə" },
  { char: "ገ", name: "gə" },
  { char: "ጠ", name: "ṭə" },
  { char: "ጨ", name: "č̣ə" },
  { char: "ጰ", name: "p̣ə" },
  { char: "ጸ", name: "ṣä" },
  { char: "ፀ", name: "ṣ́ä" },
  { char: "ፈ", name: "fə" },
  { char: "ፐ", name: "pə" },
]

export function TracingApp() {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [completedLetters, setCompletedLetters] = useState<number[]>([])

  const handleNext = () => {
    if (currentIndex < amharicAlphabet.length - 1) {
      setCurrentIndex(currentIndex + 1)
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1)
    }
  }

  const handleComplete = () => {
    setCompletedLetters((prev) => {
      if (!prev.includes(currentIndex)) {
        return [...prev, currentIndex]
      }
      return prev
    })
  }

  const currentLetter = amharicAlphabet[currentIndex]
  const isCompleted = completedLetters.includes(currentIndex)

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <Sparkles className="w-8 h-8 text-secondary" />
          <h1 className="text-4xl md:text-5xl font-bold text-primary">ፊደል መማሪያ</h1>
          <Sparkles className="w-8 h-8 text-accent" />
        </div>
        <p className="text-lg md:text-xl text-muted-foreground font-medium">Learn Amharic Letters</p>
      </div>

      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-foreground">
            Letter {currentIndex + 1} of {amharicAlphabet.length}
          </span>
          <span className="text-sm font-medium text-success">{completedLetters.length} completed! 🎉</span>
        </div>
        <div className="h-3 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-primary via-secondary to-accent transition-all duration-500 rounded-full"
            style={{
              width: `${((currentIndex + 1) / amharicAlphabet.length) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Current Letter Display */}
      <div className="bg-card rounded-3xl shadow-lg p-6 mb-6 border-4 border-primary/20">
        <div className="text-center mb-4">
          <div className="inline-flex items-center gap-3 bg-primary/10 px-6 py-3 rounded-2xl">
            <span className="text-6xl md:text-8xl font-bold text-primary">{currentLetter.char}</span>
            {isCompleted && <span className="text-4xl animate-bounce">✨</span>}
          </div>
          <p className="text-xl md:text-2xl text-muted-foreground mt-3 font-medium">{currentLetter.name}</p>
        </div>

        {/* Tracing Canvas */}
        <TracingCanvas letter={currentLetter.char} onComplete={handleComplete} isCompleted={isCompleted} />
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center justify-center gap-4">
        <Button
          size="lg"
          variant="outline"
          onClick={handlePrevious}
          disabled={currentIndex === 0}
          className="gap-2 text-lg h-14 px-6 rounded-2xl border-2 bg-transparent"
        >
          <ChevronLeft className="w-5 h-5" />
          Previous
        </Button>

        <Button
          size="lg"
          onClick={handleNext}
          disabled={currentIndex === amharicAlphabet.length - 1}
          className="gap-2 text-lg h-14 px-8 rounded-2xl bg-gradient-to-r from-primary to-secondary hover:opacity-90"
        >
          Next
          <ChevronRight className="w-5 h-5" />
        </Button>
      </div>

      {/* Letter Grid - Quick Navigation */}
      <div className="mt-12 bg-card rounded-3xl shadow-lg p-6 border-2 border-border">
        <h2 className="text-2xl font-bold text-center mb-6 text-foreground">All Letters</h2>
        <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-11 gap-2 md:gap-3">
          {amharicAlphabet.map((letter, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`
                aspect-square rounded-xl text-2xl md:text-3xl font-bold
                transition-all duration-200 relative
                ${
                  currentIndex === index
                    ? "bg-gradient-to-br from-primary to-secondary text-primary-foreground scale-110 shadow-lg"
                    : "bg-muted hover:bg-primary/20 text-foreground hover:scale-105"
                }
              `}
            >
              {letter.char}
              {completedLetters.includes(index) && <span className="absolute -top-1 -right-1 text-sm">✅</span>}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
