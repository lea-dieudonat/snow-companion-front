import { describe, it, expect, vi } from 'vitest';
import { mountSuspended } from '@nuxt/test-utils/runtime';
import ErrorState from '@/components/app/ErrorState.vue';

describe('AppErrorState', () => {
  it('affiche le titre et la description', async () => {
    const wrapper = await mountSuspended(ErrorState, {
      props: { title: 'Chargement impossible', description: 'Serveur injoignable' },
    });
    expect(wrapper.text()).toContain('Chargement impossible');
    expect(wrapper.text()).toContain('Serveur injoignable');
  });

  it('affiche « Réessayer » et émet retry quand le parent écoute @retry', async () => {
    const onRetry = vi.fn();
    const wrapper = await mountSuspended(ErrorState, { props: { onRetry } });
    const button = wrapper.findAll('button').find(b => b.text().includes('Réessayer'));
    expect(button).toBeDefined();
    await button!.trigger('click');
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('n\'affiche pas de bouton sans écouteur @retry', async () => {
    const wrapper = await mountSuspended(ErrorState);
    expect(wrapper.text()).not.toContain('Réessayer');
  });
});
