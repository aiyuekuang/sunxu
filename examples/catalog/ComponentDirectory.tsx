import { useState } from 'react';
import { ActionButton, EmptyState, SearchBar, SettingsRow, filterFieldComponents, formFieldComponents } from 'sunxu';
import catalog from '../../tooling/eslint-plugin-sunxu/component-catalog.json';

const layerLabels = { atomic: '原子组件', composite: '通用复合组件' } as const;
const schemaRegistries = { filterFieldComponents, formFieldComponents };
const pageSize = 12;
type ExamplePage = 'list' | 'form' | 'detail' | 'components' | 'visuals';

type CatalogEntry = {
  name: string;
  source: string;
  layer: keyof typeof layerLabels;
  summary: string;
  schema?: keyof typeof schemaRegistries;
  demo?: ExamplePage;
  pages?: readonly string[];
  features?: readonly string[];
};

const entries = (catalog as readonly CatalogEntry[]).map((entry) => {
  const layer = layerLabels[entry.layer];
  const registration = entry.schema ? Object.keys(schemaRegistries[entry.schema]).join(' ') : undefined;
  const keywords = [
    entry.name, entry.source, layer, entry.summary, entry.schema, registration,
    ...(entry.pages ?? []).map((page) => `@sunxu-page ${page}`),
    ...(entry.features ?? []).map((feature) => `@sunxu-use ${feature}`),
  ].join(' ').toLowerCase();
  return { ...entry, layer, keywords };
});

export function ComponentDirectory({ onNavigate }: { onNavigate: (page: ExamplePage) => void }) {
  const [search, setSearch] = useState('');
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const words = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = words.length ? entries.filter((entry) => words.every((word) => entry.keywords.includes(word))) : [];

  return (
    <>
      <SearchBar
        value={search}
        onChangeText={(value) => {
          setSearch(value);
          setVisibleCount(pageSize);
        }}
        placeholder="搜索组件、场景或注册项"
        accessibilityLabel="搜索组件目录"
        autoCapitalize="none"
        autoCorrect={false}
      />
      {matches.slice(0, visibleCount).map(({ name, source, layer, summary, schema, demo }) => (
        <SettingsRow
          key={name}
          icon="view-list-outline"
          label={name}
          description={`${schema ?? layer} · ${summary}`}
          value={source}
          accessibilityHint={demo && demo !== 'components' ? '打开该组件的示例所在页面' : undefined}
          onPress={demo && demo !== 'components' ? () => onNavigate(demo) : undefined}
        />
      ))}
      {visibleCount < matches.length ? (
        <ActionButton variant="text" onPress={() => setVisibleCount((count) => count + pageSize)}>
          显示更多组件
        </ActionButton>
      ) : null}
      {words.length > 0 && matches.length === 0 ? <EmptyState variant="inline" title="没有匹配的组件" /> : null}
    </>
  );
}
