import pdfMake from 'pdfmake/build/pdfmake'
import vfs from 'pdfmake/build/vfs_fonts'
import type { TableCell, TDocumentDefinitions } from 'pdfmake/interfaces'
import { fechaISO, formatoCLP } from '@/lib/formato'
import { logoSvg } from '@/lib/logo'
import { OCTALINK } from '@/lib/octalink'
import { fechaEmisionDe, itemsDeCobro, numeroCobro, type Cobro } from './types'

pdfMake.addVirtualFileSystem(vfs)

// Fecha del documento: la de emisión del cobro (o hoy, si no tiene).
function fechaDocumento(cobro: Cobro): string {
  const [y, m, d] = (fechaEmisionDe(cobro) || fechaISO()).split('-').map(Number)
  return new Intl.DateTimeFormat('es-CL', { dateStyle: 'long' }).format(new Date(y, m - 1, d))
}

function definicion(cobro: Cobro): TDocumentDefinitions {
  const b = OCTALINK.banco
  const items = itemsDeCobro(cobro).filter(
    (it) => it.item.trim() || it.descripcion.trim() || it.precio,
  )
  const filasItems: TableCell[][] = items.length
    ? items.map((it) => [
        { text: it.item || '—', bold: true },
        { text: it.descripcion || '', color: '#555' },
        { text: formatoCLP(it.precio), alignment: 'right', noWrap: true },
      ])
    : [
        [
          { text: '—', color: '#666' },
          '',
          { text: formatoCLP(cobro.monto), alignment: 'right', noWrap: true },
        ],
      ]

  const bodyDetalle: TableCell[][] = [
    [
      { text: 'Ítem', style: 'th' },
      { text: 'Descripción', style: 'th' },
      { text: 'Precio', style: 'th', alignment: 'right' },
    ],
    ...filasItems,
    [
      { text: 'Total a pagar', style: 'label', colSpan: 2, margin: [0, 6, 0, 0] },
      {},
      {
        text: formatoCLP(cobro.monto),
        style: 'monto',
        alignment: 'right',
        noWrap: true,
        margin: [0, 6, 0, 0],
      },
    ],
  ]

  return {
    pageSize: 'A4',
    pageMargins: [48, 56, 48, 56],
    defaultStyle: { fontSize: 10, lineHeight: 1.3 },
    content: [
      {
        columns: [
          [
            { svg: logoSvg('#0e0e0e'), width: 132, margin: [0, 2, 0, 8] },
            { text: OCTALINK.email, color: '#666', fontSize: 9 },
          ],
          [
            { text: 'ORDEN DE COBRO', style: 'titulo', alignment: 'right' },
            { text: `N° ${numeroCobro(cobro)}`, alignment: 'right' },
            { text: fechaDocumento(cobro), alignment: 'right', color: '#666' },
          ],
        ],
      },
      { text: '', margin: [0, 16] },

      { text: 'Cliente', style: 'label' },
      { text: cobro.cliente_nombre },
      { text: '', margin: [0, 12] },

      {
        table: {
          headerRows: 1,
          widths: ['32%', '*', 'auto'],
          body: bodyDetalle,
        },
        layout: {
          vLineWidth: () => 0,
          hLineWidth: (i, node) => {
            const last = node.table.body.length - 1
            if (i === 1 || i === last) return 0.75
            if (i > 1 && i < last) return 0.5
            return 0
          },
          hLineColor: (i, node) => {
            const last = node.table.body.length - 1
            return i === 1 || i === last ? '#ccc' : '#eee'
          },
          paddingTop: (i) => (i === 0 ? 4 : 6),
          paddingBottom: () => 6,
          paddingLeft: (i) => (i === 0 ? 0 : 8),
          paddingRight: (i, node) => (i === (node.table.widths?.length ?? 3) - 1 ? 0 : 8),
        },
      },
      { text: '', margin: [0, 18] },

      { text: 'Datos para transferencia', style: 'label' },
      {
        table: {
          widths: ['auto', '*'],
          body: [
            ['Banco', b.banco],
            ['Tipo de cuenta', b.tipo_cuenta],
            ['N° de cuenta', b.numero],
            ['Titular', b.titular],
            ['RUT', b.rut],
            ['Email', b.email],
          ],
        },
        layout: 'noBorders',
        margin: [0, 4, 0, 0],
      },
      { text: '', margin: [0, 20] },

      {
        text: 'Este documento es una orden de cobro interna. No constituye boleta ni factura.',
        color: '#888',
        fontSize: 8,
      },
    ],
    styles: {
      titulo: { fontSize: 15, bold: true },
      label: { bold: true, color: '#444', margin: [0, 0, 0, 2] },
      th: { bold: true, fontSize: 9, color: '#666' },
      monto: { fontSize: 14, bold: true },
    },
  }
}

export function descargarOrdenDeCobro(cobro: Cobro): void {
  pdfMake.createPdf(definicion(cobro)).download(`orden-de-cobro-${numeroCobro(cobro)}.pdf`)
}

export function base64OrdenDeCobro(cobro: Cobro): Promise<string> {
  return pdfMake.createPdf(definicion(cobro)).getBase64()
}
