"use client"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Play, Pause, Square, RotateCcw } from "lucide-react"

interface TimerProps {
  initialMinutes?: number
  onTimeUp?: () => void
  autoStart?: boolean
  showControls?: boolean
  className?: string
}

export function Timer({
  initialMinutes = 30,
  onTimeUp,
  autoStart = false,
  showControls = true,
  className,
}: TimerProps) {
  const [timeLeft, setTimeLeft] = useState(initialMinutes * 60) // Convert to seconds
  const [isRunning, setIsRunning] = useState(autoStart)
  const [isFinished, setIsFinished] = useState(false)
  const intervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (isRunning && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false)
            setIsFinished(true)
            onTimeUp?.()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
        intervalRef.current = null
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning, timeLeft, onTimeUp])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const handleStart = () => {
    if (timeLeft > 0) {
      setIsRunning(true)
      setIsFinished(false)
    }
  }

  const handlePause = () => {
    setIsRunning(false)
  }

  const handleStop = () => {
    setIsRunning(false)
    setTimeLeft(initialMinutes * 60)
    setIsFinished(false)
  }

  const handleReset = () => {
    setIsRunning(false)
    setTimeLeft(initialMinutes * 60)
    setIsFinished(false)
  }

  const getTimeColor = () => {
    if (isFinished) return "text-red-600"
    if (timeLeft <= 300) return "text-orange-600" // Last 5 minutes
    if (timeLeft <= 600) return "text-yellow-600" // Last 10 minutes
    return "text-green-600"
  }

  const getBackgroundColor = () => {
    if (isFinished) return "bg-red-50 border-red-200"
    if (timeLeft <= 300) return "bg-orange-50 border-orange-200"
    if (timeLeft <= 600) return "bg-yellow-50 border-yellow-200"
    return "bg-green-50 border-green-200"
  }

  return (
    <Card className={`${getBackgroundColor()} ${className}`}>
      <CardContent className="p-4">
        <div className="text-center space-y-4">
          <div className="space-y-1">
            <div className={`text-4xl font-mono font-bold ${getTimeColor()}`}>{formatTime(timeLeft)}</div>
            <div className="text-sm text-gray-600">
              {isFinished ? "Tempo Esgotado!" : isRunning ? "Em andamento" : "Pausado"}
            </div>
          </div>

          {showControls && (
            <div className="flex justify-center gap-2">
              {!isRunning ? (
                <Button onClick={handleStart} disabled={timeLeft === 0} size="sm" variant="outline">
                  <Play className="w-4 h-4 mr-1" />
                  Iniciar
                </Button>
              ) : (
                <Button onClick={handlePause} size="sm" variant="outline">
                  <Pause className="w-4 h-4 mr-1" />
                  Pausar
                </Button>
              )}

              <Button onClick={handleStop} size="sm" variant="outline">
                <Square className="w-4 h-4 mr-1" />
                Parar
              </Button>

              <Button onClick={handleReset} size="sm" variant="outline">
                <RotateCcw className="w-4 h-4 mr-1" />
                Reset
              </Button>
            </div>
          )}

          {isFinished && (
            <div className="text-sm text-red-600 font-medium">⏰ O tempo para esta avaliação se esgotou!</div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
