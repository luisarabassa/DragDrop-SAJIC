import express from 'express'
import cors from 'cors'
import 'dotenv/config'
import routesPalestrantes from './routes/palestrantes.js'
import routesPalestras from './routes/palestras.js'

const app = express()
const port = 3000

app.use(cors())
app.use(express.json())
app.use("/palestrantes", routesPalestrantes)
app.use("/palestras", routesPalestras)

app.get('/', (req, res) => {
  res.send('API: Cadastro de Palestrantes e Palestras')
})

app.listen(port, () => {
  console.log(`Servidor rodando na porta: ${port}`)
})