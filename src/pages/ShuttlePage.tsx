import { Alert, Box, LinearProgress, Paper, Stack, Typography } from '@mui/material'
import { useEffect, useState } from 'react'
import { api, type Shuttle } from '../api/client'

export function ShuttlePage() {
  const [shuttle, setShuttle] = useState<Shuttle | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .shuttle()
      .then(setShuttle)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load shuttle'))
  }, [])

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 700, mb: 1 }}>
        Shuttle status
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        Single warehouse shuttle — values stored in the database
      </Typography>
      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {shuttle && (
        <Paper sx={{ p: 3, maxWidth: 420 }} data-testid="shuttle-panel">
          <Stack spacing={2}>
            <Typography>
              <strong>Identifier:</strong> {shuttle.identifier}
            </Typography>
            <Typography>
              <strong>Status:</strong> {shuttle.status}
            </Typography>
            <Box>
              <Typography gutterBottom>
                <strong>Battery:</strong> {shuttle.battery_percent}%
              </Typography>
              <LinearProgress
                variant="determinate"
                value={shuttle.battery_percent}
                sx={{ height: 10, borderRadius: 1 }}
              />
            </Box>
          </Stack>
        </Paper>
      )}
    </Box>
  )
}
