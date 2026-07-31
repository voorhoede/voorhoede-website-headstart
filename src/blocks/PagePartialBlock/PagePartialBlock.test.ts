import { renderToFragment } from '~/lib/renderer';
import { describe, expect, test, vi } from 'vitest';
import PagePartialBlock, { type Props as PagePartialBlockProps } from './PagePartialBlock.astro';

vi.mock('../../lib/content', () => ({
  getEntry: async () => ({
    id: 'partial-1',
    data: {
      __typename: 'PagePartialRecord',
      id: 'partial-1',
      title: 'Partial',
      blocks: [
        {
          __typename: 'TextBlockRecord',
          id: 'text-1',
          text: {
            value: {
              schema: 'dast',
              document: {
                type: 'root',
                children: [
                  {
                    type: 'paragraph',
                    children: [{ type: 'span', value: 'Hello from partial' }],
                  },
                ],
              },
            },
            blocks: [],
            links: [],
            inlineBlocks: [],
          },
        },
      ],
    },
    subscription: { variables: { id: 'partial-1', locale: 'en' } },
  }),
}));

describe('PagePartialBlock', () => {
  test('nests Blocks.astro with page partial blocks', async () => {
    const fragment = await renderToFragment<PagePartialBlockProps>(PagePartialBlock, {
      props: {
        block: {
          __typename: 'PagePartialBlockRecord',
          id: 'page-partial-block-1',
          layout: 'default',
          theme: 'none',
          item: { id: 'partial-1' },
        },
      },
    });

    expect(fragment.textContent).toContain('Hello from partial');
  });
});
