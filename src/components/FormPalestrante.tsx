import { useState } from 'react'
import { api } from '../api'

interface FormPalestranteProps {
  onSuccess?: () => void
}

export function FormPalestrante({ onSuccess }: FormPalestranteProps) {
  const [formData, setFormData] = useState({
    nome: '',
    email: '',
    profissao: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    try {
      await api.createPalestrante(formData)
      setFormData({ nome: '', email: '', profissao: '' })
      onSuccess?.()
    } catch (error) {
      console.error('Erro ao criar palestrante:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 p-4 border rounded">
      <h3 className="text-lg font-semibold">Cadastrar Palestrante</h3>
      
      <input
        type="text"
        placeholder="Nome"
        value={formData.nome}
        onChange={(e) => setFormData({...formData, nome: e.target.value})}
        className="w-full p-2 border rounded"
        required
      />
      
      <input
        type="email"
        placeholder="Email"
        value={formData.email}
        onChange={(e) => setFormData({...formData, email: e.target.value})}
        className="w-full p-2 border rounded"
        required
      />
      
      <input
        type="text"
        placeholder="Profissão"
        value={formData.profissao}
        onChange={(e) => setFormData({...formData, profissao: e.target.value})}
        className="w-full p-2 border rounded"
        required
      />
      
      <button 
        type="submit" 
        disabled={loading}
        className="w-full p-2 bg-blue-500 text-white rounded disabled:opacity-50"
      >
        {loading ? 'Salvando...' : 'Cadastrar'}
      </button>
    </form>
  )
}