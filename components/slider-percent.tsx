"use client"

import type React from "react"

import { Slider } from "@/components/ui/slider"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { useState, useEffect } from "react"

interface SliderPercentProps {
  label: string
  value: number
  onChange: (value: number) => void
  maxValue?: number
  disabled?: boolean
  description?: string
  className?: string
}

export function SliderPercent({
  label,
  value,
  onChange,
  maxValue = 100,
  disabled = false,
  description,
  className,
}: SliderPercentProps) {
  const [inputValue, setInputValue] = useState(value.toString())

  useEffect(() => {
    setInputValue(value.toString())
  }, [value])

  const handleSliderChange = (newValue: number[]) => {
    const val = newValue[0]
    onChange(val)
    setInputValue(val.toString())
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    setInputValue(val)

    const numVal = Number.parseFloat(val)
    if (!Number.isNaN(numVal) && numVal >= 0 && numVal <= maxValue) {
      onChange(numVal)
    }
  }

  const handleInputBlur = () => {
    const numVal = Number.parseFloat(inputValue)
    if (Number.isNaN(numVal) || numVal < 0) {
      setInputValue("0")
      onChange(0)
    } else if (numVal > maxValue) {
      setInputValue(maxValue.toString())
      onChange(maxValue)
    }
  }

  const percentage = maxValue > 0 ? (value / maxValue) * 100 : 0

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <Label className="text-sm font-medium">{label}</Label>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            value={inputValue}
            onChange={handleInputChange}
            onBlur={handleInputBlur}
            disabled={disabled}
            className="w-20 h-8 text-sm text-center"
            min="0"
            max={maxValue}
            step="0.1"
          />
          <span className="text-sm text-gray-500">/ {maxValue}</span>
        </div>
      </div>

      <div className="space-y-2">
        <Slider
          value={[value]}
          onValueChange={handleSliderChange}
          max={maxValue}
          step={0.1}
          disabled={disabled}
          className="w-full"
        />
        <div className="flex justify-between text-xs text-gray-500">
          <span>0</span>
          <span className="font-medium">{percentage.toFixed(1)}%</span>
          <span>{maxValue}</span>
        </div>
      </div>

      {description && <p className="text-xs text-gray-600">{description}</p>}
    </div>
  )
}
