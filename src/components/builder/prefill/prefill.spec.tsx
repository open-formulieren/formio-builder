import {Form, Formik} from 'formik';
import {expect, test, vi} from 'vitest';
import {userEvent} from 'vitest/browser';

import {contextRender} from '@/tests/test-utils';

import {PrefillConfiguration} from '.';

test('Clearing the prefill plugin', async () => {
  const onSubmit = vi.fn();

  const screen = await contextRender(
    <Formik
      initialValues={{prefill: {plugin: 'plugin-1', attribute: '', identifierRole: 'main'}}}
      onSubmit={onSubmit}
    >
      <Form>
        <PrefillConfiguration />
        <button type="submit">Submit</button>
      </Form>
    </Formik>,
    {}
  );

  const input = screen.getByLabelText('Plugin', {exact: true});

  await input.click();
  await expect.element(screen.getByRole('option', {name: 'Plugin 1'})).toBeVisible();

  // find and click the clear button, which is terrible for accessibility :/
  const container = input.element().closest('.formio-builder-select');
  const clearIcon = container!.querySelector(
    '.formio-builder-select__clear-indicator'
  ) as HTMLDivElement;
  await userEvent.click(clearIcon);

  // submit the form and check the submitted values
  await screen.getByRole('button', {name: 'Submit'}).click();
  expect(onSubmit).toHaveBeenCalled();
  const values = onSubmit.mock.calls[0][0];
  expect(values).toEqual({
    prefill: {
      plugin: '',
      attribute: '',
      identifierRole: 'main',
    },
  });
});
