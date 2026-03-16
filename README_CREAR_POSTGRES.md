Instruccions per crear la base de dades PostgreSQL

Objectiu:

- Crear la base de dades `autpescaenergia` i l'usuari (rol) `peesca energia` amb la contrasenya `pe 3n3r91a`.

Arxius inclosos:

- `create_postgres_db.sql` : SQL directe per executar a `psql`.
- `create_postgres_db.ps1` : Script PowerShell que crida `psql` amb les sentències.

Com executar (Windows PowerShell):

1. Assegura't que `psql` està disponible al PATH. Pots provar:

```powershell
psql --version
```

2. Executa el script com a usuari que tingui permisos de superusuari (normalment l'usuari `postgres`). Exemple (et demanarà la contrasenya del superusuari):

```powershell
cd "c:\Users\iadmin\OneDrive\Desktop\Documents joan\torellosostenible\aplicacio PescaEnergia\proves htlm\AutomatitzaciPescaenergia"
.\create_postgres_db.ps1 -SuperUser postgres
```

Alternativa: executar directament amb `psql`:

```powershell
psql -U postgres -c "CREATE ROLE \"peesca energia\" WITH LOGIN PASSWORD 'pe 3n3r91a';"
psql -U postgres -c "CREATE DATABASE autpescaenergia OWNER \"peesca energia\";"
```

Notes i advertències:

- Els noms amb espais són vàlids en PostgreSQL si es posen entre cometes dobles, però són poc habituals; recomano considerar `peesca_energia` o `peescaenergia` per facilitar connexions i scripts.
- No comparteixis contrasenyes en text sense xifrar en entorns públics.
- Si el servei PostgreSQL s'executa sota autenticació `peer` o `ident`, pot ser necessari executar `psql` des del compte `postgres` al servidor mateix.

Si vols, puc:

- Executar això si tinc accés a una instància PostgreSQL des d'aquí (cal indicar credencials/host), o
- Modificar l'script per usar `createuser` i `createdb`, o
- Canviar el nom d'usuari per eliminar l'espai (recomanat).
