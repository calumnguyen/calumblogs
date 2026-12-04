'use client';

import React from 'react';
import { useAccount } from '@/components/account/account-provider';
import { AuthorHeading, AuthorShell } from './author-shell';
import { InboxPanel, useInbox } from './inbox-panel';

export function InboxRoom(): React.JSX.Element {
  const { notify } = useAccount();
  const inbox = useInbox(notify);
  const unread = inbox.messages.filter((m) => !m.read && !m.archived).length;
  return (
    <AuthorShell section="inbox" unread={unread}>
      <AuthorHeading title="Inbox" />
      <InboxPanel inbox={inbox} />
    </AuthorShell>
  );
}
