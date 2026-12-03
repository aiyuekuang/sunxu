import React, { type ComponentProps } from 'react';
import { FormField, FormSection, type FormFieldProps } from 'sunxu';

export type FormSchemaComponents = Readonly<Record<string, React.ComponentType<any>>>;

export type FormSchemaCustomItem<Components extends FormSchemaComponents> = {
  [Name in keyof Components & string]: {
    id: string;
    type: 'custom';
    component: Name;
    props: ComponentProps<Components[Name]>;
  };
}[keyof Components & string];

export type FormSchemaItem<Components extends FormSchemaComponents> =
  | {
      id: string;
      type: 'field';
      props: Omit<FormFieldProps, 'children'>;
    }
  | FormSchemaCustomItem<Components>;

export interface FormSchemaSection<Components extends FormSchemaComponents> {
  id: string;
  title?: string;
  testID?: string;
  items: readonly FormSchemaItem<Components>[];
}

/**
 * Catalog-only example of a typed UI schema. Values, validation, permissions,
 * and submission remain owned by the host; complex controls resolve through a
 * host-provided, typed component registry.
 */
export function FormSchemaView<Components extends FormSchemaComponents>({
  sections,
  components,
}: {
  sections: readonly FormSchemaSection<Components>[];
  components: Components;
}) {
  return (
    <>
      {sections.map((section) => (
        <FormSection key={section.id} title={section.title} testID={section.testID}>
          {section.items.map((item) =>
            item.type === 'field' ? (
              <FormField key={item.id} {...item.props} />
            ) : (
              React.createElement(components[item.component], { key: item.id, ...item.props })
            ),
          )}
        </FormSection>
      ))}
    </>
  );
}
