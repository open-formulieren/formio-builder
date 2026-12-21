import '@fortawesome/fontawesome-free/css/all.css';
import '@open-formulieren/monaco-json-editor/style.css';
import type {Preview} from '@storybook/react-vite';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'leaflet/dist/leaflet.css';

import '@/formio.scss';
import '@/jsonEditor.scss';

import {BuilderContextDecorator, ModalDecorator} from './decorators';
import {reactIntl} from './reactIntl';

const preview: Preview = {
  decorators: [BuilderContextDecorator, ModalDecorator],
  parameters: {
    reactIntl,
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
  },
  initialGlobals: {
    locale: reactIntl.defaultLocale,
    locales: {
      en: 'English',
      nl: 'Nederlands',
    },
  },
};

export default preview;
