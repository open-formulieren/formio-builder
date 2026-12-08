import type {FieldsetComponentSchema} from '@open-formulieren/types';
import {expect, test, vi} from 'vitest';

import {contextRender} from '@/tests/test-utils';

import ComponentEditForm from './ComponentEditForm';

test('Mutating components after save does not mutate default values', async () => {
  // Circular import
  const {default: FieldSet} = await import('@/registry/fieldset');

  expect(FieldSet.edit.defaultValues.components).toEqual([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let savedComponent: any;

  const screen = await contextRender(
    <ComponentEditForm
      isNew
      component={
        {
          id: 'fieldset',
          type: 'fieldset',
          key: 'fieldset',
          label: 'Field set',
          components: [],
          hideHeader: false,
        } satisfies FieldsetComponentSchema
      }
      onCancel={vi.fn()}
      onRemove={vi.fn()}
      onSubmit={component => (savedComponent = component)}
    />
  );

  await screen.getByRole('button', {name: 'Save'}).click();
  expect(savedComponent).not.toBeUndefined();
  expect(savedComponent.type).toBe('fieldset');

  // now mutate the component and check the impact on the default values
  savedComponent.components[0] = null;
  expect(FieldSet.edit.defaultValues.components).toEqual([]);
});
