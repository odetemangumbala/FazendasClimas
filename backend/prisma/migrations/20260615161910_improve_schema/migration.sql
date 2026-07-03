-- CreateTable
CREATE TABLE `usuarios` (
    `id_usuario` VARCHAR(255) NOT NULL,
    `nome` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `senha` VARCHAR(255) NOT NULL,
    `telefone` VARCHAR(20) NULL,
    `tipo_usuario` ENUM('USER', 'ADMIN') NOT NULL DEFAULT 'USER',
    `status` BOOLEAN NOT NULL DEFAULT true,
    `ultimo_acesso` DATETIME(3) NULL,
    `created_by` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_by` VARCHAR(255) NULL,
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `usuarios_email_key`(`email`),
    PRIMARY KEY (`id_usuario`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `fazendas` (
    `id_fazenda` VARCHAR(255) NOT NULL,
    `nome_fazenda` VARCHAR(255) NOT NULL,
    `localizacao` TEXT NULL,
    `latitude` DECIMAL(10, 8) NOT NULL,
    `longitude` DECIMAL(11, 8) NOT NULL,
    `tamanho_area` DECIMAL(10, 2) NULL,
    `tipo_cultura` VARCHAR(255) NULL,
    `descricao` TEXT NULL,
    `status` BOOLEAN NOT NULL DEFAULT true,
    `id_usuario` VARCHAR(255) NOT NULL,
    `created_by` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_by` VARCHAR(255) NULL,
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `fazendas_id_usuario_idx`(`id_usuario`),
    PRIMARY KEY (`id_fazenda`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `pontos_monitoramento` (
    `id_ponto` VARCHAR(255) NOT NULL,
    `nome_ponto` VARCHAR(255) NOT NULL,
    `latitude` DECIMAL(10, 8) NOT NULL,
    `longitude` DECIMAL(11, 8) NOT NULL,
    `altitude` DECIMAL(8, 2) NULL,
    `descricao` TEXT NULL,
    `status` BOOLEAN NOT NULL DEFAULT true,
    `id_fazenda` VARCHAR(255) NOT NULL,
    `created_by` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_by` VARCHAR(255) NULL,
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `pontos_monitoramento_id_fazenda_idx`(`id_fazenda`),
    PRIMARY KEY (`id_ponto`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `clima_atual` (
    `id_clima` VARCHAR(255) NOT NULL,
    `temperatura` DECIMAL(5, 2) NOT NULL,
    `humidade` DECIMAL(5, 2) NOT NULL,
    `velocidade_vento` DECIMAL(5, 2) NOT NULL,
    `pressao` DECIMAL(7, 2) NULL,
    `sensacao_termica` DECIMAL(5, 2) NULL,
    `condicao_climatica` VARCHAR(255) NOT NULL,
    `indice_uv` DECIMAL(3, 1) NULL,
    `precipitacao` DECIMAL(6, 2) NULL,
    `data_hora` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `id_ponto` VARCHAR(255) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `clima_atual_data_hora_idx`(`data_hora`),
    INDEX `clima_atual_id_ponto_idx`(`id_ponto`),
    UNIQUE INDEX `clima_atual_id_ponto_data_hora_key`(`id_ponto`, `data_hora`),
    PRIMARY KEY (`id_clima`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `previsoes_climaticas` (
    `id_previsao` VARCHAR(255) NOT NULL,
    `data_previsao` DATE NOT NULL,
    `temperatura_min` DECIMAL(5, 2) NOT NULL,
    `temperatura_max` DECIMAL(5, 2) NOT NULL,
    `probabilidade_chuva` INTEGER NULL,
    `velocidade_vento` DECIMAL(5, 2) NULL,
    `humidade_prevista` DECIMAL(5, 2) NULL,
    `condicao` VARCHAR(255) NULL,
    `id_ponto` VARCHAR(255) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `previsoes_climaticas_data_previsao_idx`(`data_previsao`),
    UNIQUE INDEX `previsoes_climaticas_id_ponto_data_previsao_key`(`id_ponto`, `data_previsao`),
    PRIMARY KEY (`id_previsao`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `alertas_configuracoes` (
    `id_config` VARCHAR(255) NOT NULL,
    `nome` VARCHAR(255) NOT NULL,
    `descricao` TEXT NULL,
    `min_temp` DOUBLE NULL,
    `max_temp` DOUBLE NULL,
    `chuva_prob_min` INTEGER NULL,
    `vento_max` DOUBLE NULL,
    `id_fazenda` VARCHAR(255) NULL,
    `id_ponto` VARCHAR(255) NULL,
    `ativo` BOOLEAN NOT NULL DEFAULT true,
    `id_usuario` VARCHAR(255) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `alertas_configuracoes_id_usuario_idx`(`id_usuario`),
    UNIQUE INDEX `alertas_configuracoes_id_fazenda_id_ponto_key`(`id_fazenda`, `id_ponto`),
    PRIMARY KEY (`id_config`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `alertas_disparados` (
    `id_alerta` VARCHAR(255) NOT NULL,
    `tipo_alerta` VARCHAR(50) NOT NULL,
    `mensagem` TEXT NOT NULL,
    `nivel_risco` ENUM('BAIXO', 'MEDIO', 'ALTO', 'CRITICO') NOT NULL,
    `status` ENUM('ATIVO', 'EXPIRADO', 'LIDO', 'IGNORADO') NOT NULL DEFAULT 'ATIVO',
    `data_emissao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `data_leitura` DATETIME(3) NULL,
    `id_fazenda` VARCHAR(255) NOT NULL,
    `id_ponto` VARCHAR(255) NULL,
    `id_regra` VARCHAR(255) NULL,
    `id_usuario` VARCHAR(255) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `alertas_disparados_id_fazenda_status_idx`(`id_fazenda`, `status`),
    INDEX `alertas_disparados_data_emissao_idx`(`data_emissao`),
    PRIMARY KEY (`id_alerta`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `relatorios_climaticos` (
    `id_relatorio` VARCHAR(255) NOT NULL,
    `periodo_inicio` DATE NOT NULL,
    `periodo_fim` DATE NOT NULL,
    `media_temperatura` DECIMAL(5, 2) NULL,
    `total_chuva` DECIMAL(8, 2) NULL,
    `media_humidade` DECIMAL(5, 2) NULL,
    `temperatura_maxima` DECIMAL(5, 2) NULL,
    `temperatura_minima` DECIMAL(5, 2) NULL,
    `observacoes` TEXT NULL,
    `id_fazenda` VARCHAR(255) NOT NULL,
    `created_by` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_by` VARCHAR(255) NULL,
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `relatorios_climaticos_periodo_inicio_periodo_fim_idx`(`periodo_inicio`, `periodo_fim`),
    UNIQUE INDEX `relatorios_climaticos_id_fazenda_periodo_inicio_periodo_fim_key`(`id_fazenda`, `periodo_inicio`, `periodo_fim`),
    PRIMARY KEY (`id_relatorio`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `fazendas` ADD CONSTRAINT `fazendas_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios`(`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `pontos_monitoramento` ADD CONSTRAINT `pontos_monitoramento_id_fazenda_fkey` FOREIGN KEY (`id_fazenda`) REFERENCES `fazendas`(`id_fazenda`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `clima_atual` ADD CONSTRAINT `clima_atual_id_ponto_fkey` FOREIGN KEY (`id_ponto`) REFERENCES `pontos_monitoramento`(`id_ponto`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `previsoes_climaticas` ADD CONSTRAINT `previsoes_climaticas_id_ponto_fkey` FOREIGN KEY (`id_ponto`) REFERENCES `pontos_monitoramento`(`id_ponto`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `alertas_configuracoes` ADD CONSTRAINT `alertas_configuracoes_id_fazenda_fkey` FOREIGN KEY (`id_fazenda`) REFERENCES `fazendas`(`id_fazenda`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `alertas_configuracoes` ADD CONSTRAINT `alertas_configuracoes_id_ponto_fkey` FOREIGN KEY (`id_ponto`) REFERENCES `pontos_monitoramento`(`id_ponto`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `alertas_configuracoes` ADD CONSTRAINT `alertas_configuracoes_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios`(`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `alertas_disparados` ADD CONSTRAINT `alertas_disparados_id_fazenda_fkey` FOREIGN KEY (`id_fazenda`) REFERENCES `fazendas`(`id_fazenda`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `alertas_disparados` ADD CONSTRAINT `alertas_disparados_id_ponto_fkey` FOREIGN KEY (`id_ponto`) REFERENCES `pontos_monitoramento`(`id_ponto`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `alertas_disparados` ADD CONSTRAINT `alertas_disparados_id_regra_fkey` FOREIGN KEY (`id_regra`) REFERENCES `alertas_configuracoes`(`id_config`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `alertas_disparados` ADD CONSTRAINT `alertas_disparados_id_usuario_fkey` FOREIGN KEY (`id_usuario`) REFERENCES `usuarios`(`id_usuario`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `relatorios_climaticos` ADD CONSTRAINT `relatorios_climaticos_id_fazenda_fkey` FOREIGN KEY (`id_fazenda`) REFERENCES `fazendas`(`id_fazenda`) ON DELETE CASCADE ON UPDATE CASCADE;
