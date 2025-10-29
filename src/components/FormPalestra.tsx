import { useState, useEffect } from 'react'
import { api } from '../api'

interface FormPalestraProps {
  onSuccess?: () => void
}

export function FormPalestra({ onSuccess }: FormPalestraProps) {
  const [formData, setFormData] = useState({
    titulo: '',
    palestranteId: '',
    data: ''
  })
  const [palestrantes, setPalestrantes] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.getPalestrantes().then(setPalestrantes)
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      await api.createPalestra({
        ...formData,
        palestranteId: parseInt(formData.palestranteId)
      })
      setFormData({ titulo: '', palestranteId: '', data: '' })
      onSuccess?.()
    } catch (error) {
      console.error('Erro ao criar palestra:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded">
      <h3 className="text-lg font-semibold">Cadastrar Palestra</h3>
      
      <input
        type="text"
        placeholder="Título da Palestra"
        value={formData.titulo}
        onChange={(e) => setFormData({...formData, titulo: e.target.value})}
        className="w-full p-2 border rounded"
        required
      />
      
      <select
        value={formData.palestranteId}
        onChange={(e) => setFormData({...formData, palestranteId: e.target.value})}
        className="w-full p-2 border rounded"
        required
      >
        <option value="">Selecione um palestrante</option>
        {palestrantes.map(p => (
          <option key={p.id} value={p.id}>{p.nome}</option>
        ))}
      </select>
      
      <input
        type="datetime-local"
        value={formData.data}
        onChange={(e) => setFormData({...formData, data: e.target.value})}
        className="w-full p-2 border rounded"
        required
      />
      
      <button 
        type="submit" 
        disabled={loading}
        className="w-full p-2 bg-green-500 text-white rounded disabled:opacity-50"
      >
        {loading ? 'Salvando...' : 'Cadastrar'}
      </button>
    </form>
  )
}