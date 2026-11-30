import {
  Alert,
  Box,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material'
import { useEffect, useState } from 'react'
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { api, type DashboardStats } from '../api/client'

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .dashboard()
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load dashboard'))
  }, [])

  const chartData =
    stats?.history.map((h) => ({
      date: h.date,
      occupied: h.occupied_count,
      free: h.free_count,
    })) ?? []

  return (
    <Box data-testid="auditor-dashboard">
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
        Auditor dashboard
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Current occupancy and seven-day history (storage locations only)
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {stats && (
        <Stack spacing={3}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <Paper sx={{ p: 2, flex: 1 }}>
              <Typography variant="overline">Occupied</Typography>
              <Typography variant="h4" data-testid="stat-occupied">
                {stats.occupied}
              </Typography>
            </Paper>
            <Paper sx={{ p: 2, flex: 1 }}>
              <Typography variant="overline">Free</Typography>
              <Typography variant="h4" data-testid="stat-free">
                {stats.free}
              </Typography>
            </Paper>
            <Paper sx={{ p: 2, flex: 1 }}>
              <Typography variant="overline">Storage capacity</Typography>
              <Typography variant="h4">{stats.total_storage}</Typography>
            </Paper>
          </Stack>

          <Paper sx={{ p: 2, height: 320 }}>
            <Typography variant="subtitle1" gutterBottom>
              Occupancy over past 7 days
            </Typography>
            <ResponsiveContainer width="100%" height="90%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} domain={[0, 24]} />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="occupied" stroke="#c62828" strokeWidth={2} />
                <Line type="monotone" dataKey="free" stroke="#2e7d32" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>

          <Paper sx={{ p: 2, overflowX: 'auto' }}>
            <Typography variant="subtitle1" gutterBottom>
              Pallets currently in stock
            </Typography>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Pallet</TableCell>
                  <TableCell>Product</TableCell>
                  <TableCell>Qty</TableCell>
                  <TableCell>Location</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {stats.pallets.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>{p.pallet_number}</TableCell>
                    <TableCell>{p.product_name}</TableCell>
                    <TableCell>{p.quantity}</TableCell>
                    <TableCell>{p.location_code}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        </Stack>
      )}
    </Box>
  )
}
