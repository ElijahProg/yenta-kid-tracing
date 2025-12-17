"use client"

import { useState } from "react"
import { TracingCanvasSimple } from "./tracing-canvas-simple"
import { SimpleButton } from "./simple-button"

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

export function TracingAppSimple() {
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
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-3 mb-4">
          <span className="text-4xl">✨</span>
          <h1 className="text-4xl md:text-5xl font-bold text-purple-600">ፊደል መማሪያ</h1>
          <span className="text-4xl">✨</span>
        </div>
        <p className="text-lg md:text-xl text-gray-600 font-medium">Learn Amharic Letters</p>
      </div>

      <div className="mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">
            Letter {currentIndex + 1} of {amharicAlphabet.length}
          </span>
          <span className="text-sm font-medium text-green-600">{completedLetters.length} completed! 🎉</span>
        </div>
        <div className="h-3 bg-gray-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-600 via-yellow-500 to-green-500 transition-all duration-500 rounded-full"
            style={{
              width: `${((currentIndex + 1) / amharicAlphabet.length) * 100}%`,
            }}
          />
        </div>
      </div>

      <div className="bg-white rounded-3xl shadow-lg p-6 mb-6 border-4 border-purple-200">
        <div className="text-center mb-4">
          <div className="inline-flex items-center gap-3 bg-purple-100 px-6 py-3 rounded-2xl">
            <span className="text-6xl md:text-8xl font-bold text-purple-600">{currentLetter.char}</span>
            {isCompleted && <span className="text-4xl animate-bounce">✨</span>}
          </div>
          <p className="text-xl md:text-2xl text-gray-600 mt-3 font-medium">{currentLetter.name}</p>
        </div>

        <TracingCanvasSimple letter={currentLetter.char} onComplete={handleComplete} isCompleted={isCompleted} />
      </div>

      <div className="flex items-center justify-center gap-4">
        <SimpleButton variant="outline" onClick={handlePrevious} disabled={currentIndex === 0}>
          <span className="text-xl">←</span> Previous
        </SimpleButton>

        <SimpleButton onClick={handleNext} disabled={currentIndex === amharicAlphabet.length - 1}>
          Next <span className="text-xl">→</span>
        </SimpleButton>
      </div>

      <div className="mt-12 bg-white rounded-3xl shadow-lg p-6 border-2 border-gray-200">
        <h2 className="text-2xl font-bold text-center mb-6 text-gray-800">All Letters</h2>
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
                    ? "bg-gradient-to-br from-purple-600 to-yellow-500 text-white scale-110 shadow-lg"
                    : "bg-gray-100 hover:bg-purple-100 text-gray-800 hover:scale-105"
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
