# PowerShell script per crear la base de dades i usuari PostgreSQL
# Requisits: `psql` disponible al PATH i executar amb un usuari que tingui permisos de superusuari (ex: "postgres").
# PowerShell script per crear la base de dades i usuari PostgreSQL
param(
    [string]$SuperUser = "postgres",
    [string]$DbHost = "localhost",
    [int]$Port = 5432
)

# Ruta completa a psql (versió 18)
$psql = "C:\Program Files\PostgreSQL\18\bin\psql.exe"

Write-Output "Executant: crear rol..."

& $psql -U $SuperUser -h $DbHost -p $Port -c "CREATE ROLE pescaenergia WITH LOGIN PASSWORD '3n3r91a';"

Write-Output "Executant: crear base de dades..."
& $psql -U $SuperUser -h $DbHost -p $Port -c "CREATE DATABASE autpescaenergia OWNER pescaenergia;"

Write-Output "Fet. Verifica amb: & `"$psql`" -U postgres -c '\l'"