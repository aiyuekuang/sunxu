import React, { type ReactNode } from 'react';
import { FormField, FormSection, type FormFieldProps } from 'sunxu';

export type FormSchemaItem =
  | {
      id: string;
      type: 'field';
      props: Omit<FormFieldProps, 'children'>;
    }
  | {
      id: string;
      type: 'slot';
      content: ReactNode;
    };

export interface FormSchemaSection {
  id: string;
  title?: string;
  testID?: string;
  items: readonly FormSchemaItem[];
}

/**
 * Catalog-only example of a typed UI schema. Values, validation, permissions,
 * and submission remain owned by the host; complex controls use an explicit slot.
 */
export function FormSchemaView({ sections }: { sections: readonly FormSchemaSection[] }) {
  return (
    <>
      {sections.map((section) => (
        <FormSection key={section.id} title={section.title} testID={section.testID}>
          {section.items.map((item) =>
            item.type === 'field' ? (
              <FormField key={item.id} {...item.props} />
            ) : (
              <React.Fragment key={item.id}>{item.content}</React.Fragment>
            ),
          )}
        </FormSection>
      ))}
    </>
  );
}
