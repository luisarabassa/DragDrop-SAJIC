import { useState, useEffect } from 'react'
import { api } from '../api'

export const usePalestrantes = () => {
  const [palestrantes, setPalestrantes] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchPalestrantes = () => {
    setLoading(true)
    api.getPalestrantes()
      .then(setPalestrantes)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchPalestrantes()
  }, [])

  return { palestrantes, loading, refresh: fetchPalestrantes }
}

export const usePalestras = () => {
  const [palestras, setPalestras] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchPalestras = () => {
    setLoading(true)
    api.getPalestras()
      .then(setPalestras)
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    fetchPalestras()
  }, [])

  return { palestras, loading, refresh: fetchPalestras }
}