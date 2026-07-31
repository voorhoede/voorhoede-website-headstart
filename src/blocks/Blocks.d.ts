import type {
  ActionBlockFragment,
  BlogListBlockFragment,
  CodeBlockFragment,
  EmbedBlockFragment,
  EventsListBlockFragment,
  GalleryBlockFragment,
  GlossaryListBlockFragment,
  GroupingBlockFragment,
  IconBlockFragment,
  ImageBlockFragment,
  ImageGridBlockFragment,
  LocationsListBlockFragment,
  LogoGridBlockFragment,
  PageHeaderBlockFragment,
  PageListBlockFragment,
  PagePartialBlockFragment,
  ReachOutBlockFragment,
  TeamGalleryBlockFragment,
  TestimonialBlockFragment,
  TextBlockFragment,
  TextImageBlockFragment,
  VariableBlockFragment,
  VideoBlockFragment,
  VideoEmbedBlockFragment,
} from '~/lib/datocms/types';
import type { BackgroundColorValue } from '~/lib/styling';

export type AnyBlock = Omit<
  (
    | ActionBlockFragment
    | BlogListBlockFragment
    | CodeBlockFragment
    | EmbedBlockFragment
    | EventsListBlockFragment
    | GalleryBlockFragment
    | GlossaryListBlockFragment
    | GroupingBlockFragment
    | IconBlockFragment
    | ImageBlockFragment
    | ImageGridBlockFragment
    | LocationsListBlockFragment
    | LogoGridBlockFragment
    | PageHeaderBlockFragment
    | PageListBlockFragment
    | PagePartialBlockFragment
    | ReachOutBlockFragment
    | TeamGalleryBlockFragment
    | TestimonialBlockFragment
    | TextBlockFragment
    | TextImageBlockFragment
    | VariableBlockFragment
    | VideoBlockFragment
    | VideoEmbedBlockFragment
  ),
  '__typename' // Allow for any __typename so that missing blocks can be reported on.
> & {
  __typename: string;
  backgroundColor?: BackgroundColorValue | null;
};
