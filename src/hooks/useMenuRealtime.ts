import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type {
  RealtimeChannel,
  RealtimePostgresChangesPayload,
} from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import type { MenuItem } from '../types/catalog';

export const MENU_ITEMS_QUERY_KEY = ['menu_items'] as const;
export const CATEGORIES_QUERY_KEY = ['categories'] as const;

type RealtimeMenuRow = Partial<MenuItem> & {
  id?: string | number;
  is_available?: boolean;
};

const MENU_CHANNEL_NAME = 'live-menu-items';
const CATEGORIES_CHANNEL_NAME = 'live-categories';
const MAX_RECONNECT_DELAY_MS = 15_000;
const BASE_RECONNECT_DELAY_MS = 1_000;
const INVALIDATE_DEBOUNCE_MS = 120;

function compareIdsAsc(a: string | number, b: string | number): number {
  const numA = Number(a);
  const numB = Number(b);
  if (Number.isFinite(numA) && Number.isFinite(numB)) {
    return numA - numB;
  }
  return String(a).localeCompare(String(b));
}

function applyRealtimeItemChange(
  previous: MenuItem[] | undefined,
  payload: RealtimePostgresChangesPayload<RealtimeMenuRow>
): MenuItem[] | undefined {
  if (!previous) return previous;

  const eventType = payload.eventType;

  if (eventType === 'DELETE') {
    const deletedId = payload.old?.id;
    if (deletedId === undefined || deletedId === null) return previous;
    return previous.filter((item) => String(item.id) !== String(deletedId));
  }

  const nextRow = payload.new;
  if (!nextRow || nextRow.id === undefined || nextRow.id === null) {
    return previous;
  }

  const targetId = String(nextRow.id);

  // If marked unavailable, remove immediately from the customer display
  if (nextRow.is_available === false) {
    return previous.filter((item) => String(item.id) !== targetId);
  }

  const normalizedItem: MenuItem = {
    id: nextRow.id,
    name: nextRow.name ?? '',
    description: nextRow.description ?? null,
    price: nextRow.price ?? 0,
    category: nextRow.category ?? null,
    image_url: nextRow.image_url ?? null,
  };

  const exists = previous.some((item) => String(item.id) === targetId);
  const updated = exists
    ? previous.map((item) =>
        String(item.id) === targetId ? { ...item, ...normalizedItem } : item
      )
    : [...previous, normalizedItem];

  return updated.sort((a, b) => compareIdsAsc(a.id, b.id));
}

/**
 * Maintains singleton Supabase Realtime subscriptions for `menu_items` (and
 * optionally `categories` when that table exists), keeps the TanStack Query
 * cache immediately synchronized, reconnects with exponential backoff on drops,
 * and refreshes data whenever the customer returns to the browser tab.
 */
