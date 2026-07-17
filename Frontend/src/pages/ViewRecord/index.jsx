import { useEffect, useState } from 'react'
import {
  Box,
  Typography,
  Button,
  Breadcrumbs,
  Link,
  Card,
  CardContent,
  Grid,
  Divider,
  Chip,
  Skeleton,
  Alert,
} from '@mui/material'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import { useNavigate, useParams } from 'react-router-dom'
import { useRecords } from '../../context/RecordsContext'
import StatusBadge from '../../components/StatusBadge'
import ConfirmDialog from '../../components/ConfirmDialog'
import { computeStatus, formatDate } from '../../utils'

function DetailField({ label, value, highlight }) {
  return (
    <Box>
      <Typography
        sx={{
          fontSize: '0.68rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
          color: '#94A3B8',
          mb: 0.4,
        }}
      >
        {label}
      </Typography>
      <Typography
        variant="body2"
        fontWeight={highlight ? 600 : 400}
        color={highlight ? 'primary.main' : 'text.primary'}
      >
        {value || '—'}
      </Typography>
    </Box>
  )
}

export default function ViewRecord() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { getRecord, removeRecord } = useRecords()

  const [record, setRecord] = useState(null)
  const [loading, setLoading] = useState(true)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [delLoading, setDelLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getRecord(id)
      .then(setRecord)
      .catch(() => setError('Record not found.'))
      .finally(() => setLoading(false))
  }, [id, getRecord])

  const handleDelete = async () => {
    setDelLoading(true)
    try {
      await removeRecord(id)
      navigate('/records')
    } catch {
      setError('Failed to delete record.')
      setDelLoading(false)
      setDeleteOpen(false)
    }
  }

  const status = record ? computeStatus(record.expiryDate) : null

  const fields = record
    ? [
        { label: 'Username', value: record.username },
        { label: 'Application Name', value: record.applicationName },
        { label: 'Business Unit', value: record.businessUnit },
        { label: 'IT Spoke', value: record.itSpoke },
        { label: 'Business Spoke', value: record.businessSpoke },
        { label: 'Vendor', value: record.vendor, highlight: true },
        { label: 'Date Issued', value: formatDate(record.dateIssued) },
        { label: 'Expiry Date', value: formatDate(record.expiryDate) },
        { label: 'Created At', value: formatDate(record.createdAt) },
      ]
    : []

  return (
    <Box>
      <Breadcrumbs sx={{ mb: 1 }}>
        <Link
          underline="hover"
          color="inherit"
          onClick={() => navigate('/records')}
          sx={{ cursor: 'pointer', fontSize: '0.875rem' }}
        >
          API Access Records
        </Link>
        <Typography variant="body2" color="text.primary">
          View Record
        </Typography>
      </Breadcrumbs>

      <Box
        display="flex"
        alignItems={{ sm: 'center' }}
        justifyContent="space-between"
        flexDirection={{ xs: 'column', sm: 'row' }}
        gap={2}
        mb={3}
      >
        <Box>
          {loading ? <Skeleton width={300} height={38} /> : <Typography variant="h4" fontWeight={800}>{record?.username ?? 'Record Details'}</Typography>}
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Full API access record details
          </Typography>
        </Box>

        <Box display="flex" gap={1} flexWrap="wrap">
          <Button startIcon={<ArrowBackIcon />} variant="outlined" size="small" onClick={() => navigate('/records')}>
            Back
          </Button>
          {record && (
            <>
              <Button
                startIcon={<ContentCopyIcon />}
                variant="outlined"
                size="small"
                onClick={() => navigate('/records/add', { state: { prefill: record } })}
              >
                Duplicate
              </Button>
              <Button
                startIcon={<EditOutlinedIcon />}
                variant="outlined"
                size="small"
                onClick={() => navigate(`/records/${id}/edit`)}
              >
                Edit
              </Button>
              <Button
                startIcon={<DeleteOutlineOutlinedIcon />}
                variant="outlined"
                color="error"
                size="small"
                onClick={() => setDeleteOpen(true)}
              >
                Delete
              </Button>
            </>
          )}
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: '10px' }}>
          {error}
        </Alert>
      )}

      {loading ? (
        <Card elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: '16px' }}>
          <CardContent sx={{ p: 3 }}>
            <Grid container spacing={3}>
              {Array.from({ length: 9 }).map((_, i) => (
                <Grid item xs={12} sm={6} md={4} key={i}>
                  <Skeleton height={48} sx={{ borderRadius: '8px' }} />
                </Grid>
              ))}
            </Grid>
          </CardContent>
        </Card>
      ) : record ? (
        <Card elevation={0} sx={{ border: '1px solid #E2E8F0', borderRadius: '16px' }}>
          <CardContent sx={{ p: { xs: 2.5, sm: 3.5 } }}>
            <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap" mb={3}>
              <Typography variant="h6" fontWeight={700}>
                {record.applicationName}
              </Typography>
              <StatusBadge status={status} />
              <Chip label={record.vendor} size="small" color="primary" variant="outlined" sx={{ fontWeight: 600 }} />
            </Box>

            <Divider sx={{ mb: 3 }} />

            <Grid container spacing={3}>
              {fields.map((f) => (
                <Grid item xs={12} sm={6} md={4} key={f.label}>
                  <DetailField {...f} />
                </Grid>
              ))}

              {record.notes && (
                <Grid item xs={12}>
                  <Divider sx={{ mb: 3 }} />
                  <Box>
                    <Typography
                      sx={{
                        fontSize: '0.68rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.08em',
                        color: '#94A3B8',
                        mb: 0.4,
                      }}
                    >
                      Notes
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.primary"
                      sx={{
                        bgcolor: '#F8FAFC',
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        p: 2,
                        lineHeight: 1.7,
                      }}
                    >
                      {record.notes}
                    </Typography>
                  </Box>
                </Grid>
              )}
            </Grid>
          </CardContent>
        </Card>
      ) : null}

      <ConfirmDialog
        open={deleteOpen}
        title="Delete Record"
        message={`Permanently delete the record for "${record?.username}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteOpen(false)}
        loading={delLoading}
      />
    </Box>
  )
}