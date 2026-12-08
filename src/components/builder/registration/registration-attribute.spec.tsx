import {Formik} from 'formik';
import {expect, test, vi} from 'vitest';
import {userEvent} from 'vitest/browser';

import {contextRender} from '@/tests/test-utils';

import type {RegistrationAttributeOption} from './registration-attribute';
import RegistrationAttributeSelect from './registration-attribute';

const REGISTRATION_ATTRIBUTES: RegistrationAttributeOption[] = [
  {id: 'bsn', label: 'BSN'},
  {id: 'firstName', label: 'First name'},
  {id: 'dob', label: 'Date of Birth'},
];

test('Available registration attributes are retrieved via context', async () => {
  const screen = await contextRender(
    <Formik onSubmit={vi.fn()} initialValues={{registration: {attribute: ''}}}>
      <RegistrationAttributeSelect />
    </Formik>,
    {
      enableContext: true,
      locale: 'en',
      builderOptions: {
        registrationAttributes: REGISTRATION_ATTRIBUTES,
        registrationAttributesDelay: 100,
      },
    }
  );

  // open the dropdown
  const input = screen.getByLabelText('Registration attribute');
  input.element().focus();
  await userEvent.keyboard('{ArrowDown}');

  // options are loaded async, while doing network IO the loading state is displayed
  await expect.element(screen.getByText('Loading...')).toBeVisible();

  // once resolved, the options are visible and the loading state is no longer
  await expect.element(screen.getByRole('option', {name: 'BSN'})).toBeVisible();
  await expect.element(screen.getByRole('option', {name: 'First name'})).toBeVisible();
  await expect.element(screen.getByRole('option', {name: 'Date of Birth'})).toBeVisible();

  await expect.element(screen.getByText('Loading...')).not.toBeInTheDocument();
});
