import type {Meta, StoryObj} from '@storybook/react-vite';
import {expect, fireEvent, fn, userEvent, waitFor, within} from 'storybook/test';

import ComponentEditForm from '@/components/ComponentEditForm';

export default {
  title: 'Builder components/File upload',
  component: ComponentEditForm,
  parameters: {
    builder: {enableContext: true},
  },
  args: {
    isNew: true,

    component: {
      id: 'kiweljhr',
      type: 'file',
      key: 'file',
      label: 'A file upload',
      file: {
        name: '',
        type: [],
        allowedTypesLabels: [],
      },
    },
    onCancel: fn(),
    onRemove: fn(),
    onSubmit: fn(),
  },
} satisfies Meta<typeof ComponentEditForm>;

type Story = StoryObj<typeof ComponentEditForm>;

// this used to be a simple checkbox, but now multiple is done via the file tab (
// implicitly set through `validate.maxLength`)
export const ToggleToMultiple: Story = {
  play: async ({canvasElement, args}) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('tab', {name: 'File'}));
    await userEvent.clear(await canvas.findByLabelText('Maximum number of files'));

    // Save and check that the default value was untouched
    await userEvent.click(canvas.getByRole('button', {name: 'Save'}));
    // cast necessary: inferred as the real prop type for onSubmit via storybook magic
    const onSubmitMock = args.onSubmit as ReturnType<typeof fn>;
    expect(onSubmitMock).toHaveBeenCalled();
    const submittedComponentDefinition = onSubmitMock.mock.calls[0][0];
    expect(submittedComponentDefinition.defaultValue).toBeUndefined();
  },
};

export const SoftRequiredValidation: Story = {
  play: async ({canvasElement, step}) => {
    const canvas = within(canvasElement);

    await step('Navigate to validate tab', async () => {
      await userEvent.click(canvas.getByRole('tab', {name: 'Validation'}));
    });

    // establish base state
    const hardRequired = await canvas.findByRole('checkbox', {name: 'Required'});
    expect(hardRequired).not.toBeChecked();
    const softRequired = await canvas.findByRole('checkbox', {name: 'Soft required'});
    expect(softRequired).not.toBeChecked();

    await step('Mark component soft required', async () => {
      // We use fireEvent because firefox borks on userEvent.click, see:
      // https://github.com/testing-library/user-event/issues/1149
      fireEvent.click(softRequired);
      expect(softRequired).toBeChecked();
      expect(hardRequired).not.toBeChecked();
    });

    await step('Mark component hard required', async () => {
      // We use fireEvent because firefox borks on userEvent.click, see:
      // https://github.com/testing-library/user-event/issues/1149
      fireEvent.click(hardRequired);
      await waitFor(() => {
        expect(hardRequired).toBeChecked();
        expect(softRequired).not.toBeChecked();
        expect(softRequired).toBeDisabled();
      });
    });

    await step('Mark component not hard required', async () => {
      // We use fireEvent because firefox borks on userEvent.click, see:
      // https://github.com/testing-library/user-event/issues/1149
      fireEvent.click(hardRequired);
      await waitFor(() => {
        expect(hardRequired).not.toBeChecked();
        expect(softRequired).not.toBeChecked();
        expect(softRequired).not.toBeDisabled();
      });
    });
  },
};
