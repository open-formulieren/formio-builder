import type {ColumnsComponentSchema} from '@open-formulieren/types';
import {expect, test, vi} from 'vitest';

import ComponentEditForm from '@/components/ComponentEditForm';
import {contextRender, setSliderValue} from '@/tests/test-utils';

test('(Added) column width sliders configure the width', async () => {
  const onSubmit = vi.fn();

  const screen = await contextRender(
    <ComponentEditForm
      isNew
      component={{
        id: 'wekruya',
        type: 'columns',
        key: 'columns',
        columns: [],
      }}
      onCancel={vi.fn()}
      onRemove={vi.fn()}
      onSubmit={onSubmit}
    />
  );

  // add a column
  await screen.getByRole('button', {name: 'Add column'}).click();
  const sliders = screen
    .getByRole('slider', {
      name: 'Column size, value between 1 and 12.',
    })
    .all();
  expect(sliders).toHaveLength(3);

  expect(sliders[0]).toHaveDisplayValue('6');
  expect(sliders[1]).toHaveDisplayValue('6');
  expect(sliders[2]).toHaveDisplayValue('6');

  // set column 1 width to 3
  setSliderValue(sliders[0], 3);
  expect(sliders[0]).toHaveDisplayValue('3');
  // set column 2 width to 2
  setSliderValue(sliders[1], 2);
  expect(sliders[1]).toHaveDisplayValue('2');
  // set column 3 width to 7
  setSliderValue(sliders[2], 7);
  expect(sliders[2]).toHaveDisplayValue('7');

  // check that the columns are configured in the submission data
  await screen.getByRole('button', {name: 'Save'}).click();
  expect(onSubmit).toHaveBeenCalled();

  const submittedComponent: ColumnsComponentSchema = onSubmit.mock.calls[0][0];
  expect(submittedComponent.columns).toHaveLength(3);
  expect(submittedComponent.columns[0].size).toBe(3);
  expect(submittedComponent.columns[1].size).toBe(2);
  expect(submittedComponent.columns[2].size).toBe(7);
});
