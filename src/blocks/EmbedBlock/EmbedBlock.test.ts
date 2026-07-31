import { renderToFragment } from '~/lib/renderer';
import { describe, expect, test } from 'vitest';
import EmbedBlock, { type Props } from './EmbedBlock.astro';

describe('EmbedBlock', () => {
  test('renders a CodePen preview iframe', async () => {
    const fragment = await renderToFragment<Props>(EmbedBlock, {
      props: {
        block: {
          __typename: 'EmbedBlockRecord',
          id: '123',
          embedBlockTitle: 'CodePen demo',
          url: 'https://codepen.io/team/codepen/pen/PwqoXq',
          caption: 'A CodePen embed',
          previewType: 'codepen',
        },
      },
    });

    const iframe = fragment.querySelector('iframe');
    expect(iframe).toBeTruthy();
    expect(iframe?.getAttribute('title')).toBe('CodePen demo');
    expect(iframe?.getAttribute('src')).toContain('/embed/preview');
    expect(iframe?.getAttribute('src')).toContain('default-tab=css%2Cresult');
    expect(fragment.querySelector('figcaption')?.textContent).toContain('A CodePen embed');
  });

  test('renders a non-CodePen url as-is', async () => {
    const fragment = await renderToFragment<Props>(EmbedBlock, {
      props: {
        block: {
          __typename: 'EmbedBlockRecord',
          id: '456',
          embedBlockTitle: 'Other embed',
          url: 'https://example.com/embed',
          caption: null,
          previewType: 'other',
        },
      },
    });

    const iframe = fragment.querySelector('iframe');
    expect(iframe?.getAttribute('src')).toBe('https://example.com/embed');
    expect(fragment.querySelector('figcaption')).toBeNull();
  });
});
