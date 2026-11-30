<script setup lang="ts">
import { computed } from 'vue'
import { PlusIcon, Trash2Icon } from '@lucide/vue'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatoCLP } from '@/lib/formato'
import { calcularTotalItems, itemVacio, type ItemDetalle } from '@/lib/items'

const props = withDefaults(
  defineProps<{
    editando: boolean
    titulo?: string
  }>(),
  {
    titulo: 'Ítems',
  },
)

const items = defineModel<ItemDetalle[]>({ required: true })

const total = computed(() => calcularTotalItems(items.value))

function agregarItem() {
  items.value.push(itemVacio())
}

function quitarItem(idx: number) {
  items.value.splice(idx, 1)
  if (!items.value.length) items.value.push(itemVacio())
}
</script>

<template>
  <section v-if="!props.editando" class="grid gap-3 rounded-lg border p-5">
    <h2 class="text-sm font-semibold">{{ props.titulo }}</h2>
    <div
      v-for="(it, idx) in items"
      :key="idx"
      class="flex items-start justify-between gap-4 border-b pb-3 last:border-b-0 last:pb-0"
    >
      <div class="min-w-0">
        <p class="text-sm font-medium">{{ it.item }}</p>
        <p v-if="it.descripcion" class="whitespace-pre-line text-sm text-muted-foreground">
          {{ it.descripcion }}
        </p>
      </div>
      <p class="shrink-0 font-mono text-sm">{{ formatoCLP(it.precio) }}</p>
    </div>
    <div class="flex justify-end border-t pt-3 text-sm">
      <span class="text-muted-foreground">Total&nbsp;</span>
      <span class="font-mono font-semibold">{{ formatoCLP(total) }}</span>
    </div>
  </section>

  <section v-else class="grid gap-3 rounded-lg border p-5">
    <h2 class="text-sm font-semibold">{{ props.titulo }}</h2>

    <!-- Cabecera de columnas (desktop) -->
    <div class="hidden grid-cols-[1fr_1.4fr_9rem_2rem] gap-2 px-1 text-xs text-muted-foreground sm:grid">
      <span>Ítem</span>
      <span>Descripción</span>
      <span class="text-right">Precio (CLP)</span>
      <span />
    </div>

    <div
      v-for="(it, idx) in items"
      :key="idx"
      class="grid gap-2 border-b pb-3 last:border-b-0 sm:grid-cols-[1fr_1.4fr_9rem_2rem] sm:items-center sm:border-0 sm:pb-0"
    >
      <Input v-model="it.item" placeholder="Ítem" />
      <Input v-model="it.descripcion" placeholder="Descripción (opcional)" />
      <Input
        v-model.number="it.precio"
        type="number"
        min="0"
        step="1"
        placeholder="0"
        class="text-right font-mono"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        class="justify-self-end text-muted-foreground hover:text-destructive"
        title="Quitar ítem"
        aria-label="Quitar ítem"
        @click="quitarItem(idx)"
      >
        <Trash2Icon />
      </Button>
    </div>

    <div class="flex items-center justify-between border-t pt-3">
      <Button type="button" variant="ghost" size="sm" @click="agregarItem">
        <PlusIcon /> Agregar ítem
      </Button>
      <p class="text-sm">
        <span class="text-muted-foreground">Total </span>
        <span class="font-mono font-semibold">{{ formatoCLP(total) }}</span>
      </p>
    </div>
  </section>
</template>
