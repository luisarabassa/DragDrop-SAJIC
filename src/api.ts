const API_BASE_URL = 'http://localhost:3000'

export const api = {
  // Palestrantes
  getPalestrantes: () => fetch(`${API_BASE_URL}/palestrantes`).then(res => res.json()),
  createPalestrante: (data: any) => 
    fetch(`${API_BASE_URL}/palestrantes`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json()),

  // Palestras
  getPalestras: () => fetch(`${API_BASE_URL}/palestras`).then(res => res.json()),
  createPalestra: (data: any) => 
    fetch(`${API_BASE_URL}/palestras`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).then(res => res.json())
}