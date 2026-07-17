import { useState } from 'react'
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  FormControlLabel,
  Checkbox,
  Alert,
  InputAdornment,
  IconButton,
  Link,
  CircularProgress,
} from '@mui/material'
import VisibilityIcon from '@mui/icons-material/Visibility'
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff'
import SecurityIcon from '@mui/icons-material/Security'
import LockIcon from '@mui/icons-material/LockOutlined'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: { email: 'admin@example.com', password: 'admin123', remember: true },
  })

  const onSubmit = async (data) => {
    setError('')
    setLoading(true)
    try {
      await login(data)
      navigate('/dashboard')
    } catch (e) {
      setError(e.message || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>

    <Box
      minHeight="100vh"
      display="flex"
      alignItems="center"
      justifyContent="center"
      p={2}
      sx={{ background: 'linear-gradient(145deg,#F0F7FF 0%,#F8FAFC 50%,#EEF2FF 100%)' }}
    >
      <Box width="100%" maxWidth={420}>
        {/* Brand header */}
        <Box textAlign="center" mb={4}>
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 60,
              height: 60,
              borderRadius: '16px',
              background: 'linear-gradient(135deg,#1976D2,#1565C0)',
              boxShadow: '0 8px 24px rgba(25,118,210,0.30)',
              mb: 2,
            }}
          >
            <SecurityIcon sx={{ color: '#fff', fontSize: 28 }} />
          </Box>
          <Typography variant="h5" fontWeight={800} color="text.primary">
            API Governance Portal
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Sign in to manage AI API access records
          </Typography>
        </Box>

        <Card elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: '18px' }}>
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            {/* Demo hint */}
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                bgcolor: '#F0F9FF',
                border: '1px solid #BAE6FD',
                borderRadius: '10px',
                p: 1.5,
                mb: 3,
              }}
            >
              <LockIcon sx={{ color: '#0288D1', fontSize: 16 }} />
              <Typography variant="caption" color="#0369A1" fontWeight={500}>
                Demo · admin@example.com / admin123
              </Typography>
            </Box>

            {error && (
              <Alert severity="error" sx={{ mb: 2.5, borderRadius: '10px' }} onClose={() => setError('')}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate display="flex" flexDirection="column" gap={2.5}>
              <TextField
                label="Email address"
                type="email"
                fullWidth
                autoComplete="email"
                error={!!errors.email}
                helperText={errors.email?.message}
                {...register('email', {
                  required: 'Email is required.',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email.' },
                })}
              />
              <TextField
                label="Password"
                type={showPw ? 'text' : 'password'}
                fullWidth
                autoComplete="current-password"
                error={!!errors.password}
                helperText={errors.password?.message}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowPw((p) => !p)} size="small">
                        {showPw ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                {...register('password', { required: 'Password is required.' })}
              />
              <Box display="flex" justifyContent="space-between" alignItems="center">
                <FormControlLabel
                  control={<Checkbox size="small" {...register('remember')} defaultChecked />}
                  label={<Typography variant="body2">Remember me</Typography>}
                />
                <Link href="#" variant="body2" underline="hover">
                  Forgot password?
                </Link>
              </Box>
              <Button
                type="submit"
                variant="contained"
                fullWidth
                size="large"
                disabled={loading}
                startIcon={loading && <CircularProgress size={18} color="inherit" />}
                sx={{ mt: 0.5 }}
              >
                {loading ? 'Signing in…' : 'Sign in'}
              </Button>
            </Box>
          </CardContent>
        </Card>

        <Typography variant="caption" color="text.disabled" textAlign="center" display="block" mt={3}>
          Authorised personnel only · Internal use only
        </Typography>
      </Box>
    </Box>
    </>
  )
}