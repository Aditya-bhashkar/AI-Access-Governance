import { TextField, MenuItem, FormControl, InputLabel, Select, FormHelperText, Box, Typography } from '@mui/material'
import { Controller } from 'react-hook-form'

export function RHFTextField({ name, control, label, rules, multiline, rows, ...rest }) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...field}
          label={label}
          error={!!error}
          helperText={error?.message}
          fullWidth
          multiline={multiline}
          rows={rows}
          {...rest}
        />
      )}
    />
  )
}

export function RHFSelect({ name, control, label, rules, options, ...rest }) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState: { error } }) => (
        <FormControl fullWidth error={!!error} size="small">
          <InputLabel>{label}</InputLabel>
          <Select {...field} label={label} {...rest}>
            {options.map((o) => (
              <MenuItem key={o} value={o}>
                {o}
              </MenuItem>
            ))}
          </Select>
          {error && <FormHelperText>{error.message}</FormHelperText>}
        </FormControl>
      )}
    />
  )
}

export function RHFDate({ name, control, label, rules, ...rest }) {
  return (
    <Controller
      name={name}
      control={control}
      rules={rules}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...field}
          label={label}
          type="date"
          InputLabelProps={{ shrink: true }}
          error={!!error}
          helperText={error?.message}
          fullWidth
          size="small"
          {...rest}
        />
      )}
    />
  )
}

export function SectionLabel({ children }) {
  return (
    <Box sx={{ borderBottom: '1px solid #E2E8F0', pb: 0.5, mb: 2, mt: 3 }}>
      <Typography
        sx={{
          fontSize: '0.7rem',
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.09em',
          color: '#94A3B8',
        }}
      >
        {children}
      </Typography>
    </Box>
  )
}

export function FormGrid({ children }) {
  return (
    <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
      {children}
    </Box>
  )
}