export function useMenuRealtime() {
  const queryClient = useQueryClient();

  useEffect(() => {
    let disposed = false;
    let menuChannel: RealtimeChannel | null = null;
    let categoriesChannel: RealtimeChannel | null = null;
    let reconnectTimer: number | null = null;
    let invalidateTimer: number | null = null;
    let reconnectAttempt = 0;
    let hasSubscribedOnce = false;
    let isReconnecting = false;

    const clearReconnectTimer = () => {
      if (reconnectTimer !== null) {
        window.clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    };

    const clearInvalidateTimer = () => {
      if (invalidateTimer !== null) {
        window.clearTimeout(invalidateTimer);
        invalidateTimer = null;
      }
    };

    const scheduleMenuInvalidate = () => {
      clearInvalidateTimer();
      invalidateTimer = window.setTimeout(() => {
        invalidateTimer = null;
        if (!disposed) {
          void queryClient.invalidateQueries({
            queryKey: MENU_ITEMS_QUERY_KEY,
            refetchType: 'active',
          });
        }
      }, INVALIDATE_DEBOUNCE_MS);
    };

    const removeMenuChannel = async () => {
      if (menuChannel) {
        const channelToRemove = menuChannel;
        menuChannel = null;
        try {
          await supabase.removeChannel(channelToRemove);
        } catch {
          // Ignore cleanup errors during teardown/reconnect
        }
      }
    };

    const removeCategoriesChannel = async () => {
      if (categoriesChannel) {
        const channelToRemove = categoriesChannel;
        categoriesChannel = null;
        try {
          await supabase.removeChannel(channelToRemove);
        } catch {
          // Ignore cleanup errors during teardown/reconnect
        }
      }
    };

    const scheduleReconnect = () => {
      if (disposed || reconnectTimer !== null) return;
      const delay = Math.min(
        BASE_RECONNECT_DELAY_MS * Math.pow(2, reconnectAttempt),
        MAX_RECONNECT_DELAY_MS
      );
      reconnectAttempt += 1;
      reconnectTimer = window.setTimeout(() => {
        reconnectTimer = null;
        if (!disposed) {
          void connectMenuChannel(true);
        }
      }, delay);
    };

    const connectMenuChannel = async (forceRecreate = false) => {
      if (disposed || isReconnecting) return;

      // Prevent duplicate subscriptions if already subscribed/joining
      if (menuChannel && !forceRecreate) {
        const state = menuChannel.state;
        if (state === 'joined' || state === 'joining') {
          return;
        }
      }

      isReconnecting = true;
      try {
        await removeMenuChannel();
        if (disposed) return;

        // Also remove any lingering channel registered under the same topic name
        const existing = supabase
          .getChannels()
          .find((ch) => ch.topic === `realtime:${MENU_CHANNEL_NAME}`);
        if (existing) {
          await supabase.removeChannel(existing);
        }
        if (disposed) return;

        const channel = supabase
          .channel(MENU_CHANNEL_NAME)
          .on<RealtimeMenuRow>(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'menu_items' },
            (payload) => {
              if (disposed) return;
              console.info('[Realtime] menu_items event:', payload.eventType, payload);
              // Instant cache update for zero-latency UI reflection
              queryClient.setQueryData<MenuItem[]>(MENU_ITEMS_QUERY_KEY, (prev) =>
                applyRealtimeItemChange(prev, payload)
              );
              // Authoritative active refetch to stay strictly in sync with DB
              scheduleMenuInvalidate();
            }
          );

        // Assign before subscribe so synchronous status callbacks recognize this active channel
        menuChannel = channel;

        channel.subscribe((status, err) => {
          if (disposed || menuChannel !== channel) return;
          console.info('[Realtime] menu_items status:', status, err?.message ?? '');

          if (status === 'SUBSCRIBED') {
            reconnectAttempt = 0;
            clearReconnectTimer();
            if (hasSubscribedOnce) {
              // Catch up on any events missed while disconnected
              void queryClient.invalidateQueries({
                queryKey: MENU_ITEMS_QUERY_KEY,
                refetchType: 'active',
              });
            }
            hasSubscribedOnce = true;
          } else if (
            status === 'CHANNEL_ERROR' ||
            status === 'TIMED_OUT' ||
            status === 'CLOSED'
          ) {
            scheduleReconnect();
          }
        });
      } finally {
        isReconnecting = false;
      }
    };

    const connectCategoriesChannelIfExists = async () => {
      if (disposed || categoriesChannel) return;

      try {
        // Lightweight probe so we never fail or disrupt menu_items if categories table is absent
        const { error } = await supabase
          .schema('public')
          .from('categories')
          .select('id')
          .limit(0);

        if (error || disposed) {
          return;
        }

        const existing = supabase
          .getChannels()
          .find((ch) => ch.topic === `realtime:${CATEGORIES_CHANNEL_NAME}`);
        if (existing) {
          await supabase.removeChannel(existing);
        }
        if (disposed) return;

        categoriesChannel = supabase
          .channel(CATEGORIES_CHANNEL_NAME)
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'categories' },
            () => {
              if (disposed) return;
              void queryClient.invalidateQueries({ queryKey: CATEGORIES_QUERY_KEY });
              scheduleMenuInvalidate();
            }
          )
          .subscribe();
      } catch {
        // Optional table unavailable — silently skip
      }
    };

    const handleReturnToTab = () => {
      if (disposed) return;
      if (document.visibilityState === 'visible') {
        void queryClient.invalidateQueries({ queryKey: MENU_ITEMS_QUERY_KEY });
        if (!menuChannel || menuChannel.state !== 'joined') {
          reconnectAttempt = 0;
          void connectMenuChannel(true);
        }
      }
    };

    const handleWindowOnline = () => {
      if (disposed) return;
      reconnectAttempt = 0;
      clearReconnectTimer();
      void connectMenuChannel(true);
      void queryClient.invalidateQueries({ queryKey: MENU_ITEMS_QUERY_KEY });
    };

    const handleWindowFocus = () => {
      if (disposed) return;
      void queryClient.invalidateQueries({ queryKey: MENU_ITEMS_QUERY_KEY });
    };

    void connectMenuChannel();
    void connectCategoriesChannelIfExists();

    document.addEventListener('visibilitychange', handleReturnToTab);
    window.addEventListener('focus', handleWindowFocus);
    window.addEventListener('online', handleWindowOnline);

    return () => {
      disposed = true;
      clearReconnectTimer();
      clearInvalidateTimer();
      document.removeEventListener('visibilitychange', handleReturnToTab);
      window.removeEventListener('focus', handleWindowFocus);
      window.removeEventListener('online', handleWindowOnline);
      void removeMenuChannel();
      void removeCategoriesChannel();
    };
  }, [queryClient]);
}
