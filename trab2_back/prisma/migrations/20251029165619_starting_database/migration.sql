-- CreateTable
CREATE TABLE "palestrantes" (
    "id" SERIAL NOT NULL,
    "nome" VARCHAR(40) NOT NULL,
    "email" VARCHAR(40) NOT NULL,
    "profissao" VARCHAR(40) NOT NULL,

    CONSTRAINT "palestrantes_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "palestras" (
    "id" SERIAL NOT NULL,
    "palestranteId" INTEGER NOT NULL,
    "titulo" VARCHAR(40) NOT NULL,
    "data" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "palestras_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "palestras" ADD CONSTRAINT "palestras_palestranteId_fkey" FOREIGN KEY ("palestranteId") REFERENCES "palestrantes"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
