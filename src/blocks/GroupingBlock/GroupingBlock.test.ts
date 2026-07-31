import { renderToFragment } from '~/lib/renderer';
import { describe, expect, test } from 'vitest';
import GroupingBlock, { type Props } from './GroupingBlock.astro';

const TEXT_BLOCK_RECORD = 'TextBlockRecord' as const;
const GROUPING_ITEM_RECORD = 'GroupingItemRecord' as const;

export const items = [
  {
    __typename: GROUPING_ITEM_RECORD,
    id: 'item-1',
    groupingItemTitle: 'Partial A',
    sections: [{
      __typename: TEXT_BLOCK_RECORD,
      id: 'text-1',
      textBlockText: {
        blocks: [],
        inlineBlocks: [],
        links: [],
        value: {
          schema: 'dast',
          document: {
            type: 'root',
            children: [
              {
                type: 'paragraph',
                children: [
                  {
                    type: 'span',
                    value: 'This is a test',
                  },
                ],
              },
            ],
          },
        },
      },
    }],
  },
];

describe('GroupingBlock', () => {
  test('renders nested sections in a column grid', async () => {
    const fragment = await renderToFragment<Props>(GroupingBlock, {
      props: {
        block: {
          __typename: 'GroupingBlockRecord',
          id: 'ay-D0Z1ZTqWVszeV9ZqfJA',
          theme: 'none',
          accentPosition: 'none',
          amountOfColumns: 2,
          items,
        },
      },
    });

    expect(fragment.querySelector('.grouping-block')).toBeTruthy();
    expect(fragment.querySelector('.grouping-block-wrapper')).toBeTruthy();
    expect(fragment.querySelector('p')?.textContent).toBe('This is a test');
  });

  test('applies theme and accent classes', async () => {
    const fragment = await renderToFragment<Props>(GroupingBlock, {
      props: {
        block: {
          __typename: 'GroupingBlockRecord',
          id: 'ay-D0Z1ZTqWVszeV9ZqfJA',
          theme: 'pastel-yellow',
          accentPosition: 'left',
          amountOfColumns: 1,
          items,
        },
      },
    });

    const root = fragment.querySelector('.grouping-block');
    expect(root?.classList.contains('grouping-block--pastel-yellow')).toBe(true);
    expect(root?.classList.contains('grouping-block--with-theme')).toBe(true);
    expect(root?.classList.contains('grouping-block--with-accent')).toBe(true);
    expect(fragment.querySelector('.accent--left')).toBeTruthy();
  });
});
