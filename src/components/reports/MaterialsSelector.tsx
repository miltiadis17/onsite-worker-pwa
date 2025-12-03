'use client'

import { useState } from 'react'
import { useMaterials } from '@/hooks/useMaterials'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Input,
  Button,
  Card,
  CardContent,
  Badge,
  Skeleton,
} from '@/components/ui'
import type { Material } from '@/types/material'

export interface SelectedMaterial {
  materialId: string
  quantity: number
}

interface MaterialsSelectorProps {
  value: SelectedMaterial[]
  onChange: (materials: SelectedMaterial[]) => void
  disabled?: boolean
}

export function MaterialsSelector({
  value,
  onChange,
  disabled,
}: MaterialsSelectorProps) {
  const { data: materials, isLoading } = useMaterials()
  const [selectedMaterialId, setSelectedMaterialId] = useState<string>('')
  const [quantity, setQuantity] = useState<string>('1')

  const getMaterial = (id: string): Material | undefined => {
    return materials?.find(m => m.id === id)
  }

  const handleAdd = () => {
    if (!selectedMaterialId || !quantity || Number(quantity) <= 0) {
      return
    }

    const existingIndex = value.findIndex(
      m => m.materialId === selectedMaterialId
    )

    if (existingIndex >= 0) {
      // Update existing material
      const updated = [...value]
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: updated[existingIndex].quantity + Number(quantity),
      }
      onChange(updated)
    } else {
      // Add new material
      onChange([
        ...value,
        {
          materialId: selectedMaterialId,
          quantity: Number(quantity),
        },
      ])
    }

    // Reset form
    setSelectedMaterialId('')
    setQuantity('1')
  }

  const handleRemove = (materialId: string) => {
    onChange(value.filter(m => m.materialId !== materialId))
  }

  const handleQuantityChange = (materialId: string, newQuantity: string) => {
    const quantity = Number(newQuantity)
    if (isNaN(quantity) || quantity <= 0) return

    const updated = value.map(m =>
      m.materialId === materialId ? { ...m, quantity } : m
    )
    onChange(updated)
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-10 w-full" />
      </div>
    )
  }

  const availableMaterials = materials?.filter(
    m => !value.find(v => v.materialId === m.id)
  )

  return (
    <div className="space-y-4">
      {/* Add Material Form */}
      <Card>
        <CardContent className="p-4">
          <div className="space-y-3">
            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Выберите материал
              </label>
              <Select
                value={selectedMaterialId}
                onValueChange={setSelectedMaterialId}
                disabled={disabled || !availableMaterials?.length}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Выберите материал" />
                </SelectTrigger>
                <SelectContent>
                  {availableMaterials?.map(material => (
                    <SelectItem key={material.id} value={material.id}>
                      {material.name} ({material.unit})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-1.5 block">
                Количество
              </label>
              <Input
                type="number"
                min="0.01"
                step="0.01"
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                disabled={disabled}
                placeholder="Введите количество"
              />
            </div>

            <Button
              onClick={handleAdd}
              disabled={disabled || !selectedMaterialId || !quantity}
              className="w-full"
              size="sm"
            >
              Добавить материал
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Selected Materials List */}
      {value.length > 0 && (
        <div className="space-y-2">
          <h3 className="text-sm font-semibold">
            Выбранные материалы ({value.length})
          </h3>
          <div className="space-y-2">
            {value.map(item => {
              const material = getMaterial(item.materialId)
              if (!material) return null

              return (
                <Card key={item.materialId}>
                  <CardContent className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">
                          {material.name}
                        </p>
                        <p className="text-xs text-gray-500">{material.unit}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <Input
                          type="number"
                          min="0.01"
                          step="0.01"
                          value={item.quantity}
                          onChange={e =>
                            handleQuantityChange(
                              item.materialId,
                              e.target.value
                            )
                          }
                          disabled={disabled}
                          className="w-20 h-8 text-sm"
                        />
                        <Badge variant="secondary">{material.unit}</Badge>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemove(item.materialId)}
                          disabled={disabled}
                          className="h-8 w-8"
                        >
                          <svg
                            width="15"
                            height="15"
                            viewBox="0 0 15 15"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                          >
                            <path
                              d="M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80708 2.99385 3.44301 2.99385 3.21846 3.2184C2.99391 3.44295 2.99391 3.80702 3.21846 4.03157L6.68688 7.49999L3.21846 10.9684C2.99391 11.193 2.99391 11.557 3.21846 11.7816C3.44301 12.0061 3.80708 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.193 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z"
                              fill="currentColor"
                              fillRule="evenodd"
                              clipRule="evenodd"
                            />
                          </svg>
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
