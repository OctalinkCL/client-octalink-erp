export interface ItemDetalle {
  item: string
  descripcion: string
  precio: number
}

export function itemVacio(): ItemDetalle {
  return { item: '', descripcion: '', precio: 0 }
}

/** Suma los precios enteros no negativos de una lista de ítems. */
export function calcularTotalItems(items: readonly Pick<ItemDetalle, 'precio'>[]): number {
  return items.reduce((acc, i) => acc + Math.max(0, Math.trunc(Number(i.precio) || 0)), 0)
}

/** Filtra ítems sin nombre y normaliza espacios y precios antes de guardar. */
export function normalizarItems(items: readonly ItemDetalle[]): ItemDetalle[] {
  return items
    .filter((i) => i.item.trim())
    .map((i) => ({
      item: i.item.trim(),
      descripcion: i.descripcion.trim(),
      precio: Math.max(0, Math.trunc(Number(i.precio) || 0)),
    }))
}

/**
 * Resumen en una línea para listas, buscador y asunto/cuerpo de correo.
 * Un ítem incluye la primera línea de su descripción si existe; varios ítems
 * muestran el primero seguido de "(+N más)".
 */
export function resumenItems(items: readonly ItemDetalle[]): string {
  const validos = items.filter((i) => i.item.trim())
  if (!validos.length) return ''
  const primero = validos[0]
  if (validos.length === 1) {
    const desc = primero.descripcion.trim().split('\n')[0]
    return desc ? `${primero.item.trim()} — ${desc}` : primero.item.trim()
  }
  return `${primero.item.trim()} (+${validos.length - 1} más)`
}
