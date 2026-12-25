import { JSX } from 'react';
import {
  Field,
  ImageField,
  LinkField,
  Link as ContentSdkLink,
  NextImage as ContentSdkImage,
  Text as ContentSdkText,
} from '@sitecore-content-sdk/nextjs';
import { ComponentProps } from 'lib/component-props';
import {
  MazdaChild,
  MazdaEmptyHint,
  MazdaGql,
  MazdaQueryFields,
  mazdaChildren,
  useMazdaEditing,
  mazdaLink,
} from '../non-sitecore/mazdaShared';

type Tool = MazdaChild<{
  icon: MazdaGql<ImageField>;
  title: MazdaGql<Field<string>>;
  copy: MazdaGql<Field<string>>;
  link: MazdaGql<LinkField>;
}>;

type ToolsDatasource = {
  title: MazdaGql<Field<string>>;
  children?: { results: Tool[] };
};

export type MazdaOwnerToolsProps = ComponentProps & {
  fields: MazdaQueryFields<ToolsDatasource>;
};

/** "Owners Tools" band: an icon card per Mazda Owner Tool child; the link text is the card's CTA */
export const Default = (props: MazdaOwnerToolsProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const ds = props.fields?.data?.datasource;
  const editing = useMazdaEditing();

  if (!ds) return <MazdaEmptyHint name="Mazda Owner Tools" id={id} className={styles} />;

  const tools = mazdaChildren<Tool>(ds.children);

  return (
    <section className={`component mazda mazda-tools ${styles ?? ''}`} id={id}>
      <header className="mazda-tools__header">
        <ContentSdkText tag="h2" className="mazda-tools__heading" field={ds.title?.jsonValue} />
      </header>
      <div className="mazda-tools__grid">
        {tools.map((tool) => (
          <article key={tool.id} className="mazda-tool">
            <div className="mazda-tool__icon">
              <ContentSdkImage field={tool.icon?.jsonValue} />
            </div>
            <ContentSdkText tag="h3" className="mazda-tool__title" field={tool.title?.jsonValue} />
            <ContentSdkText tag="p" className="mazda-tool__copy" field={tool.copy?.jsonValue} />
            <ContentSdkLink
              field={mazdaLink(tool.link)}
              className="mazda-tool__cta"
              editable={editing}
            />
          </article>
        ))}
      </div>
    </section>
  );
};
