#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/9fed80131887d9c8bfd357dc8c5b0aab618366c44a09b98618549c17098c75fe/contract';
import endContract from '../../snapshots/9fed80131887d9c8bfd357dc8c5b0aab618366c44a09b98618549c17098c75fe/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  checkExpression,
  col,
  fn,
  lit,
  primaryKey,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'disciplina',
        columns: [
          col('activa', 'bool', {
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
          col('nombre', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'disciplina_nombre_largo_54bc5a24',
            'char_length(trim(nombre)) BETWEEN 2 AND 80',
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'evento',
        columns: [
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
          col('fecha', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('lugar', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('publicado', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('titulo', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'horario',
        columns: [
          col('dia_semana', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('hora_fin', 'time', { notNull: true, codecRef: { codecId: 'pg/time-string@1' } }),
          col('hora_inicio', 'time', { notNull: true, codecRef: { codecId: 'pg/time-string@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('lugar', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('programa_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'horario_dia_semana_check_61991b05',
            `"dia_semana" IN ('lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo')`,
          ),
          checkExpression('horario_horas_validas_5583434d', 'hora_inicio < hora_fin'),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'inscripcion',
        columns: [
          col('activa', 'bool', {
            notNull: true,
            default: lit(true),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('creado_en', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('fecha_inscripcion', 'date', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/date-string@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('miembro_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('programa_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'membresia',
        columns: [
          col('estado', 'text', {
            notNull: true,
            default: lit('activa'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('fecha_inicio', 'date', { notNull: true, codecRef: { codecId: 'pg/date-string@1' } }),
          col('fecha_vencimiento', 'date', {
            notNull: true,
            codecRef: { codecId: 'pg/date-string@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('miembro_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'membresia_estado_check_5b541304',
            `"estado" IN ('activa', 'vencida', 'suspendida')`,
          ),
          checkExpression('membresia_fechas_validas_d373dcf1', 'fecha_inicio <= fecha_vencimiento'),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'miembro',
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
          col('apellidos', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('cedula', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('consentimiento_datos', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('correo', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('creado_en', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('encargado_nombre', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('encargado_telefono', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('fecha_nacimiento', 'date', {
            notNull: true,
            codecRef: { codecId: 'pg/date-string@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('nombre', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('telefono', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('miembro_consentimiento_obligatorio_72b1259f', 'consentimiento_datos'),
          checkExpression(
            'miembro_fecha_nacimiento_valida_e00cfaa0',
            "fecha_nacimiento >= DATE '1900-01-01'",
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'pago',
        columns: [
          col('actualizado_en', 'timestamptz', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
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
          col('inscripcion_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('metodo_pago', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('miembro_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('monto', 'numeric', { notNull: true, codecRef: { codecId: 'pg/numeric@1' } }),
          col('referencia_tilopay', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('registrado_por_id', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'pago_estado_check_e8e95cc0',
            `"estado" IN ('pendiente', 'aprobado', 'rechazado')`,
          ),
          checkExpression(
            'pago_metodo_pago_check_f9caab52',
            `"metodo_pago" IN ('efectivo', 'tilopay', 'transferencia', 'sinpe')`,
          ),
          checkExpression('pago_monto_positivo_0793043f', 'monto > 0'),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'programa',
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
          col('disciplina_id', 'int4', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('edad_maxima', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('edad_minima', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('nombre', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('precio_mensual', 'numeric', {
            notNull: true,
            codecRef: { codecId: 'pg/numeric@1' },
          }),
          col('publico_meta', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression(
            'programa_edad_minima_valida_3a321640',
            'edad_minima IS NULL OR edad_minima >= 0',
          ),
          checkExpression('programa_precio_no_negativo_1060a409', 'precio_mensual >= 0'),
          checkExpression(
            'programa_rango_edad_946a36ec',
            'edad_minima IS NULL OR edad_maxima IS NULL OR edad_minima <= edad_maxima',
          ),
        ],
      }),
      this.createTable({
        schema: 'public',
        table: 'usuario',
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
          col('bloqueado_hasta', 'timestamptz', {
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('contrasena_hash', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('correo', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('creado_en', 'timestamptz', {
            notNull: true,
            default: fn('now()'),
            codecRef: { codecId: 'pg/timestamptz-string@1' },
          }),
          col('id', 'SERIAL', { notNull: true, codecRef: { codecId: 'pg/int4@1' } }),
          col('intentos_fallidos', 'int4', {
            notNull: true,
            default: lit(0),
            codecRef: { codecId: 'pg/int4@1' },
          }),
          col('nombre', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('rol', 'text', {
            notNull: true,
            default: lit('asistente'),
            codecRef: { codecId: 'pg/text@1' },
          }),
          col('ultimo_acceso', 'timestamptz', { codecRef: { codecId: 'pg/timestamptz-string@1' } }),
        ],
        constraints: [
          primaryKey(['id']),
          checkExpression('usuario_correo_formato_f505b5f9', "correo LIKE '%_@_%._%'"),
          checkExpression('usuario_correo_minusculas_3989dcbd', 'correo = lower(correo)'),
          checkExpression('usuario_intentos_no_negativos_16403d41', 'intentos_fallidos >= 0'),
          checkExpression('usuario_rol_check_a2d6c90d', `"rol" IN ('administrador', 'asistente')`),
        ],
      }),
      this.addUnique({
        schema: 'public',
        table: 'disciplina',
        constraint: 'disciplina_nombre_key',
        columns: ['nombre'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'inscripcion',
        constraint: 'inscripcion_miembro_id_programa_id_key',
        columns: ['miembro_id', 'programa_id'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'miembro',
        constraint: 'miembro_cedula_key',
        columns: ['cedula'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'pago',
        constraint: 'pago_referencia_tilopay_key',
        columns: ['referencia_tilopay'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'programa',
        constraint: 'programa_disciplina_id_nombre_key',
        columns: ['disciplina_id', 'nombre'],
      }),
      this.addUnique({
        schema: 'public',
        table: 'usuario',
        constraint: 'usuario_correo_key',
        columns: ['correo'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'evento',
        index: 'evento_publicado_fecha_idx_d57f8084',
        columns: ['publicado', 'fecha'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'horario',
        index: 'horario_programa_id_idx_38463b5f',
        columns: ['programa_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inscripcion',
        index: 'inscripcion_miembro_id_idx_39fa868b',
        columns: ['miembro_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'inscripcion',
        index: 'inscripcion_programa_id_idx_38463b5f',
        columns: ['programa_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'membresia',
        index: 'membresia_miembro_id_idx_39fa868b',
        columns: ['miembro_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pago',
        index: 'pago_inscripcion_id_idx_ffac9b19',
        columns: ['inscripcion_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pago',
        index: 'pago_miembro_id_idx_39fa868b',
        columns: ['miembro_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'pago',
        index: 'pago_registrado_por_id_idx_e861bdc6',
        columns: ['registrado_por_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'programa',
        index: 'programa_disciplina_id_idx_f0eb3cd0',
        columns: ['disciplina_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'horario',
        foreignKey: {
          name: 'horario_programa_id_fkey',
          columns: ['programa_id'],
          references: { schema: 'public', table: 'programa', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inscripcion',
        foreignKey: {
          name: 'inscripcion_miembro_id_fkey',
          columns: ['miembro_id'],
          references: { schema: 'public', table: 'miembro', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'inscripcion',
        foreignKey: {
          name: 'inscripcion_programa_id_fkey',
          columns: ['programa_id'],
          references: { schema: 'public', table: 'programa', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'membresia',
        foreignKey: {
          name: 'membresia_miembro_id_fkey',
          columns: ['miembro_id'],
          references: { schema: 'public', table: 'miembro', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pago',
        foreignKey: {
          name: 'pago_miembro_id_fkey',
          columns: ['miembro_id'],
          references: { schema: 'public', table: 'miembro', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pago',
        foreignKey: {
          name: 'pago_inscripcion_id_fkey',
          columns: ['inscripcion_id'],
          references: { schema: 'public', table: 'inscripcion', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'pago',
        foreignKey: {
          name: 'pago_registrado_por_id_fkey',
          columns: ['registrado_por_id'],
          references: { schema: 'public', table: 'usuario', columns: ['id'] },
          onDelete: 'setNull',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'programa',
        foreignKey: {
          name: 'programa_disciplina_id_fkey',
          columns: ['disciplina_id'],
          references: { schema: 'public', table: 'disciplina', columns: ['id'] },
          onDelete: 'restrict',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
