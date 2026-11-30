import MenuIcon from '@mui/icons-material/Menu'
import {
  AppBar,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material'
import { useState } from 'react'
import { Link as RouterLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'

const drawerWidth = 240

export function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const [open, setOpen] = useState(false)

  const canOps = user?.role === 'admin' || user?.role === 'technician'
  const canDashboard = user?.role === 'admin' || user?.role === 'auditor'
  const canUsers = user?.role === 'admin'

  const links = [
    { to: '/', label: 'Warehouse map' },
    { to: '/shuttle', label: 'Shuttle status' },
    ...(canDashboard ? [{ to: '/dashboard', label: 'Auditor dashboard' }] : []),
    ...(canUsers ? [{ to: '/users', label: 'User admin' }] : []),
  ]

  const drawer = (
    <Box sx={{ pt: 1 }}>
      <Typography variant="subtitle2" sx={{ px: 2, py: 1, color: 'text.secondary' }}>
        {user?.username} · {user?.role}
      </Typography>
      <Divider />
      <List>
        {links.map((link) => (
          <ListItemButton
            key={link.to}
            component={RouterLink}
            to={link.to}
            selected={location.pathname === link.to}
            onClick={() => setOpen(false)}
          >
            <ListItemText primary={link.label} />
          </ListItemButton>
        ))}
      </List>
      {canOps && (
        <Typography variant="caption" sx={{ px: 2, color: 'text.secondary' }}>
          Load / unload available on the map
        </Typography>
      )}
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="fixed" color="default" elevation={1} sx={{ zIndex: theme.zIndex.drawer + 1 }}>
        <Toolbar>
          {isMobile && (
            <IconButton edge="start" onClick={() => setOpen(true)} aria-label="menu" sx={{ mr: 1 }}>
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700 }}>
            WMS
          </Typography>
          <Typography variant="body2" sx={{ mr: 2, display: { xs: 'none', sm: 'block' } }}>
            {user?.username} ({user?.role})
          </Typography>
          <Button
            color="inherit"
            onClick={() => {
              logout()
              navigate('/login')
            }}
          >
            Log out
          </Button>
        </Toolbar>
      </AppBar>

      {!isMobile && (
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            [`& .MuiDrawer-paper`]: { width: drawerWidth, boxSizing: 'border-box' },
          }}
        >
          <Toolbar />
          {drawer}
        </Drawer>
      )}

      <Drawer open={open} onClose={() => setOpen(false)}>
        <Box sx={{ width: drawerWidth }} role="presentation">
          <Toolbar />
          {drawer}
        </Box>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 3 }, width: '100%' }}>
        <Toolbar />
        <Outlet />
      </Box>
    </Box>
  )
}
