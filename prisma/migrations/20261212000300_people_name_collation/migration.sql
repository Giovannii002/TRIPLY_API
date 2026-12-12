-- La intercalación española distingue Ñ de N solo cuando se almacena compuesta.
UPDATE `people`
SET `first_name` = REPLACE(`first_name`, _utf8mb4 0x4ECC83, _utf8mb4 0xC391),
    `paternal_last_name` = REPLACE(`paternal_last_name`, _utf8mb4 0x4ECC83, _utf8mb4 0xC391),
    `maternal_last_name` = REPLACE(`maternal_last_name`, _utf8mb4 0x4ECC83, _utf8mb4 0xC391)
WHERE LOCATE(0x4ECC83, BINARY `first_name`)
   OR LOCATE(0x4ECC83, BINARY `paternal_last_name`)
   OR LOCATE(0x4ECC83, BINARY `maternal_last_name`);

ALTER TABLE `people`
    MODIFY `first_name` VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_uca1400_spanish_ai_ci NOT NULL,
    MODIFY `paternal_last_name` VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_uca1400_spanish_ai_ci NOT NULL,
    MODIFY `maternal_last_name` VARCHAR(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_uca1400_spanish_ai_ci NOT NULL;
