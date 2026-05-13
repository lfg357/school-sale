"use client"

import { useState } from "react"
import { MapPin, ChevronDown } from "lucide-react"

const campuses = [
  { id: "all", name: "全部校区", description: "查看所有校区的商品" },
  { id: "main", name: "校本部", description: "主校区" },
  { id: "east", name: "东校区", description: "东校区" },
  { id: "west", name: "西校区", description: "西校区" },
  { id: "south", name: "南校区", description: "南校区" },
  { id: "north", name: "北校区", description: "北校区" },
  { id: "new", name: "新校区", description: "新校区" },
  { id: "international", name: "国际校区", description: "国际校区" },
]

interface CampusSelectorProps {
  selectedCampus: string
  onCampusChange: (campusId: string) => void
}

export default function CampusSelector({ selectedCampus, onCampusChange }: CampusSelectorProps) {
  const [isOpen, setIsOpen] = useState(false)
  const currentCampus = campuses.find(c => c.id === selectedCampus) || campuses[0]

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:border-orange-500 hover:text-orange-500 transition-colors"
      >
        <MapPin className="w-4 h-4 text-orange-500" />
        <span className="font-medium">{currentCampus.name}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-10" 
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-lg border border-gray-200 z-20 overflow-hidden">
            {campuses.map((campus) => (
              <button
                key={campus.id}
                onClick={() => {
                  onCampusChange(campus.id)
                  setIsOpen(false)
                }}
                className={`w-full text-left px-4 py-3 hover:bg-gray-50 transition-colors ${
                  selectedCampus === campus.id ? "bg-orange-50" : ""
                }`}
              >
                <div className="font-medium text-gray-900">{campus.name}</div>
                <div className="text-sm text-gray-500">{campus.description}</div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
