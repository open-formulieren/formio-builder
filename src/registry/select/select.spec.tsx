import type {SelectComponentSchema} from '@open-formulieren/types';
import {expect, test, vi} from 'vitest';

import ComponentEditForm from '@/components/ComponentEditForm';
import {contextRender} from '@/tests/test-utils';

test('Switch to multiple sets empty array as default value', async () => {
  const onSubmit = vi.fn();

  const component: SelectComponentSchema = {
    id: 'wqimsadk',
    type: 'select',
    key: 'select',
    label: 'A select field',
    openForms: {
      dataSrc: 'manual',
      translations: {},
    },
    data: {
      values: [{value: 'opt1', label: 'Opt1'}],
    },
    defaultValue: '',
  };

  const screen = await contextRender(
    <ComponentEditForm
      isNew
      component={component}
      onCancel={vi.fn()}
      onRemove={vi.fn()}
      onSubmit={onSubmit}
    />
  );

  const multipleInput = screen.getByLabelText('Multiple values');
  await multipleInput.click();

  await screen.getByRole('button', {name: 'Save'}).click();
  expect(onSubmit).toHaveBeenCalled();

  const submittedComponent: SelectComponentSchema = onSubmit.mock.calls[0][0];
  expect(submittedComponent.defaultValue).toStrictEqual([]);
});

test('Switch to multiple sets empty array as default value when initial is null', async () => {
  const onSubmit = vi.fn();

  const component: SelectComponentSchema = {
    id: 'wqimsadk',
    type: 'select',
    key: 'select',
    label: 'A select field',
    openForms: {
      dataSrc: 'manual',
      translations: {},
    },
    data: {
      values: [{value: 'opt1', label: 'Opt1'}],
    },
    // @ts-expect-error null is not supported
    defaultValue: null, // This can be set by Formio
  };

  const screen = await contextRender(
    <ComponentEditForm
      isNew
      component={component}
      onCancel={vi.fn()}
      onRemove={vi.fn()}
      onSubmit={onSubmit}
    />
  );

  const multipleInput = screen.getByLabelText('Multiple values');
  await multipleInput.click();

  await screen.getByRole('button', {name: 'Save'}).click();
  expect(onSubmit).toHaveBeenCalled();

  const submittedComponent: SelectComponentSchema = onSubmit.mock.calls[0][0];
  expect(submittedComponent.defaultValue).toStrictEqual([]);
});

test('Switch to non multiple sets empty string as default value', async () => {
  const onSubmit = vi.fn();

  const component: SelectComponentSchema = {
    id: 'wqimsadk',
    type: 'select',
    key: 'select',
    label: 'A select field',
    openForms: {
      dataSrc: 'manual',
      translations: {},
    },
    data: {
      values: [{value: 'opt1', label: 'Opt1'}],
    },
    multiple: true,
  };

  const screen = await contextRender(
    <ComponentEditForm
      isNew
      component={component}
      onCancel={vi.fn()}
      onRemove={vi.fn()}
      onSubmit={onSubmit}
    />
  );

  const multipleInput = screen.getByLabelText('Multiple values');
  await multipleInput.click();

  await screen.getByRole('button', {name: 'Save'}).click();
  expect(onSubmit).toHaveBeenCalled();

  const submittedComponent: SelectComponentSchema = onSubmit.mock.calls[0][0];
  expect(submittedComponent.defaultValue).toBe('');
});
