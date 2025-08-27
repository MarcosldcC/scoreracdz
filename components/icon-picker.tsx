"use client"

import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { useState } from "react"

interface IconPickerProps {
  label: string
  value: string
  onChange: (icon: string) => void
}

const availableIcons = [
  { name: "robot", icon: "🤖", label: "Robô" },
  { name: "gear", icon: "⚙️", label: "Engrenagem" },
  { name: "lightning", icon: "⚡", label: "Raio" },
  { name: "rocket", icon: "🚀", label: "Foguete" },
  { name: "star", icon: "⭐", label: "Estrela" },
  { name: "fire", icon: "🔥", label: "Fogo" },
  { name: "diamond", icon: "💎", label: "Diamante" },
  { name: "crown", icon: "👑", label: "Coroa" },
  { name: "shield", icon: "🛡️", label: "Escudo" },
  { name: "sword", icon: "⚔️", label: "Espada" },
  { name: "hammer", icon: "🔨", label: "Martelo" },
  { name: "wrench", icon: "🔧", label: "Chave Inglesa" },
  { name: "bolt", icon: "🔩", label: "Parafuso" },
  { name: "circuit", icon: "🔌", label: "Circuito" },
  { name: "chip", icon: "💾", label: "Chip" },
  { name: "satellite", icon: "🛰️", label: "Satélite" },
  { name: "atom", icon: "⚛️", label: "Átomo" },
  { name: "dna", icon: "🧬", label: "DNA" },
  { name: "microscope", icon: "🔬", label: "Microscópio" },
  { name: "telescope", icon: "🔭", label: "Telescópio" },
]

export function IconPicker({ label, value, onChange }: IconPickerProps) {
  const [isOpen, setIsOpen] = useState(false)

  const selectedIcon = availableIcons.find((icon) => icon.name === value) || availableIcons[0]

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" className="w-full justify-start gap-2 bg-transparent">
            <span className="text-lg">{selectedIcon.icon}</span>
            <span>{selectedIcon.label}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80">
          <div className="space-y-3">
            <Label className="text-sm font-medium">Escolha um Ícone</Label>
            <div className="grid grid-cols-5 gap-2 max-h-64 overflow-y-auto">
              {availableIcons.map((icon) => (
                <Button
                  key={icon.name}
                  variant={value === icon.name ? "default" : "outline"}
                  className="h-12 flex flex-col gap-1 p-2"
                  onClick={() => {
                    onChange(icon.name)
                    setIsOpen(false)
                  }}
                >
                  <span className="text-lg">{icon.icon}</span>
                  <span className="text-xs truncate">{icon.label}</span>
                </Button>
              ))}
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}
