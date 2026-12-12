CREATE TABLE `people` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `first_name` VARCHAR(100) NOT NULL,
    `paternal_last_name` VARCHAR(100) NOT NULL,
    `maternal_last_name` VARCHAR(100) NOT NULL,
    `sex` ENUM('HOMBRE', 'MUJER') NOT NULL,
    `birth_date` DATE NULL,
    `phone` VARCHAR(10) NULL,
    `id_congregation` INTEGER NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,

    INDEX `people_first_name_paternal_last_name_maternal_last_name_idx`(`first_name`, `paternal_last_name`, `maternal_last_name`),
    PRIMARY KEY (`id`),
    CONSTRAINT `people_id_congregation_fkey` FOREIGN KEY (`id_congregation`) REFERENCES `congregations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_spanish_ci;
