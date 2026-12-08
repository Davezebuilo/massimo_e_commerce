'use client';

import {useState} from 'react';
import {useRouter, useSearchParams} from 'next/navigation';
import {HStack, StackItem} from '@astryxdesign/core/Stack';
import {TextInput} from '@astryxdesign/core/TextInput';
import {Button} from '@astryxdesign/core/Button';

export function SearchBox() {
  const router = useRouter();
  const current = useSearchParams().get('q') ?? '';
  const [query, setQuery] = useState(current);
  // A new search starts without the previous search's filters.
  const submit = () => router.push(query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : '/search');

  return (
    <HStack gap={2} align="end">
      <StackItem size="fill">
        <TextInput
          label="Search"
          isLabelHidden
          type="search"
          startIcon="search"
          placeholder="Search dresses, gold rings, hoops…"
          value={query}
          onChange={setQuery}
          onEnter={submit}
          enterKeyHint="search"
          hasAutoFocus={!current}
          hasClear
        />
      </StackItem>
      <Button label="Search" variant="primary" onClick={submit} />
    </HStack>
  );
}
