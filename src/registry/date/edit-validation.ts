import type {IntlShape} from 'react-intl';
import {z} from 'zod';

import {buildCommonSchema, buildKeySchema, buildPrefillSchema} from '@/registry/validation';

import type {EditSchema} from '../types';
import type {DateConstraintKey} from './validation/types';

const dateSchema = z.coerce.date().optional();

// case for when component.multiple=false
const singleValueSchema = z
  .object({multiple: z.literal(false)})
  .and(z.object({defaultValue: dateSchema}));

// case for when component.multiple=true
const multipleValueSchema = z
  .object({multiple: z.literal(true)})
  .and(z.object({defaultValue: dateSchema.array()}));

const defaultValueSchema = singleValueSchema.or(multipleValueSchema);

// formik (deliberately) turns empty string into undefined
const noMode = z.object({mode: z.literal('').optional()});
const future = z.object({
  mode: z.literal('future'),
  includeToday: z.boolean(),
});
const past = z.object({
  mode: z.literal('past'),
  includeToday: z.boolean(),
});

// XXX: requires superRefine to enforce datePicker.maxDate etc. to be set!
const fixedValue = z.object({mode: z.literal('fixedValue')});
const date = z.coerce.date().nullable();

const buildRelativeToVariable = (intl: IntlShape) =>
  z.object({
    mode: z.literal('relativeToVariable'),
    operator: z.literal('add').or(z.literal('subtract')),
    variable: buildKeySchema(intl),
    delta: z.object({
      years: z.number().int().gte(0).nullable().optional(),
      months: z.number().int().gte(0).nullable().optional(),
      days: z.number().int().gte(0).nullable().optional(),
    }),
  });

const buildDateSpecific = (intl: IntlShape) =>
  z
    .object({
      openForms: z
        .object({
          minDate: z
            .discriminatedUnion('mode', [noMode, fixedValue, future, buildRelativeToVariable(intl)])
            .optional(),
          maxDate: z
            .discriminatedUnion('mode', [noMode, fixedValue, past, buildRelativeToVariable(intl)])
            .optional(),
        })
        .optional(),
      datePicker: z
        .object({
          minDate: date.optional(),
          maxDate: date.optional(),
        })
        .optional(),
    })
    .superRefine((component, ctx) => {
      for (const constraint of ['minDate', 'maxDate'] satisfies DateConstraintKey[]) {
        const isFixedMode = component?.openForms?.[constraint]?.mode === 'fixedValue';
        if (!isFixedMode) continue;
        const datePickerValue = component?.datePicker?.[constraint];
        if (datePickerValue) continue;
        ctx.addIssue({
          code: 'custom',
          path: ['datePicker', constraint],
          message: intl.formatMessage({
            description: 'Missing date value for fixed value validation',
            defaultMessage: 'You must specify a date.',
          }),
        });
      }
    });

const schema: EditSchema = ({intl}) =>
  buildCommonSchema(intl)
    .and(defaultValueSchema)
    .and(buildDateSpecific(intl))
    .and(buildPrefillSchema(intl));

export default schema;
