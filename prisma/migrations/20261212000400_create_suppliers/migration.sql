CREATE TABLE `suppliers` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `commercial_name` VARCHAR(150) NOT NULL,
    `type` ENUM('TRANSPORTE', 'HOSPEDAJE') NOT NULL,
    `contact_name` VARCHAR(150) NULL,
    `phone` VARCHAR(10) NULL,
    `email` VARCHAR(150) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `suppliers_commercial_name_type_key`(`commercial_name`, `type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_uca1400_spanish_ai_ci;
