import { useState } from 'react'
import { api } from '../api'
import { TextField, Button } from 'react95'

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

  const fieldStyle = {
    width: '100%',
    marginBottom: '1rem' 
  }

  return (
    <form onSubmit={handleSubmit}>
      <p style={{ fontWeight: 'bold', marginBottom: '1rem' }}>Cadastrar Palestrante</p>
      
      <TextField
        type="text"
        placeholder="Nome"
        value={formData.nome}
        onChange={(e) => setFormData({...formData, nome: e.target.value})}
        style={fieldStyle} 
        required
        disabled={loading} 
      />
      
      <TextField
        type="email"
        placeholder="Email"
        value={formData.email}
        onChange={(e) => setFormData({...formData, email: e.target.value})}
        style={fieldStyle}
        required
        disabled={loading}
      />
      
      <TextField
        type="text"
        placeholder="Profissão"
        value={formData.profissao}
        onChange={(e) => setFormData({...formData, profissao: e.target.value})}
        style={fieldStyle}
        required
        disabled={loading}
      />
      
      <Button 
        type="submit" 
        disabled={loading}
        primary 
        style={{ width: '100%' }} 
      >
        {loading ? 'Salvando...' : 'Cadastrar'}
      </Button>
    </form>
  )
}