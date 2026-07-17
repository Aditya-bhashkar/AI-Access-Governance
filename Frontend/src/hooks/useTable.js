import { useState, useMemo } from 'react'
import { filterRecords, sortRecords, computeStatus } from '../utils'
import { ROWS_PER_PAGE_OPTIONS } from '../constants'

export default function useTable(records) {
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState({ vendor: '', businessUnit: '', status: '' })
  const [order, setOrder] = useState('desc')
  const [orderBy, setOrderBy] = useState('createdAt')
  const [page, setPage] = useState(0)
  const [rowsPerPage, setRowsPerPage] = useState(ROWS_PER_PAGE_OPTIONS[0])
  const [selected, setSelected] = useState([])

  const handleSort = (col) => {
    setOrder((p) => (orderBy === col && p === 'asc' ? 'desc' : 'asc'))
    setOrderBy(col)
    setPage(0)
  }

  const handleSearch = (q) => {
    setSearch(q)
    setPage(0)
  }

  const handleFilter = (k, v) => {
    setFilters((p) => ({ ...p, [k]: v }))
    setPage(0)
  }

  const resetFilters = () => {
    setFilters({ vendor: '', businessUnit: '', status: '' })
    setSearch('')
    setPage(0)
  }

  const handleSelectAll = (e, rows) => setSelected(e.target.checked ? rows.map((r) => r.id) : [])

  const handleSelectRow = (id) => setSelected((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))

  const filtered = useMemo(() => {
    let res = records.map((r) => ({ ...r, status: computeStatus(r.expiryDate) }))
    if (filters.vendor) res = res.filter((r) => r.vendor === filters.vendor)
    if (filters.businessUnit) res = res.filter((r) => r.businessUnit === filters.businessUnit)
    if (filters.status) res = res.filter((r) => r.status === filters.status)
    res = filterRecords(res, search)
    return sortRecords(res, orderBy, order)
  }, [records, filters, search, orderBy, order])

  const paginated = useMemo(
    () => filtered.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage),
    [filtered, page, rowsPerPage]
  )

  return {
    search,
    filters,
    order,
    orderBy,
    page,
    rowsPerPage,
    selected,
    filtered,
    paginated,
    handleSort,
    handleSearch,
    handleFilter,
    resetFilters,
    handleSelectAll,
    handleSelectRow,
    setSelected,
    setPage,
    setRowsPerPage: (v) => {
      setRowsPerPage(v)
      setPage(0)
    },
  }
}