import {
  BracketsSquare,
  Graph,
  GridFour,
  Hash,
  LinkSimple,
  Tag,
  TextAa,
  TreeStructure,
} from '@phosphor-icons/react';

export default function TopicIcon({ tag, size = 14, className = '' }) {
  const normalized = String(tag || '')
    .trim()
    .toLowerCase();

  switch (normalized) {
    case 'array':
    case 'arrays':
      return (
        <BracketsSquare
          size={size}
          weight="duotone"
          aria-hidden="true"
          className={className}
        />
      );
    case 'linkedlist':
    case 'linked list':
      return (
        <LinkSimple
          size={size}
          weight="duotone"
          aria-hidden="true"
          className={className}
        />
      );
    case 'graph':
    case 'graphs':
      return (
        <Graph
          size={size}
          weight="duotone"
          aria-hidden="true"
          className={className}
        />
      );
    case 'dp':
    case 'dynamic programming':
      return (
        <GridFour
          size={size}
          weight="duotone"
          aria-hidden="true"
          className={className}
        />
      );
    case 'tree':
    case 'binary tree':
      return (
        <TreeStructure
          size={size}
          weight="duotone"
          aria-hidden="true"
          className={className}
        />
      );
    case 'string':
    case 'strings':
      return (
        <TextAa
          size={size}
          weight="duotone"
          aria-hidden="true"
          className={className}
        />
      );
    case 'hashmap':
    case 'hash table':
      return (
        <Hash
          size={size}
          weight="duotone"
          aria-hidden="true"
          className={className}
        />
      );
    default:
      return (
        <Tag
          size={size}
          weight="duotone"
          aria-hidden="true"
          className={className}
        />
      );
  }
}
