import type {SelectComponentSchema} from '@open-formulieren/types';
import {expect, test, vi} from 'vitest';
import {userEvent} from 'vitest/browser';

import ComponentEditForm from '@/components/ComponentEditForm';
import {contextRender} from '@/tests/test-utils';

test('Option values and labels are required fields', async () => {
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
      values: [{value: '', label: ''}],
    },
    defaultValue: '',
  };

  const screen = await contextRender(
    <ComponentEditForm
      isNew
      component={component}
      onCancel={vi.fn()}
      onRemove={vi.fn()}
      onSubmit={vi.fn()}
    />
  );

  const labelInput = screen.getByLabelText('Option label');
  await userEvent.type(labelInput, 'Foo');
  await userEvent.clear(labelInput);
  const submitButton = screen.getByRole('button', {name: 'Save'});
  await submitButton.click();
  await expect.element(screen.getByText('The option label is a required field.')).toBeVisible();
  await expect.element(screen.getByText('The option value is a required field.')).toBeVisible();
});

test('There is always at least one option', async () => {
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
      values: [],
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

  // wait for first value to be added
  const firstValueLabel = screen.getByTestId('input-data.values[0].label');
  await expect.element(firstValueLabel).toBeVisible();
});

test('All translations are optional', async () => {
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
      values: [],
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

  await screen.getByRole('tab', {name: 'Translations'}).click();
  const editForm = screen.getByTestId('componentEditForm');

  // Check that all translations can be filled
  const inputs = editForm.getByRole('textbox').all();
  for (const input of inputs) {
    await userEvent.type(input, 'manualTranslation');
    expect(input).toHaveValue('manualTranslation');
    await userEvent.clear(input);
    expect(input).toHaveValue('');
  }

  // Removing focus from the last input
  await userEvent.click(screen.getByRole('tab', {name: 'Translations'}));

  // Check that none of the inputs have a Required error message
  await expect.element(editForm.getByText('Required')).not.toBeInTheDocument();
});
