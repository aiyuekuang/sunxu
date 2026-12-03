import { createElement, type ComponentProps, type ComponentType } from 'react';
import { AttachmentField } from './AttachmentField';
import { CheckboxField } from './CheckboxField';
import { ChipSelectField, type ChipSelectFieldProps } from './ChipSelectField';
import { DatePickerField } from './DatePickerField';
import { EntityPickerField, type EntityPickerFieldProps } from './EntityPickerField';
import { FormField, FormSwitch } from './FormField';
import { FormSection } from './FormPage';
import { MultiEntityPickerField, type MultiEntityPickerFieldProps } from './MultiEntityPickerField';
import { PickerField } from './PickerField';
import { QuickNumInput } from './QuickNumInput';
import { TreePickerField } from './TreePickerField';

type MultiSelectProps = Omit<Extract<ChipSelectFieldProps, { multiple: true }>, 'multiple'>;

function FormMultiSelect(props: MultiSelectProps) {
  return <ChipSelectField {...props} multiple />;
}

/** Standard schema keys and the Sunxu components that implement them. */
export const formFieldComponents = Object.freeze({
  text: FormField,
  number: QuickNumInput,
  date: DatePickerField,
  select: PickerField,
  multiSelect: FormMultiSelect,
  checkbox: CheckboxField,
  switch: FormSwitch,
  tree: TreePickerField,
  entity: EntityPickerField,
  multiEntity: MultiEntityPickerField,
  attachment: AttachmentField,
});

export type FormSchemaComponents = Readonly<Record<string, ComponentType<never>>>;
type NoCustomComponents = Record<never, never>;
type DefaultEntities = Record<string, unknown>;
type BuiltInFieldType = Exclude<keyof typeof formFieldComponents, 'entity' | 'multiEntity'>;

type BuiltInFormItem = {
  [Type in BuiltInFieldType]: {
    id: string;
    type: Type;
    props: ComponentProps<(typeof formFieldComponents)[Type]>;
  };
}[BuiltInFieldType];

/** Each entity field ID can have its own candidate and callback type. */
type EntityFormItem<Entities extends object> = {
  [Id in Extract<keyof Entities, string>]:
    | { id: Id; type: 'entity'; props: EntityPickerFieldProps<Entities[Id]> }
    | { id: Id; type: 'multiEntity'; props: MultiEntityPickerFieldProps<Entities[Id]> };
}[Extract<keyof Entities, string>];

export type FormSchemaCustomItem<Components extends FormSchemaComponents> = {
  [Name in Extract<keyof Components, string>]: Components[Name] extends ComponentType<infer Props extends object>
    ? { id: string; type: 'custom'; component: Name; props: Props }
    : never;
}[Extract<keyof Components, string>];

export type FormSchemaItem<
  Components extends FormSchemaComponents = NoCustomComponents,
  Entities extends object = DefaultEntities,
> = BuiltInFormItem | EntityFormItem<Entities> | FormSchemaCustomItem<Components>;

export interface FormSchemaSection<
  Components extends FormSchemaComponents = NoCustomComponents,
  Entities extends object = DefaultEntities,
> {
  id: string;
  title?: string;
  testID?: string;
  items: readonly FormSchemaItem<Components, Entities>[];
}

export type FormSchemaViewProps<
  Components extends FormSchemaComponents = NoCustomComponents,
  Entities extends object = DefaultEntities,
> =
  | {
      sections: readonly FormSchemaSection<NoCustomComponents, Entities>[];
      components?: Components;
    }
  | {
      sections: readonly FormSchemaSection<NoInfer<Components>, Entities>[];
      components: Components;
    };

/** Renders field order and grouping. State, candidate data and submission belong to the host. */
export function FormSchemaView<
  Components extends FormSchemaComponents = NoCustomComponents,
  Entities extends object = DefaultEntities,
>({ sections, components }: FormSchemaViewProps<Components, Entities>) {
  return (
    <>
      {sections.map((section) => (
        <FormSection key={section.id} title={section.title} testID={section.testID}>
          {section.items.map((item) => {
            const key = item.type === 'custom' ? item.component : item.type;
            const registry: FormSchemaComponents | undefined =
              item.type === 'custom' ? components : formFieldComponents;
            if (!registry || !Object.prototype.hasOwnProperty.call(registry, key)) {
              throw new Error(`[Sunxu FormSchemaView] Field "${item.id}" uses an unregistered component "${key}".`);
            }
            // The public schema ties each field to its own props before this dynamic lookup.
            const Renderer = registry[key] as ComponentType<object>;
            return createElement(Renderer, { ...item.props, key: item.id });
          })}
        </FormSection>
      ))}
    </>
  );
}
