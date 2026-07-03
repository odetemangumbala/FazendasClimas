import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'admin@climafarm.com';
  const adminPassword = 'Admin123!';

  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  const admin = await prisma.usuario.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      nome: 'Administrador',
      email: adminEmail,
      senha: hashedPassword,
      tipo_usuario: 'ADMIN',
      status: true,
    },
    select: { id_usuario: true, nome: true, email: true },
  });
  console.log(`✅ Administrador assegurado: ${admin.email} / ${adminPassword}`);

  const existingFarm = await prisma.fazenda.findFirst();
  if (!existingFarm) {
    const fazenda = await prisma.fazenda.create({
      data: {
        nome_fazenda: 'Fazenda Modelo',
        latitude: -23.5505,
        longitude: -46.6333,
        id_usuario: admin.id_usuario,
        status: true,
      },
    });
    console.log('✅ Fazenda de exemplo criada com UUID automático.');

    // Criar ponto de monitoramento associado
    await prisma.pontomonitoramento.create({
      data: {
        nome_ponto: 'Ponto Principal',
        latitude: -23.5505,
        longitude: -46.6333,
        altitude: 750,
        descricao: 'Ponto central da fazenda modelo',
        id_fazenda: fazenda.id_fazenda,
        status: true,
      },
    });
    console.log('✅ Ponto de monitoramento criado.');
  } else {
    console.log('⚠️ Já existe uma fazenda, nenhuma ação necessária.');
  }
}

main()
  .catch((e) => {
    console.error('❌ Erro no seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });