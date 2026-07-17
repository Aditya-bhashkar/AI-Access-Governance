import { useState, useEffect, useCallback } from 'react'
import { TextField, InputAdornment, IconButton } from '@mui/material'
import SearchIcon from '@mui/icons-material/Search'
import ClearIcon from '@mui/icons-material/Clear'
import { debounce } from '../../utils'

export default function SearchBar({ onSearch, placeholder = 'Search username, app, unit, vendor…', value = '' }) {
  const [val, setVal] = useState(value)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fire = useCallback(debounce((q) => onSearch(q)), [onSearch])

  useEffect(() => {
    setVal(value)
  }, [value])

  const handleChange = (e) => {
    setVal(e.target.value)
    fire(e.target.value)
  }

  const clear = () => {
    setVal('')
    onSearch('')
  }

  return (
    <TextField
      value={val}
      onChange={handleChange}
      placeholder={placeholder}
      size="small"
      sx={{ minWidth: 300 }}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon sx={{ color: '#94A3B8', fontSize: 19 }} />
          </InputAdornment>
        ),
        endAdornment: val ? (
          <InputAdornment position="end">
            <IconButton onClick={clear} size="small">
              <ClearIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </InputAdornment>
        ) : null,
      }}
    />
  )
}