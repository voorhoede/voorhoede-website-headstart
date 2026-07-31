import { renderToFragment } from '~/lib/renderer';
import { describe, expect, test } from 'vitest';
import ImageBlock, { type Props } from './ImageBlock.astro';

describe('ImageBlock', () => {
  test('renders the image with the correct source, alt text, and loading attribute', async () => {
    const fragment = await renderToFragment<Props>(ImageBlock, {
      props: {
        block: {
          __typename: 'ImageBlockRecord',
          id: '123',
          caption: null,
          captionPosition: 'bottom',
          fullWidth: false,
          image: {
            url: 'https://example.com/test.jpg',
            alt: 'A test image',
            title: null,
            author: null,
            height: 150,
            width: 150,
            responsiveImage: null
          }
        }
      },
    });

    const img = fragment.querySelector('img');
    expect(img).toBeTruthy();
    expect(img?.src).toContain('https://example.com/test.jpg');
    expect(img?.alt).toBe('A test image');
    expect(img?.getAttribute('loading')).toBe('eager');
  });

  test('renders the correct width and height', async () => {
    const fragment = await renderToFragment<Props>(ImageBlock, {
      props: {
        block: {
          __typename: 'ImageBlockRecord',
          id: '123',
          caption: null,
          captionPosition: 'bottom',
          fullWidth: false,
          image: {
            url: 'https://example.com/test.jpg',
            alt: 'A test image',
            title: null,
            author: null,
            height: 150,
            width: 150,
            responsiveImage: null
          }
        }
      },
    });

    const img = fragment.querySelector('img');
    expect(img?.width).toBe(150);
    expect(img?.height).toBe(150);
  });

  test('renders with a figcaption when caption is provided', async () => {
    const fragment = await renderToFragment<Props>(ImageBlock, {
      props: {
        block: {
          __typename: 'ImageBlockRecord',
          id: '123',
          caption: 'See the test image',
          captionPosition: 'bottom',
          fullWidth: false,
          image: {
            url: 'https://example.com/test.jpg',
            alt: 'A test image',
            title: null,
            author: null,
            height: 150,
            width: 150,
            responsiveImage: null
          }
        }
      },
    });

    expect(fragment.querySelector('figcaption')).toBeTruthy();
    expect(fragment.querySelector('figcaption')?.textContent).toContain('See the test image');
  });

  test('falls back to image title for caption', async () => {
    const fragment = await renderToFragment<Props>(ImageBlock, {
      props: {
        block: {
          __typename: 'ImageBlockRecord',
          id: '123',
          caption: null,
          captionPosition: 'bottom',
          fullWidth: false,
          image: {
            url: 'https://example.com/test.jpg',
            alt: 'A test image',
            title: 'See the test image',
            author: null,
            height: 150,
            width: 150,
            responsiveImage: null
          }
        }
      },
    });

    expect(fragment.querySelector('figcaption')).toBeTruthy();
    expect(fragment.querySelector('figcaption')?.textContent).toContain('See the test image');
  });

  test('does not render figcaption when no caption or title is provided', async () => {
    const fragment = await renderToFragment<Props>(ImageBlock, {
      props: {
        block: {
          __typename: 'ImageBlockRecord',
          id: '123',
          caption: null,
          captionPosition: 'bottom',
          fullWidth: false,
          image: {
            url: 'https://example.com/test.jpg',
            alt: 'A test image',
            title: null,
            author: null,
            height: 150,
            width: 150,
            responsiveImage: null
          }
        }
      },
    });

    expect(fragment.querySelector('figcaption')).toBeNull();
  });

  test('renders responsive image with correct base64 background', async () => {
    const fragment = await renderToFragment<Props>(ImageBlock, {
      props: {
        block: {
          __typename: 'ImageBlockRecord',
          id: '123',
          caption: null,
          captionPosition: 'bottom',
          fullWidth: false,
          image: {
            url: 'https://example.com/test.jpg',
            alt: 'A responsive test image',
            title: null,
            author: null,
            height: 150,
            width: 150,
            responsiveImage: {
              base64: 'data:image/jpeg;base64,...'
            }
          }
        }
      },
    });

    const img = fragment.querySelector('img');
    expect(img?.width).toBe(150);
    expect(img?.height).toBe(150);
    expect(img?.style.backgroundImage).toContain('base64');
  });
});
