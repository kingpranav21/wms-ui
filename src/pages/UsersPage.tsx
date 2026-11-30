import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { api, type Role, type User } from '../api/client'

export function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({
    username: '',
    password: '',
    role: 'technician' as Role,
  })
  const [resetId, setResetId] = useState<number | null>(null)
  const [newPassword, setNewPassword] = useState('')

  const refresh = useCallback(async () => {
    try {
      setUsers(await api.users())
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load users')
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  async function createUser(e: FormEvent) {
    e.preventDefault()
    try {
      await api.createUser(form)
      setMessage(`Created user ${form.username}`)
      setOpen(false)
      setForm({ username: '', password: '', role: 'technician' })
      await refresh()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Create failed')
    }
  }

  async function resetPassword() {
    if (resetId == null) return
    try {
      await api.updateUser(resetId, { password: newPassword })
      setMessage('Password updated')
      setResetId(null)
      setNewPassword('')
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Reset failed')
    }
  }

  async function removeAccess(user: User) {
    try {
      const res = await api.removeUser(user.id)
      setMessage(res.detail)
      await refresh()
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Remove failed')
    }
  }

  return (
    <Box data-testid="user-admin">
      <Stack
        direction="row"
        sx={{ mb: 2, justifyContent: 'space-between', alignItems: 'center' }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            User administration
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Create users, set roles and passwords, remove access
          </Typography>
        </Box>
        <Button variant="contained" onClick={() => setOpen(true)} data-testid="create-user-open">
          Create user
        </Button>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}
      {message && (
        <Alert severity="info" sx={{ mb: 2 }} onClose={() => setMessage(null)}>
          {message}
        </Alert>
      )}

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Username</TableCell>
            <TableCell>Role</TableCell>
            <TableCell>Active</TableCell>
            <TableCell align="right">Actions</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {users.map((u) => (
            <TableRow key={u.id}>
              <TableCell>{u.username}</TableCell>
              <TableCell>{u.role}</TableCell>
              <TableCell>{u.is_active ? 'yes' : 'no'}</TableCell>
              <TableCell align="right">
                <Button size="small" onClick={() => setResetId(u.id)}>
                  Reset password
                </Button>
                <Button size="small" color="warning" onClick={() => removeAccess(u)}>
                  Remove access
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Create user</DialogTitle>
        <Box component="form" onSubmit={createUser}>
          <DialogContent>
            <Stack spacing={2} sx={{ mt: 1 }}>
              <TextField
                label="Username"
                required
                value={form.username}
                onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
              />
              <TextField
                label="Password"
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              />
              <TextField
                select
                label="Role"
                value={form.role}
                onChange={(e) => setForm((f) => ({ ...f, role: e.target.value as Role }))}
              >
                <MenuItem value="technician">Technician</MenuItem>
                <MenuItem value="auditor">Auditor</MenuItem>
                <MenuItem value="admin">Admin</MenuItem>
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">
              Create
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={resetId != null} onClose={() => setResetId(null)} fullWidth maxWidth="xs">
        <DialogTitle>Reset password</DialogTitle>
        <DialogContent>
          <TextField
            label="New password"
            type="password"
            fullWidth
            sx={{ mt: 1 }}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setResetId(null)}>Cancel</Button>
          <Button variant="contained" onClick={resetPassword} disabled={newPassword.length < 8}>
            Save
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
