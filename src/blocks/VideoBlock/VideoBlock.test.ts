import { renderToFragment } from '~/lib/renderer';
import { describe, expect, test } from 'vitest';
import VideoBlock, { type Props } from './VideoBlock.astro';

describe('VideoBlock', () => {
  test('renders a video block with a simple video', async () => {
    const fragment = await renderToFragment<Props>(VideoBlock, {
      props: {
        block: {
          __typename: 'VideoBlockRecord',
          id: '123',
          videoBlockTitle: 'A test video',
          autoplay: false,
          mute: false,
          loop: false,
          videoAsset: {
            width: 640,
            height: 360,
            alt: null,
            title: null,
            video: {
              muxAssetId: '123',
              muxPlaybackId: '123',
              width: 640,
              height: 360,
              blurUpThumb: null,
              streamingUrl: 'https://example.com/',
              thumbnailUrl: 'https://example.com/',
              duration: null,
              framerate: null,
              mp4Url: null,
              title: null,
            }
          },
          tracks: []
        }
      }
    });

    expect(fragment.querySelector('figure')).toBeTruthy();
    expect(fragment.querySelector('figcaption')).toBeTruthy();
    expect(fragment.querySelector('video')).toBeTruthy();
  });

  test('renders a video block with subtitle tracks', async () => {
    const fragment = await renderToFragment<Props>(VideoBlock, {
      props: {
        block: {
          __typename: 'VideoBlockRecord',
          id: '123',
          videoBlockTitle: 'A test video',
          autoplay: false,
          mute: false,
          loop: false,
          videoAsset: {
            width: 640,
            height: 360,
            alt: null,
            title: null,
            video: {
              muxAssetId: '123',
              muxPlaybackId: '123',
              width: 640,
              height: 360,
              blurUpThumb: null,
              streamingUrl: 'https://example.com/',
              thumbnailUrl: 'https://example.com/',
              duration: null,
              framerate: null,
              mp4Url: null,
              title: null,
            }
          },
          tracks: [{
            title: null,
            locale: 'en',
            kind: 'mp4',
            file: {
              url: 'https://example.com/'
            }
          }]
        }
      }
    });

    expect(fragment.querySelector('figure')).toBeTruthy();
    expect(fragment.querySelector('figcaption')).toBeTruthy();
    expect(fragment.querySelector('video')).toBeTruthy();
    expect(fragment.querySelector('track[srclang="en"]')).toBeTruthy();
  });
});
