#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/9fed80131887d9c8bfd357dc8c5b0aab618366c44a09b98618549c17098c75fe/contract';
import startContract from '../../snapshots/9fed80131887d9c8bfd357dc8c5b0aab618366c44a09b98618549c17098c75fe/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/fc8c17ac89b0b60e28a309b43b610d2029a456f331336e18964a279c19cac526/contract';
import endContract from '../../snapshots/fc8c17ac89b0b60e28a309b43b610d2029a456f331336e18964a279c19cac526/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createTable({
        schema: 'public',
        table: 'detalle_pedido',
        columns: [
          col('cantidad', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('pedido_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('precio_unitario', 'numeric', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1' },
          }),
          col('producto_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('detalle_cantidad_positiva_67dbd971', 'cantidad > 0'),
          checkExpression('detalle_precio_positivo_e5ffb297', 'precio_unitario > 0'),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'pedido',
        columns: [
          col('actualizado_en', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('apellidos', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('correo', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('creado_en', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('estado', 'text', {
            notNull: true,
            default: lit('pendiente'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('nombre', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('referencia_tilopay', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('telefono', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('total', 'numeric', { notNull: true, codecRef: { codecId: 'pg/numeric@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'pedido_estado_check_3ccea00c',
            `"estado" IN ('pendiente', 'pagado', 'entregado', 'cancelado')`,
          ),
          checkExpression('pedido_total_positivo_d7e9fd79', 'total > 0'),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'producto',
        columns: [
          col('activo', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('actualizado_en', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('creado_en', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('descripcion', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('imagen', 'bytea', { codecRef: { codecId: 'pg/bytea@1' } }),
          col('imagen_tipo', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('nombre', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('precio', 'numeric', { notNull: true, codecRef: { codecId: 'pg/numeric@1' } }),
          col('stock', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'producto_imagen_tipo_ddb28d1c',
            "imagen_tipo IS NULL OR imagen_tipo IN ('image/jpeg', 'image/png', 'image/webp')",
          ),
          checkExpression(
            'producto_nombre_largo_54bc5a24',
            'char_length(trim(nombre)) BETWEEN 2 AND 80',
          ),
          checkExpression('producto_precio_positivo_7b0786f2', 'precio > 0'),
          checkExpression('producto_stock_no_negativo_fd296d5d', 'stock >= 0'),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'detalle_pedido',
        constraint: 'detalle_pedido_pedido_id_producto_id_key',
        columns: ['pedido_id', 'producto_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'pedido',
        constraint: 'pedido_referencia_tilopay_key',
        columns: ['referencia_tilopay'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'producto',
        constraint: 'producto_nombre_key',
        columns: ['nombre'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'detalle_pedido',
        index: 'detalle_pedido_pedido_id_idx_57130803',
        columns: ['pedido_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'detalle_pedido',
        index: 'detalle_pedido_producto_id_idx_52b7577c',
        columns: ['producto_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pedido',
        index: 'pedido_estado_creado_en_idx_8725533c',
        columns: ['estado', 'creado_en'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'detalle_pedido',
        foreignKey: {
          name: 'detalle_pedido_pedido_id_fkey',
          columns: ['pedido_id'],
          references: { schema: 'public', table: 'pedido', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'detalle_pedido',
        foreignKey: {
          name: 'detalle_pedido_producto_id_fkey',
          columns: ['producto_id'],
          references: { schema: 'public', table: 'producto', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
