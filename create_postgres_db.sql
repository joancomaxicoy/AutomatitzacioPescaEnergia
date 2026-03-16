-- SQL per crear l'usuari i la base de dades PostgreSQL
-- Nom base de dades: autpescaenergia
-- Usuari (rol): "peesca energia"  (nom amb espai tal com demanat)
-- Contrasenya: pe 3n3r91a

CREATE ROLE "pescaenergia" WITH LOGIN PASSWORD '3n3r91a';

-- Crear la base de dades i assignar l'usuari com a propietari
CREATE DATABASE autpescaenergia OWNER "pescaenergia";

-- Opcional: donar permisos totals si es necessita (ja és propietari, però deixo l'exemple)
-- GRANT ALL PRIVILEGES ON DATABASE autpescaenergia TO "peesca energia";

-- ==========================================================
-- Taula: socis
-- Columns sol·licitades: id, cups, nom, percentatge, planta_id
-- S'usa IF NOT EXISTS per no fallar si ja existeix
-- Afegim la FK cap a planta(id) només si la taula planta existeix
-- ==========================================================

-- ==========================================================
-- Taula: socis (VERSIÓ ACTUALITZADA)
-- Columns: id, cups (NOT NULL), nom, percentatge, planta_id (TEXT), password (NOT NULL)
-- ==========================================================

CREATE TABLE IF NOT EXISTS socis (
    id SERIAL PRIMARY KEY,
    cups TEXT NOT NULL,                    -- Modificat: NOT NULL
    nom TEXT NOT NULL,
    percentatge NUMERIC(5,2) DEFAULT 0.00,
    planta_id TEXT,                        -- Modificat: de INTEGER a TEXT
    password TEXT NOT NULL DEFAULT ''       -- Nou camp
);

-- Afegir la restricció de clau forana només si la taula `planta` existeix
-- Nota: planta_id és TEXT, per tant planta(id) ha de ser TEXT també
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_class WHERE relname = 'planta' AND relkind = 'r') THEN
        -- Comprovar si la columna id de planta és TEXT (si no ho és, caldrà modificar-la)
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.table_constraints tc
            JOIN information_schema.key_column_usage kcu
              ON tc.constraint_name = kcu.constraint_name
            WHERE tc.table_name = 'socis' AND tc.constraint_type = 'FOREIGN KEY' AND kcu.column_name = 'planta_id'
        ) THEN
            -- Només afegir la FK si planta.id és TEXT
            IF EXISTS (
                SELECT 1 FROM information_schema.columns 
                WHERE table_name = 'planta' AND column_name = 'id' AND data_type = 'text'
            ) THEN
                ALTER TABLE socis
                ADD CONSTRAINT socis_planta_id_fkey FOREIGN KEY (planta_id) REFERENCES planta(id) ON DELETE SET NULL;
            ELSE
                RAISE NOTICE 'planta.id no és TEXT. No s''ha pogut crear la FK.';
            END IF;
        END IF;
    END IF;
END
$$;

-- Índexs recomanats
CREATE INDEX IF NOT EXISTS idx_socis_cups ON socis (cups);
CREATE INDEX IF NOT EXISTS idx_socis_planta_id ON socis (planta_id);
CREATE INDEX IF NOT EXISTS idx_socis_password ON socis (password);  -- Índex opcional per password

-- ==========================================================
-- Taula: device_types
-- Columns sol·licitades: id, name, category
-- ==========================================================

CREATE TABLE IF NOT EXISTS device_types (
	id SERIAL PRIMARY KEY,
	name TEXT NOT NULL,
	category TEXT
);

-- Índex recomanat per consultes per `name`
CREATE INDEX IF NOT EXISTS idx_device_types_name ON device_types (name);

-- ==========================================================
-- Taula: device_state
-- Columns sol·licitades: device_id, state, mode, power, updated_at
-- Ús: una fila per dispositiu amb l'estat més recent
-- ==========================================================

CREATE TABLE IF NOT EXISTS device_state (
	device_id INTEGER PRIMARY KEY,
	state TEXT,
	mode TEXT,
	power NUMERIC(12,4),
	updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Afegir la restricció de clau forana cap a `devices(id)` si existeix
DO $$
BEGIN
	IF EXISTS (SELECT 1 FROM pg_class WHERE relname = 'devices' AND relkind = 'r') THEN
		IF NOT EXISTS (
			SELECT 1 FROM information_schema.table_constraints tc
			JOIN information_schema.key_column_usage kcu
			  ON tc.constraint_name = kcu.constraint_name
			WHERE tc.table_name = 'device_state' AND tc.constraint_type = 'FOREIGN KEY' AND kcu.column_name = 'device_id'
		) THEN
			ALTER TABLE device_state
			ADD CONSTRAINT device_state_device_id_fkey FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE;
		END IF;
	END IF;
END
$$;

CREATE INDEX IF NOT EXISTS idx_device_state_updated_at ON device_state (updated_at);

-- ==========================================================
-- Taula: energy_readings
-- Columns sol·licitades: device_id, timestamp, power, energy
-- Registre de lectures energètiques per dispositiu
-- ==========================================================

CREATE TABLE IF NOT EXISTS energy_readings (
	id SERIAL PRIMARY KEY,
	device_id INTEGER NOT NULL,
	"timestamp" TIMESTAMP WITH TIME ZONE NOT NULL,
	power NUMERIC(12,4),
	energy NUMERIC(14,4)
);

-- Afegir FK cap a `devices(id)` si existeix
DO $$
BEGIN
	IF EXISTS (SELECT 1 FROM pg_class WHERE relname = 'devices' AND relkind = 'r') THEN
		IF NOT EXISTS (
			SELECT 1 FROM information_schema.table_constraints tc
			JOIN information_schema.key_column_usage kcu
			  ON tc.constraint_name = kcu.constraint_name
			WHERE tc.table_name = 'energy_readings' AND tc.constraint_type = 'FOREIGN KEY' AND kcu.column_name = 'device_id'
		) THEN
			ALTER TABLE energy_readings
			ADD CONSTRAINT energy_readings_device_id_fkey FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE;
		END IF;
	END IF;
END
$$;

CREATE INDEX IF NOT EXISTS idx_energy_readings_device_id ON energy_readings (device_id);
CREATE INDEX IF NOT EXISTS idx_energy_readings_timestamp ON energy_readings ("timestamp");

-- ==========================================================
-- Taula: device_automation
-- Columns: device_id, enabled, mode, priority
-- ==========================================================

CREATE TABLE IF NOT EXISTS device_automation (
	device_id INTEGER PRIMARY KEY,
	enabled BOOLEAN DEFAULT true,
	mode TEXT,
	priority INTEGER DEFAULT 1
);

-- Afegir la restricció de clau forana cap a `devices(id)` si existeix
DO $$
BEGIN
	IF EXISTS (SELECT 1 FROM pg_class WHERE relname = 'devices' AND relkind = 'r') THEN
		IF NOT EXISTS (
			SELECT 1 FROM information_schema.table_constraints tc
			JOIN information_schema.key_column_usage kcu
			  ON tc.constraint_name = kcu.constraint_name
			WHERE tc.table_name = 'device_automation' AND tc.constraint_type = 'FOREIGN KEY' AND kcu.column_name = 'device_id'
		) THEN
			ALTER TABLE device_automation
			ADD CONSTRAINT device_automation_device_id_fkey FOREIGN KEY (device_id) REFERENCES devices(id) ON DELETE CASCADE;
		END IF;
	END IF;
END
$$;