-- HU-013 (L26-L27): el recargo por mando extra es fijo por sesión, S/ 1.00 en todas las consolas.
-- Solo cambia las filas que siguen con su valor inicial, para no pisar un precio que el
-- propietario ya editó en el celular. Las marca como pendientes para que se respalden.
UPDATE `rates`
SET
	`extra_controller_cents` = 100,
	`updated_at` = CAST(strftime('%s', 'now') AS INTEGER) * 1000,
	`sync_status` = 'pendiente'
WHERE (`console_type`, `block_minutes`, `extra_controller_cents`) IN (
	VALUES
		('ps3', 15, 50), ('ps3', 45, 150), ('ps3', 60, 200), ('ps3', 120, 350),
		('ps4', 30, 150), ('ps4', 45, 250), ('ps4', 60, 300), ('ps4', 120, 550),
		('switch', 30, 200), ('switch', 45, 300), ('switch', 60, 350), ('switch', 120, 650),
		('ps5', 15, 150), ('ps5', 30, 250), ('ps5', 45, 350), ('ps5', 60, 450), ('ps5', 120, 850),
		('xbox', 15, 150), ('xbox', 30, 250), ('xbox', 45, 350), ('xbox', 60, 450), ('xbox', 120, 850)
);
