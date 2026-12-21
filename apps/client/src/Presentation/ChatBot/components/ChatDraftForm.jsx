import { useId, useState } from 'react'
import { Clock, LoaderCircle, NotebookPen, Plus } from 'lucide-react'
import DateInput from '@/components/common/DateInput'
import DropdownSelect from '@/components/common/DropdownSelect'
import { useMenus } from '@/hooks/useMenus'
import { useChatDraft } from '@/Presentation/ChatBot/hooks/useChatDraft'
import { CHANNEL_OPTIONS } from '@/utils/channels'
import { formatRupiah } from '@/utils/formatRupiah'
import { formatExpiryTime } from '../utils/chatDate'
import DraftExpenseRow from './DraftExpenseRow'
import DraftIncomeRow from './DraftIncomeRow'

const NO_MENUS = []
const EXPENSE_MENUS = { ready: true }

function DraftForm({
  tool,
  title,
  payload,
  expiresAt,
  status,
  menus,
  menuState,
  onSave,
  onReject,
}) {
  const fieldId = useId()
  const draft = useChatDraft(tool, payload, menus)
  const [error, setError] = useState('')
  const isProcessing = status === 'processing'
  const expiryText = formatExpiryTime(expiresAt)

  const usedMenuIds = new Set(draft.lines.map((line) => line.menuId).filter(Boolean))
  const optionsFor = (line) =>
    menus
      .filter((menu) => menu.id === line.menuId || !usedMenuIds.has(menu.id))
      .map((menu) => ({
        value: menu.id,
        label: `${menu.name} · ${formatRupiah(menu.price)}`,
      }))

  const hasFlagged =
    draft.isIncome &&
    menuState.ready &&
    draft.lines.some((line) => !line.menu && (line.unknownName || line.menuId))

  let hint = ''
  if (draft.isIncome && menuState.error) {
    hint = 'Daftar menu belum bisa dimuat.'
  } else if (hasFlagged) {
    hint = 'Pilih menu untuk item yang ditandai, atau hapus item itu.'
  } else if (draft.lines.length === 0) {
    hint = draft.isIncome ? 'Tambahkan minimal satu menu.' : 'Tambahkan minimal satu barang.'
  }

  const canSave = draft.canSave && menuState.ready && !isProcessing
  const saveLabel = draft.isIncome ? 'Simpan pemasukan' : 'Simpan pengeluaran'

  const handleSave = async () => {
    setError('')
    const result = await onSave?.(draft.toPayload())
    if (result && !result.ok && result.message) {
      setError(result.message)
      if (result.status === 409) menuState.reload?.()
    }
  }

  return (
    <section
      aria-labelledby={`${fieldId}-judul`}
      aria-busy={isProcessing}
      className="flex flex-col gap-3 rounded-[14px] border border-[var(--chat-card-border)] bg-card p-4"
    >
      <h3
        id={`${fieldId}-judul`}
        className="flex items-center gap-2.5 text-base font-bold text-foreground"
      >
        <NotebookPen
          className="size-5 shrink-0 text-primary"
          aria-hidden="true"
        />
        <span>{title}</span>
      </h3>

      {draft.lines.length > 0 && (
        <ul className="space-y-2 border-t border-[var(--chat-divider)] pt-3">
          {draft.lines.map((line, index) =>
            draft.isIncome ? (
              <DraftIncomeRow
                key={line.key}
                index={index}
                line={line}
                options={optionsFor(line)}
                menusReady={menuState.ready}
                disabled={isProcessing}
                onSelectMenu={(menuId) =>
                  draft.updateRow(line.key, { menuId, unknownName: null })
                }
                onQuantityChange={(quantity) =>
                  draft.updateRow(line.key, { quantity: Math.max(1, quantity) })
                }
                onRemove={() => draft.removeRow(line.key)}
              />
            ) : (
              <DraftExpenseRow
                key={line.key}
                index={index}
                line={line}
                disabled={isProcessing}
                onItemChange={(item) => draft.updateRow(line.key, { item })}
                onHargaChange={(harga) => draft.updateRow(line.key, { harga })}
                onRemove={() => draft.removeRow(line.key)}
              />
            ),
          )}
        </ul>
      )}

      <button
        type="button"
        onClick={draft.addRow}
        disabled={isProcessing || (draft.isIncome && !menuState.ready)}
        className="inline-flex h-10 w-fit cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-input bg-card px-3.5 text-sm font-semibold text-primary transition-colors hover:bg-secondary/60 disabled:cursor-not-allowed disabled:opacity-50 pointer-coarse:h-11"
      >
        <Plus aria-hidden="true" className="size-4" />
        <span>{draft.isIncome ? 'Tambah menu' : 'Tambah barang'}</span>
      </button>

      <div className="grid gap-3 sm:grid-cols-2">
        <DateInput
          id={`${fieldId}-tanggal`}
          value={draft.tanggal}
          onChange={draft.setTanggal}
          layout="stacked"
          disabled={isProcessing}
          className="[&_label]:text-sm"
          triggerClassName="h-11 rounded-xl border-input"
        />
        <div className="flex min-w-0 flex-col gap-1.5">
          <span
            id={`${fieldId}-kanal`}
            className="text-sm font-semibold text-foreground"
          >
            {draft.isIncome ? 'Sumber pesanan' : 'Kanal belanja'}
          </span>
          <DropdownSelect
            value={draft.channel}
            onChange={draft.setChannel}
            options={CHANNEL_OPTIONS}
            ariaLabel={draft.isIncome ? 'Sumber pesanan' : 'Kanal belanja'}
            align="start"
            disabled={isProcessing}
            className="h-11 w-full min-w-0 rounded-xl border-input bg-card"
          />
        </div>
      </div>

      <div className="flex items-baseline justify-between border-t border-[var(--chat-divider)] pt-3">
        <span className="text-[14.5px] text-muted-foreground">Total</span>
        <span className="font-brand text-2xl leading-[30px] font-extrabold tabular-nums text-foreground">
          {formatRupiah(draft.total)}
        </span>
      </div>

      {expiryText && (
        <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground tabular-nums">
          <Clock aria-hidden="true" className="size-3.5 shrink-0" />
          <span>Berlaku sampai {expiryText}</span>
        </span>
      )}

      {hint && (
        <p role="status" className="text-sm text-muted-foreground">
          {hint}
          {draft.isIncome && menuState.error && (
            <button
              type="button"
              onClick={menuState.reload}
              className="ml-1.5 cursor-pointer font-semibold text-primary underline underline-offset-2"
            >
              Coba lagi
            </button>
          )}
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm font-semibold text-[var(--chat-danger)]">
          {error}
        </p>
      )}

      <div className="flex gap-2.5 sm:justify-end">
        <button
          type="button"
          disabled={isProcessing}
          onClick={onReject}
          className="inline-flex h-[52px] flex-1 cursor-pointer items-center justify-center rounded-[14px] border border-input bg-card px-5 text-[15px] font-semibold text-foreground transition-colors hover:bg-secondary/60 disabled:cursor-not-allowed disabled:opacity-50 sm:h-11 sm:flex-none sm:rounded-xl"
        >
          Batal
        </button>
        <button
          type="button"
          disabled={!canSave}
          onClick={handleSave}
          className="inline-flex h-[52px] flex-[2] cursor-pointer items-center justify-center gap-2 rounded-[14px] bg-primary px-5 text-[15px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50 sm:h-11 sm:flex-none sm:rounded-xl"
        >
          {isProcessing && (
            <LoaderCircle
              aria-hidden="true"
              className="size-4 animate-spin motion-reduce:animate-none"
            />
          )}
          <span>{isProcessing ? 'Menyimpan…' : saveLabel}</span>
        </button>
      </div>
    </section>
  )
}

function IncomeDraftForm(props) {
  const { activeMenus, loading, error, reload } = useMenus()
  const menuState = { ready: !loading && !error, error, reload }

  return <DraftForm {...props} menus={activeMenus} menuState={menuState} />
}

function ChatDraftForm(props) {
  if (props.tool === 'create_penjualan') {
    return <IncomeDraftForm {...props} />
  }

  return <DraftForm {...props} menus={NO_MENUS} menuState={EXPENSE_MENUS} />
}

export default ChatDraftForm
