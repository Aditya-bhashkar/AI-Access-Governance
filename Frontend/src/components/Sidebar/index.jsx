import {
  Box,
  Drawer,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Tooltip,
  Typography,
  Divider,
} from '@mui/material'
import { useNavigate, useLocation } from 'react-router-dom'
import DashboardIcon from '@mui/icons-material/DashboardOutlined'
import VpnKeyIcon from '@mui/icons-material/VpnKeyOutlined'
import AddIcon from '@mui/icons-material/AddCircleOutlineOutlined'
import SecurityIcon from '@mui/icons-material/Security'

const W = 236
const CW = 64

const NAV = [
  { label: 'Dashboard', path: '/dashboard', Icon: DashboardIcon },
  { label: 'API Access Records', path: '/records', Icon: VpnKeyIcon },
  { label: 'Add Record', path: '/records/add', Icon: AddIcon },
]

export default function Sidebar({ open, variant = 'persistent', onClose }) {
  const nav = useNavigate()
  const { pathname } = useLocation()
  const collapsed = !open && variant === 'persistent'
  const w = collapsed ? CW : W

  return (
    <Drawer
      variant={variant}
      open={open}
      onClose={onClose}
      sx={{
        width: w,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: w,
          boxSizing: 'border-box',
          border: 'none',
          borderRight: '1px solid #E2E8F0',
          transition: 'width 200ms ease',
          overflowX: 'hidden',
        },
      }}
    >
      {/* Brand */}
      <Box
        sx={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          px: collapsed ? 1.5 : 2.5,
          gap: 1.5,
          borderBottom: '1px solid #E2E8F0',
        }}
      >
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            background: 'linear-gradient(135deg,#1976D2,#1565C0)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <SecurityIcon sx={{ color: '#fff', fontSize: 20 }} />
        </Box>
        {!collapsed && (
          <Box>
            <Typography sx={{ fontSize: '0.85rem', fontWeight: 700, color: '#1E293B', lineHeight: 1.2 }}>
              API Governance
            </Typography>
            <Typography sx={{ fontSize: '0.7rem', color: '#94A3B8' }}>Admin Portal</Typography>
          </Box>
        )}
      </Box>

      {/* Nav */}
      <List sx={{ pt: 1.5, flex: 1 }}>
        {NAV.map(({ label, path, Icon }) => {
          const active = pathname === path || (path !== '/dashboard' && pathname.startsWith(path))
          return (
            <Tooltip title={collapsed ? label : ''} placement="right" key={path}>
              <ListItemButton
                selected={active}
                onClick={() => nav(path)}
                sx={{ minHeight: 44, justifyContent: collapsed ? 'center' : 'flex-start', px: collapsed ? 1.5 : 2 }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: collapsed ? 0 : 38,
                    color: active ? '#1976D2' : '#64748B',
                    justifyContent: 'center',
                  }}
                >
                  <Icon fontSize="small" />
                </ListItemIcon>
                {!collapsed && (
                  <ListItemText
                    primary={label}
                    primaryTypographyProps={{
                      fontSize: '0.875rem',
                      fontWeight: active ? 600 : 400,
                      color: active ? '#1976D2' : '#1E293B',
                    }}
                  />
                )}
              </ListItemButton>
            </Tooltip>
          )
        })}
      </List>

      <Divider />
      {!collapsed && (
        <Box sx={{ px: 2.5, py: 1.5 }}>
          <Typography sx={{ fontSize: '0.68rem', color: '#CBD5E1' }}>v1.0 · Internal Use Only</Typography>
        </Box>
      )}
    </Drawer>
  )
}