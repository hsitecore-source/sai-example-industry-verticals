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
  AstonMartinChild,
  AstonMartinEmptyHint,
  AstonMartinGql,
  AstonMartinQueryFields,
  astonMartinChildren,
  useAstonMartinEditing,
  astonMartinLink,
} from '../non-sitecore/astonMartinShared';

type Tool = AstonMartinChild<{
  icon: AstonMartinGql<ImageField>;
  title: AstonMartinGql<Field<string>>;
  copy: AstonMartinGql<Field<string>>;
  link: AstonMartinGql<LinkField>;
}>;

type ToolsDatasource = {
  title: AstonMartinGql<Field<string>>;
  children?: { results: Tool[] };
};

export type AstonMartinOwnerToolsProps = ComponentProps & {
  fields: AstonMartinQueryFields<ToolsDatasource>;
};

/** "Owners Tools" band: an icon card per Aston Martin Owner Tool child; the link text is the card's CTA */
export const Default = (props: AstonMartinOwnerToolsProps): JSX.Element => {
  const { styles, RenderingIdentifier: id } = props.params;
  const ds = props.fields?.data?.datasource;
  const editing = useAstonMartinEditing();

  if (!ds)
    return <AstonMartinEmptyHint name="Aston Martin Owner Tools" id={id} className={styles} />;

  const tools = astonMartinChildren<Tool>(ds.children);

  return (
    <section className={`component aston-martin am-tools ${styles ?? ''}`} id={id}>
      <header className="am-tools__header">
        <ContentSdkText tag="h2" className="am-tools__heading" field={ds.title?.jsonValue} />
      </header>
      <div className="am-tools__grid">
        {tools.map((tool) => (
          <article key={tool.id} className="am-tool">
            <div className="am-tool__icon">
              <ContentSdkImage field={tool.icon?.jsonValue} />
            </div>
            <ContentSdkText tag="h3" className="am-tool__title" field={tool.title?.jsonValue} />
            <ContentSdkText tag="p" className="am-tool__copy" field={tool.copy?.jsonValue} />
            <ContentSdkLink
              field={astonMartinLink(tool.link)}
              className="am-tool__cta"
              editable={editing}
            />
          </article>
        ))}
      </div>
    </section>
  );
};
