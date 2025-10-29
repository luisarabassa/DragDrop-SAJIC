import { PrismaClient } from "@prisma/client"
import { Router } from "express"
import { z } from 'zod'

const prisma = new PrismaClient()

const router = Router()

const palestranteSchema = z.object({
    nome: z.string().min(4,
        { message: "Nome deve ter, no mínimo, 4 caracteres" }),
    email: z.string().email({ message: "Email deve ter um formato válido" }),
    profissao: z.string().min(4, {
        message: "Profissão deve ter, no mínimo, 4 caracteres"
    })
})

router.get("/", async (req, res) => {
    try {
        const palestrantes = await prisma.palestrante.findMany({
            orderBy: { id: 'desc' },
            include: { palestras: true }
        })
        res.status(200).json(palestrantes)
    } catch (error) {
        res.status(500).json({ erro: error })
    }
})

router.post("/", async (req, res) => {
    const result = palestranteSchema.safeParse(req.body)

    if (!result.success) {
        res.status(400).json({ erro: result.error.issues })
        return
    }

    const { nome, email, profissao } = result.data

    try {
        const palestrante = await prisma.palestrante.create({
            data: { nome, email, profissao }
        })
        res.status(201).json(palestrante)
    } catch (error) {
        res.status(400).json({ erro: error })
    }
})

router.delete("/:id", async (req, res) => {
    const { id } = req.params

    try {
        const palestrante = await prisma.palestrante.delete({
            where: { id: Number(id) }
        })
        res.status(200).json(palestrante)
    } catch (error) {
        res.status(400).json({ erro: error })
    }
})

export default router