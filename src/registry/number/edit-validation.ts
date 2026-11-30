import {z} from 'zod';

import {buildCommonSchema, buildPrefillSchema} from '@/registry/validation';

import type {EditSchema} from '../types';

// undefined (optional) for unspecified, otherwise a finite numeric value. Note that
// null would be nicer, but formio's schema does not support null for validate.min,
// validate.max or defaultValue
const numberSchema = z.number().optional();

const defaultValueSchema = z.object({
  defaultValue: numberSchema.nullable(),
});

const numberSpecific = z.object({
  decimalLimit: z.number().int().min(0).max(10).optional(),
  validate: z
    .object({
      min: numberSchema,
      max: numberSchema,
    })
    .optional(),
});

const schema: EditSchema = ({intl}) =>
  buildCommonSchema(intl).and(buildPrefillSchema(intl)).and(defaultValueSchema).and(numberSpecific);

export default schema;
