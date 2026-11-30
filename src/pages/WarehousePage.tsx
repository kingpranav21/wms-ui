import {
  Alert,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material'
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { api, ApiError, type Location } from '../api/client'
import { useAuth } from '../auth/AuthContext'

const POLL_MS = 3500

export function WarehousePage() {
  const { user } = useAuth()
  const canOps = user?.role === 'admin' || user?.role === 'technician'
  const [locations, setLocations] = useState<Location[]>([])
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [selected, setSelected] = useState<Location | null>(null)
  const [loadOpen, setLoadOpen] = useState(false)
  const [form, setForm] = useState({
    pallet_number: '',
    barcode: '',
    product_name: '',
    quantity: '1',
    destination: '',
  })
  const [submitting, setSubmitting] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const data = await api.warehouse()
      setLocations(data.locations)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load warehouse')
    }
  }, [])

  useEffect(() => {
    refresh()
    const id = window.setInterval(refresh, POLL_MS)
    return () => window.clearInterval(id)
  }, [refresh])

  const freeStorage = useMemo(
    () => locations.filter((l) => l.kind === 'storage' && !l.occupied).map((l) => l.code),
    [locations],
  )

  const grid = useMemo(() => {
    const map = new Map(locations.map((l) => [l.code, l]))
    const cols = ['A', 'B', 'C', 'D', 'E']
    const rows = [1, 2, 3, 4, 5]
    return rows.map((row) => cols.map((col) => map.get(`${col}${row}`)))
  }, [locations])

  async function handleLoad(e: FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setMessage(null)
    try {
      const result = await api.load({
        pallet_number: form.pallet_number.trim(),
        barcode: form.barcode.trim(),
        product_name: form.product_name.trim(),
        quantity: Number(form.quantity),
        destination: form.destination,
      })
      setMessage(result.detail)
      setLoadOpen(false)
      setForm({
        pallet_number: '',
        barcode: '',
        product_name: '',
        quantity: '1',
        destination: '',
      })
      await refresh()
    } catch (err) {
      if (err instanceof ApiError && typeof err.body === 'object' && err.body) {
        const body = err.body as Record<string, unknown>
        const first = Object.values(body)[0]
        setMessage(Array.isArray(first) ? String(first[0]) : String(first ?? err.message))
      } else {
        setMessage(err instanceof Error ? err.message : 'Load failed')
      }
    } finally {
      setSubmitting(false)
    }
  }

  async function handleUnload(code: string) {
    setSubmitting(true)
    setMessage(null)
    try {
      const result = await api.unload(code)
      setMessage(result.detail)
      setSelected(null)
      await refresh()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Unload failed')
    } finally {
      setSubmitting(false)
    }
  }

  const messageSeverity =
    message &&
    /fail|already|empty|must|invalid|exist|occupied/i.test(message)
      ? 'warning'
      : 'success'

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        sx={{ mb: 2, justifyContent: 'space-between', alignItems: { sm: 'center' } }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Warehouse map
          </Typography>
          <Typography variant="body2" color="text.secondary">
            5×5 floor · A1 transfer point · updates every few seconds
          </Typography>
        </Box>
        {canOps && (
          <Button variant="contained" onClick={() => setLoadOpen(true)} data-testid="open-load">
            Load pallet
          </Button>
        )}
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {message && (
        <Alert
          severity={messageSeverity}
          sx={{ mb: 2 }}
          onClose={() => setMessage(null)}
          data-testid="ops-message"
        >
          {message}
        </Alert>
      )}

      <Stack direction="row" spacing={1} useFlexGap sx={{ mb: 2, flexWrap: 'wrap' }}>
        <Chip label="Free storage" sx={{ bgcolor: '#c8e6c9', color: '#1b5e20' }} />
        <Chip label="Occupied storage" sx={{ bgcolor: '#ffcdd2', color: '#b71c1c' }} />
        <Chip label="A1 transfer" variant="outlined" />
      </Stack>

      <Box
        data-testid="warehouse-grid"
        sx={{
          display: 'grid',
          gridTemplateColumns: {
            xs: 'repeat(5, minmax(56px, 1fr))',
            sm: 'repeat(5, minmax(88px, 120px))',
          },
          gap: 1,
          maxWidth: 640,
        }}
      >
        {grid.flat().map((loc) => {
          if (!loc) return null
          const isTransfer = loc.kind === 'transfer'
          const bg = isTransfer ? '#eceff1' : loc.occupied ? '#ffcdd2' : '#c8e6c9'
          const stateLabel = isTransfer ? 'Transfer' : loc.occupied ? 'Occupied' : 'Free'
          return (
            <Box
              key={loc.code}
              component="button"
              type="button"
              data-testid={`cell-${loc.code}`}
              data-occupied={loc.occupied ? 'true' : 'false'}
              data-kind={loc.kind}
              onClick={() => {
                if (loc.occupied) setSelected(loc)
              }}
              sx={{
                border: isTransfer ? '2px dashed #546e7a' : '1px solid #90a4ae',
                borderRadius: 1,
                bgcolor: bg,
                p: 1,
                minHeight: { xs: 64, sm: 88 },
                cursor: loc.occupied ? 'pointer' : 'default',
                textAlign: 'left',
                font: 'inherit',
              }}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                {loc.code}
              </Typography>
              <Typography variant="caption" sx={{ display: 'block' }}>
                {stateLabel}
              </Typography>
              {loc.pallet && (
                <Typography variant="caption" noWrap sx={{ display: 'block' }}>
                  {loc.pallet.pallet_number}
                </Typography>
              )}
            </Box>
          )
        })}
      </Box>

      <Drawer anchor="right" open={!!selected} onClose={() => setSelected(null)}>
        <Box sx={{ width: { xs: 300, sm: 360 }, p: 3 }} data-testid="pallet-drawer">
          <Typography variant="h6" gutterBottom>
            Location {selected?.code}
          </Typography>
          {selected?.pallet ? (
            <Stack spacing={1}>
              <Typography>Pallet: {selected.pallet.pallet_number}</Typography>
              <Typography>Barcode: {selected.pallet.barcode}</Typography>
              <Typography>Product: {selected.pallet.product_name}</Typography>
              <Typography>Quantity: {selected.pallet.quantity}</Typography>
              <Typography variant="body2" color="text.secondary">
                Loaded: {new Date(selected.pallet.loaded_at).toLocaleString()}
              </Typography>
              {canOps && (
                <Button
                  variant="contained"
                  color="warning"
                  disabled={submitting}
                  onClick={() => selected && handleUnload(selected.code)}
                  data-testid="unload-button"
                  sx={{ mt: 2 }}
                >
                  Unload via A1
                </Button>
              )}
            </Stack>
          ) : (
            <Typography>No pallet at this location.</Typography>
          )}
        </Box>
      </Drawer>

      <Dialog open={loadOpen} onClose={() => setLoadOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>Load pallet</DialogTitle>
        <Box component="form" onSubmit={handleLoad}>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                label="Pallet number"
                required
                value={form.pallet_number}
                onChange={(e) => setForm((f) => ({ ...f, pallet_number: e.target.value }))}
                slotProps={{ htmlInput: { 'data-testid': 'load-pallet-number' } }}
              />
              <TextField
                label="Barcode"
                required
                value={form.barcode}
                onChange={(e) => setForm((f) => ({ ...f, barcode: e.target.value }))}
                slotProps={{ htmlInput: { 'data-testid': 'load-barcode' } }}
              />
              <TextField
                label="Item / product name"
                required
                value={form.product_name}
                onChange={(e) => setForm((f) => ({ ...f, product_name: e.target.value }))}
                slotProps={{ htmlInput: { 'data-testid': 'load-product' } }}
              />
              <TextField
                label="Quantity"
                type="number"
                required
                value={form.quantity}
                onChange={(e) => setForm((f) => ({ ...f, quantity: e.target.value }))}
                slotProps={{ htmlInput: { min: 1, 'data-testid': 'load-quantity' } }}
              />
              <TextField
                select
                label="Destination"
                required
                value={form.destination}
                onChange={(e) => setForm((f) => ({ ...f, destination: e.target.value }))}
                slotProps={{ htmlInput: { 'data-testid': 'load-destination' } }}
              >
                {freeStorage.map((code) => (
                  <MenuItem key={code} value={code}>
                    {code}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setLoadOpen(false)}>Cancel</Button>
            <Button
              type="submit"
              variant="contained"
              disabled={submitting || !form.destination}
              data-testid="load-submit"
            >
              Submit load
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  )
}
