# 100 emails customizados (sin oferta gratis)

Cuerpos para la lista de [`data/shoturo-prospects-100.csv`](../data/shoturo-prospects-100.csv).

- **CSV para enviar:** [`data/shoturo-prospect-emails-100.csv`](../data/shoturo-prospect-emails-100.csv)
- **JSON:** [`data/shoturo-prospect-emails-100.json`](../data/shoturo-prospect-emails-100.json)
- **Fuente editable:** [`scripts/build_prospect_emails.py`](../scripts/build_prospect_emails.py) (`EMAILS` dict). Regenerar: `python3 scripts/build_prospect_emails.py`

## Reglas que ya están en el texto

- No hay trial, creditos de regalo, ni “prueba esta foto sin pagar”.
- Precio no se usa como gancho de descuento. Shoturo se nombra como herramienta de pago / creditos, sin pack de bienvenida.
- Cada asunto y cada arranque de cuerpo son distintos. Flotas: un detalle del negocio (MIA, Strip, MCO, boutique Santa Monica, etc.). Fotografos: no pedir que dejen de disparar; el angulo es el host que publica entre sesiones.
- Firma: Julio / Shoturo / https://shoturo.com. Antes de mandar, anade pie CAN-SPAM (direccion fisica + unsubscribe).

## Como enviar

1. Empieza por `segment=turo_fleet` y `exotic_rental` con `confidence=high` en la lista de prospectos.
2. Un email por inbox. No BCC masivo.
3. Pega `subject` y `body` tal cual; cambia solo si viste el sitio esa manana y el detalle ya no aplica.
4. MEX Rent-A-Car (#24) va en espanol a proposito.
