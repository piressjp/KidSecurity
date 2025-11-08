-- Script para adicionar campos Idade e Genero na tabela Users
-- Execute este script com: dotnet ef database update

-- ou manualmente no SQLite:
-- ALTER TABLE Users ADD COLUMN Idade INTEGER;
-- ALTER TABLE Users ADD COLUMN Genero TEXT;

-- Inserir registro na tabela __EFMigrationsHistory
INSERT INTO __EFMigrationsHistory (MigrationId, ProductVersion)
VALUES ('20251107003000_AddIdadeGeneroToUser', '9.0.9');
