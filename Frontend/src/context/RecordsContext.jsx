import { createContext, useContext, useReducer, useCallback } from 'react'
import { getAllApiAccess, createApiAccess, updateApiAccess, deleteApiAccess, getApiAccessById } from '../services/apiService'

const Ctx = createContext(null)

const init = { records: [], total: 0, loading: false, error: null }

function reducer(state, action) {
  switch (action.type) {
    case 'LOADING':
      return { ...state, loading: true, error: null }
    case 'LOADED':
      return { ...state, loading: false, records: action.records, total: action.total }
    case 'ERROR':
      return { ...state, loading: false, error: action.msg }
    case 'ADD':
      return { ...state, records: [action.rec, ...state.records], total: state.total + 1 }
    case 'UPDATE':
      return { ...state, records: state.records.map(r => (r.id === action.rec.id ? action.rec : r)) }
    case 'DELETE':
      return { ...state, records: state.records.filter(r => r.id !== action.id), total: state.total - 1 }
    case 'CLR_ERR':
      return { ...state, error: null }
    default:
      return state
  }
}

export function RecordsProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, init)

  const fetchRecords = useCallback(async (params) => {
    dispatch({ type: 'LOADING' })
    try {
      const { records, total } = await getAllApiAccess(params)
      dispatch({ type: 'LOADED', records, total })
    } catch (e) {
      dispatch({ type: 'ERROR', msg: e.message || 'Failed to load records.' })
    }
  }, [])

  const addRecord = useCallback(
    async (p) => {
      const r = await createApiAccess(p)
      dispatch({ type: 'ADD', rec: r })
      return r
    },
    []
  )

  const editRecord = useCallback(async (id, p) => {
    const r = await updateApiAccess(id, p)
    dispatch({ type: 'UPDATE', rec: r })
    return r
  }, [])

  const removeRecord = useCallback(async (id) => {
    await deleteApiAccess(id)
    dispatch({ type: 'DELETE', id })
  }, [])

  const getRecord = useCallback((id) => getApiAccessById(id), [])

  const clearError = useCallback(() => dispatch({ type: 'CLR_ERR' }), [])

  return (
    <Ctx.Provider value={{ ...state, fetchRecords, addRecord, editRecord, removeRecord, getRecord, clearError }}>
      {children}
    </Ctx.Provider>
  )
}

export const useRecords = () => {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useRecords must be inside <RecordsProvider>')
  return ctx
}