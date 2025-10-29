import { PrismaClient } from "@prisma/client"
import { Router } from "express"
import { z } from 'zod'

const prisma = new PrismaClient()

const router = Router()

const palestraSchema = z.object({
    titulo: z.string().min(4,
        { message: "Título deve ter, no mínimo, 4 caracteres" }), 
    data: z.string().refine(val => Number.isInteger(Date.parse(val)),
        {message: "Informe uma data válida no formato YYYY-MM-DD"}),
    palestranteId: z.number()
})

router.get("/", async (req, res) => {
    try {
        const palestras = await prisma.palestra.findMany({
            orderBy: { id: 'desc' },
            include: { palestrante: true }
        })
        res.status(200).json(palestras)
    } catch (error) {
        res.status(500).json({ erro: error })
    }
})

router.post("/", async (req, res) => {
    const result = palestraSchema.safeParse(req.body)

    if (!result.success) {
        res.status(400).json({ erro: result.error.issues })
        return
    }

    const { titulo, data, palestranteId } = result.data

    try {
        const palestra = await prisma.palestra.create({
            data: { titulo, data: new Date(data), palestranteId }
        })
        res.status(201).json(palestra)
    } catch (error) {
        res.status(400).json({ erro: error })
    }
})

router.delete("/:id", async (req, res) => {
    const { id } = req.params

    try {
        const palestra = await prisma.palestra.delete({
            where: { id: Number(id) }
        })
        res.status(200).json(palestra)
    } catch (error) {
        res.status(400).json({ erro: error })
    }
})

export default router