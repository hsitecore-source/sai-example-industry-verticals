import { Field, ImageField, LinkField, useSitecore } from '@sitecore-content-sdk/nextjs';

/** A field as returned by an integrated GraphQL ComponentQuery (`field(name: "X") { jsonValue }`) */
export type AstonMartinGql<T> = { jsonValue: T } | null | undefined;

/** A child item from `children { results { ... } }` in a ComponentQuery */
export type AstonMartinChild<T> = T & {
  id: string;
  template?: { name: string };
};

/** Props shape for renderings that use a ComponentQuery */
export type AstonMartinQueryFields<T> = {
  data?: { datasource?: (T & { id?: string }) | null };
};

export type AstonMartinLinkChild = AstonMartinChild<{ link: AstonMartinGql<LinkField> }>;

export type AstonMartinMenuLinkChild = AstonMartinChild<{
  link: AstonMartinGql<LinkField>;
  subtitle: AstonMartinGql<Field<string>>;
  image: AstonMartinGql<ImageField>;
  /** Plain values (no jsonValue) keep the header query inside the CM GraphQL cost limit */
  group: { value?: string } | null;
  description: { value?: string } | null;
}>;

export type AstonMartinMenuChild = AstonMartinChild<{
  title: AstonMartinGql<Field<string>>;
  utility: AstonMartinGql<Field<boolean>>;
  children?: { results: AstonMartinMenuLinkChild[] };
}>;

/** Editing state for the current page (Pages editor or Design Library) */
export const useAstonMartinEditing = (): boolean => {
  const { page } = useSitecore();
  return page.mode.isEditing;
};

/** Children of a ComponentQuery datasource, always an array */
export const astonMartinChildren = <T,>(value?: { results?: T[] | null } | null): T[] =>
  Array.isArray(value?.results) ? (value!.results as T[]).filter(Boolean) : [];

/** Checkbox values arrive as boolean (GraphQL jsonValue) or "1" (layout service) */
export const astonMartinChecked = (field?: Field<boolean | string> | null): boolean => {
  const v = field?.value;
  return v === true || v === '1' || v === 'true';
};

export const hasText = (field?: Field<string> | null): boolean => !!field?.value?.toString().trim();

/** Sitecore stores a cleared external link as "http://"; treat that as empty */
export const hasLink = (field?: LinkField | null): boolean => {
  const href = field?.value?.href?.trim();
  return !!href && href !== 'http://' && href !== 'https://';
};

export const hasImage = (field?: ImageField | null): boolean => !!field?.value?.src;

/** Empty-datasource hint shown only in the editor; renders nothing on the live site */
export const AstonMartinEmptyHint = ({
  name,
  id,
  className,
}: {
  name: string;
  id?: string;
  className?: string;
}) => {
  const editing = useAstonMartinEditing();
  if (!editing) return null;
  return (
    <div className={`component aston-martin am-empty ${className ?? ''}`} id={id}>
      <span className="is-empty-hint">{name}: choose or create a datasource</span>
    </div>
  );
};

/** A GraphQL link field, or an empty link so the SDK Link helper always gets a field */
export const astonMartinLink = (field?: AstonMartinGql<LinkField>): LinkField =>
  field?.jsonValue ?? { value: { href: '' } };
