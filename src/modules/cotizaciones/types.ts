import type { Timestamp } from 'firebase/firestore'
import { calcularTotalItems, itemVacio, type ItemDetalle } from '@/lib/items'

export const ESTADOS_COTIZACION = ['pendiente', 'aceptada', 'rechazada'] as const
export type EstadoCotizacion = (typeof ESTADOS_COTIZACION)[number]

export type ItemCotizacion = ItemDetalle

export { itemVacio }

export interface Cotizacion {
  id: string
  numero: number
  cliente_id: string
  cliente_nombre: string
  items: ItemCotizacion[]
  total: number
  estado: EstadoCotizacion
  // Flag denormalizado: true cuando ya se generó una OT desde esta cotización.
  // Lo maneja el sistema (ots.service), no el formulario.
  ot_generada: boolean
  fecha: Timestamp | null
  notas: string
  creado_en: Timestamp | null
  actualizado_en: Timestamp | null
}

/** Lo que edita el formulario. El número, el total y `ot_generada` los pone el sistema. */
export type CotizacionInput = Omit<
  Cotizacion,
  'id' | 'numero' | 'total' | 'ot_generada' | 'fecha' | 'creado_en' | 'actualizado_en'
>

export const calcularTotal = calcularTotalItems

export function cotizacionInputVacio(): CotizacionInput {
  return {
    cliente_id: '',
    cliente_nombre: '',
    items: [itemVacio()],
    estado: 'pendiente',
    notas: '',
  }
}

/** Colores de badge por estado. */
export const CLASE_ESTADO_COTIZACION: Record<EstadoCotizacion, string> = {
  pendiente: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
  aceptada: 'bg-green-500/10 text-green-600 dark:text-green-400',
  rechazada: 'bg-destructive/10 text-destructive',
}
