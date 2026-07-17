import { useEffect, useMemo } from 'react'
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Skeleton,
  Alert,
} from '@mui/material'
import VpnKeyIcon from '@mui/icons-material/VpnKey'
import CheckCircleOutlinedIcon from '@mui/icons-material/CheckCircleOutlined'
import ErrorOutlinedIcon from '@mui/icons-material/ErrorOutlined'
import AccessTimeIcon from '@mui/icons-material/AccessTime'
import AddIcon from '@mui/icons-material/Add'
import ListAltIcon from '@mui/icons-material/ListAlt'
import { useNavigate } from 'react-router-dom'
import { useRecords } from '../../context/RecordsContext'
import { useAuth } from '../../context/AuthContext'
import { computeStatus, formatDate } from '../../utils'
import { STATUS } from '../../constants'
import StatusBadge from '../../components/StatusBadge'

function StatCard({ title, value, Icon, color, bg, loading }) {
  return (
    <Card>
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="flex-start" justifyContent="space-between">
          <Box>
            <Typography
              sx={{
                fontSize: '0.7rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#64748B',
              }}
            >
              {title}
            </Typography>
            {loading ? (
              <Skeleton width={52} height={44} />
            ) : (
              <Typography variant="h3" fontWeight={800} mt={0.5} color="text.primary">
                {value}
              </Typography>
            )}
          </Box>
          <Box
            sx={{
              width: 48,
              height: 48,
              borderRadius: '12px',
              bgcolor: bg,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon sx={{ color, fontSize: 24 }} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { records, loading, error, fetchRecords } = useRecords()

  useEffect(() => {
    if (!records.length) fetchRecords()
  }, [fetchRecords])

  const stats = useMemo(() => {
    const ws = records.map((r) => ({ ...r, status: computeStatus(r.expiryDate) }))
    return {
      total: records.length,
      active: ws.filter((r) => r.status === STATUS.ACTIVE).length,
      expired: ws.filter((r) => r.status === STATUS.EXPIRED).length,
      expiringSoon: ws.filter((r) => r.status === STATUS.EXPIRING_SOON).length,
    }
  }, [records])

  const recent = useMemo(
    () => [...records].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 6),
    [records]
  )

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Good morning'
    if (h < 17) return 'Good afternoon'
    return 'Good evening'
  }

  return (
    <Box>
      <Box mb={4}>
        <Typography variant="h4" fontWeight={800}>
          {greeting()}, {user?.name?.split(' ')[0]} 👋
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>
          Here's your API key governance overview for today.
        </Typography>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: '10px' }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} mb={4}>
        {[
          { title: 'Total API Keys', value: stats.total, Icon: VpnKeyIcon, color: '#1976D2', bg: '#E3F2FD' },
          {
            title: 'Active Keys',
            value: stats.active,
            Icon: CheckCircleOutlinedIcon,
            color: '#2E7D32',
            bg: '#E8F5E9',
          },
          { title: 'Expired Keys', value: stats.expired, Icon: ErrorOutlinedIcon, color: '#D32F2F', bg: '#FFEBEE' },
          {
            title: 'Expiring Soon',
            value: stats.expiringSoon,
            Icon: AccessTimeIcon,
            color: '#ED6C02',
            bg: '#FFF3E0',
          },
        ].map((c) => (
          <Grid item xs={12} sm={6} xl={3} key={c.title}>
            <StatCard {...c} loading={loading} />
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3}>
        {/* Recent activity */}
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                <Box display="flex" alignItems="center" gap={1}>
                  <ListAltIcon sx={{ color: '#1976D2', fontSize: 20 }} />
                  <Typography variant="h6">Recent Activity</Typography>
                </Box>
                <Button size="small" onClick={() => navigate('/records')}>
                  View all
                </Button>
              </Box>
              <Divider sx={{ mb: 0.5 }} />
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} height={52} sx={{ my: 0.25 }} />)
              ) : recent.length === 0 ? (
                <Typography variant="body2" color="text.secondary" py={4} textAlign="center">
                  No records yet.
                </Typography>
              ) : (
                <List disablePadding>
                  {recent.map((r, i) => (
                    <Box key={r.id}>
                      <ListItem
                        disablePadding
                        sx={{
                          py: 1.25,
                          cursor: 'pointer',
                          borderRadius: '8px',
                          px: 0.5,
                          '&:hover': { bgcolor: '#F8FAFC' },
                        }}
                        onClick={() => navigate(`/records/${r.id}`)}
                      >
                        <ListItemIcon sx={{ minWidth: 36 }}>
                          <VpnKeyIcon sx={{ color: '#94A3B8', fontSize: 17 }} />
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Typography variant="body2" fontWeight={600}>
                              {r.username} — {r.applicationName}
                            </Typography>
                          }
                          secondary={
                            <Typography variant="caption" color="text.secondary">
                              {r.vendor} · Expires {formatDate(r.expiryDate)}
                            </Typography>
                          }
                        />
                        <StatusBadge status={computeStatus(r.expiryDate)} />
                      </ListItem>
                      {i < recent.length - 1 && <Divider />}
                    </Box>
                  ))}
                </List>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Quick actions */}
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" alignItems="center" gap={1} mb={2}>
                <VpnKeyIcon sx={{ color: '#1976D2', fontSize: 20 }} />
                <Typography variant="h6">Quick Actions</Typography>
              </Box>
              <Divider sx={{ mb: 2.5 }} />
              <Box display="flex" flexDirection="column" gap={1.5}>
                <Button variant="contained" startIcon={<AddIcon />} fullWidth onClick={() => navigate('/records/add')}>
                  Add New API Record
                </Button>
                <Button variant="outlined" startIcon={<VpnKeyIcon />} fullWidth onClick={() => navigate('/records')}>
                  View All Records
                </Button>
                <Button
                  variant="outlined"
                  color="warning"
                  startIcon={<AccessTimeIcon />}
                  fullWidth
                  onClick={() => navigate('/records?status=Expiring+Soon')}
                >
                  Expiring Soon ({stats.expiringSoon})
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  startIcon={<ErrorOutlinedIcon />}
                  fullWidth
                  onClick={() => navigate('/records?status=Expired')}
                >
                  Expired Keys ({stats.expired})
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  )
}