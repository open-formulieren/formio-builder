/**
 * Zod schemas for builder form validation.
 *
 * TODO: check the zodErrorMap implementation & patterns in the SDK for a default error
 * map.
 */
import type {IntlShape} from 'react-intl';
import {defineMessages} from 'react-intl';
import {z} from 'zod';

/*
  Validation message definitions.
 */

const DEFAULT_MESSAGES = defineMessages({
  required: {
    description: "Form builder label field 'required' validation error",
    defaultMessage: 'Label is a required field.',
  },
  invalidKeyPattern: {
    description: "Form builder 'key' pattern validation error",
    defaultMessage:
      'The property name must only contain alphanumeric characters, underscores, dots and dashes and should not be ended by dash or dot.',
  },
});

/*
Public API
 */

/**
 * Construct the localised validation schema for the component.label property.
 *
 * Component label is (typically) a required text for Form.io components.
 */
export const buildLabelSchema = (intl: IntlShape): z.ZodString =>
  z.string({
    error: issue => {
      const isRequiredError = issue.code === 'invalid_type' && issue.input === undefined;
      if (isRequiredError) {
        return intl.formatMessage(DEFAULT_MESSAGES.required);
      }
      return undefined;
    },
  });

/**
 * Construct the localised validation schema for the component.key property.
 *
 * The component key is used in the submission data and support lodash.get/set patterns.
 * It must allow slug-characters, amended with underscores and dots for nested data
 * lookups/setters. It may not end with a dash or dot for nested-data reasons.
 */
export const buildKeySchema = (intl: IntlShape): z.ZodString =>
  z.string().regex(new RegExp('^(\\w|\\w[\\w-.]*\\w)$'), {
    error: intl.formatMessage(DEFAULT_MESSAGES.invalidKeyPattern),
  });

/**
 * Construct the localised validation schema shared by (most) Form.io components.
 *
 * You can use the output of this base schema with the `.and(...)` chain for additional
 * component-type specific schema validations that are not/less generic in nature.
 */
export const buildCommonSchema = (intl: IntlShape) =>
  z.object({
    label: buildLabelSchema(intl),
    key: buildKeySchema(intl),
  });

export const buildPrefillSchema = (intl: IntlShape) =>
  z.object({
    prefill: z
      .object({
        plugin: z.string().optional(),
        attribute: z.string().optional(),
        identifierRole: z.union([z.literal('main'), z.literal('authorised_person')]),
      })
      .optional()
      .superRefine((prefill, ctx) => {
        if (!prefill) return;
        const {plugin, attribute} = prefill;
        if (plugin && !attribute) {
          ctx.addIssue({
            code: 'custom',
            path: ['attribute'],
            message: intl.formatMessage({
              description: 'Validation error for missing prefill attribute',
              defaultMessage: 'You must select an attribute.',
            }),
          });
        }
        if (!plugin && attribute) {
          ctx.addIssue({
            code: 'custom',
            path: ['plugin'],
            message: intl.formatMessage({
              description: 'Validation error for missing prefill plugin',
              defaultMessage: 'You must select a plugin.',
            }),
          });
        }
      }),
  });

export const jsonSchema = z.json();

// Maps to @open-formulieren/types common.ts Option type.
const optionTranslationSchema = z.object({
  label: z.string().optional(),
});

export const optionSchema = (intl: IntlShape) =>
  z.object({
    value: z
      .string({
        error: issue =>
          issue.input === undefined
            ? intl.formatMessage({
                description: 'Form builder option value required error',
                defaultMessage: 'The option value is a required field.',
              })
            : undefined,
      })
      .min(1),
    label: z
      .string({
        error: issue =>
          issue.input === undefined
            ? intl.formatMessage({
                description: 'Form builder option label required error',
                defaultMessage: 'The option label is a required field.',
              })
            : undefined,
      })
      .min(1),
    openForms: z
      .object({
        // zod doesn't seem to be able to use our supportedLanguageCodes for z.object keys,
        // they need to be defined statically. So, 'record' it is.
        translations: z.record(z.string(), optionTranslationSchema.optional()),
      })
      .optional(),
  });
