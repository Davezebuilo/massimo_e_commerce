import {Stack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {site} from '@/config/site';

// Placeholder until the landing page is built.
export default function Home() {
  return (
    <Stack gap={4} padding={10}>
      <Text type="label" color="secondary">NEW SEASON</Text>
      <Heading level={1} type="display-1">{site.name}</Heading>
      <Text type="large" color="secondary">{site.description}</Text>
      <Stack direction="horizontal" gap={2}>
        <Button label="Shop clothing" variant="primary" href="/clothing" />
        <Button label="Shop jewelry" href="/jewelry" />
      </Stack>
    </Stack>
  );
}
