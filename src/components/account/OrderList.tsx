import {List, ListItem} from '@astryxdesign/core/List';
import {Text} from '@astryxdesign/core/Text';
import {formatMoney} from '@/lib/money';
import {formatDate, statusLabels} from '@/lib/account';
import type {Order} from '@/lib/types';

export function OrderList({orders}: {orders: Order[]}) {
  return (
    <List hasDividers edge="flush">
      {orders.map((o) => {
        const count = o.items.reduce((n, i) => n + i.quantity, 0);
        return (
          <ListItem
            key={o.id}
            href={`/account/orders/${o.id}`}
            label={`${o.number} · ${formatDate(o.createdAt)}`}
            description={`${statusLabels[o.status] ?? o.status} · ${count} ${count === 1 ? 'piece' : 'pieces'}`}
            endContent={<Text>{formatMoney(o.total, o.currency)}</Text>}
          />
        );
      })}
    </List>
  );
}
