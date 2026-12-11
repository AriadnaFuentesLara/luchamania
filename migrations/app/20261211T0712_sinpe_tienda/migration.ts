#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/d91ec62324beb34ef2c3f9f76ad666901aed6840af0423ec18ca054dc455bb91/contract';
import endContract from '../../snapshots/d91ec62324beb34ef2c3f9f76ad666901aed6840af0423ec18ca054dc455bb91/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/fc8c17ac89b0b60e28a309b43b610d2029a456f331336e18964a279c19cac526/contract';
import startContract from '../../snapshots/fc8c17ac89b0b60e28a309b43b610d2029a456f331336e18964a279c19cac526/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'pedido',
        column: col('comprobante', 'bytea', { codecRef: { codecId: 'pg/bytea@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'pedido',
        column: col('comprobante_tipo', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'pedido',
        column: col('metodo_pago', 'text', {
          notNull: true,
          default: lit('tilopay'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'pedido',
        column: col('referencia_sinpe', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.dropNotNull({ schema: 'public', table: 'pedido', column: 'referencia_tilopay' }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'pedido',
        constraint: 'pedido_metodo_pago_check_f9caab52',
        expression: `"metodo_pago" IN ('efectivo', 'tilopay', 'transferencia', 'sinpe')`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'pedido',
        constraint: 'pedido_metodo_tienda_91dfd196',
        expression: "metodo_pago IN ('tilopay', 'sinpe')",
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'pedido',
        constraint: 'pedido_sinpe_con_comprobante_e8860d74',
        expression:
          "metodo_pago <> 'sinpe' OR (comprobante IS NOT NULL AND comprobante_tipo IN ('image/jpeg', 'image/png', 'image/webp'))",
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'pedido',
        constraint: 'pedido_tilopay_con_orden_008c8a51',
        expression: "metodo_pago <> 'tilopay' OR referencia_tilopay IS NOT NULL",
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
