import { render } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { Icon } from '../src/components/Icon';
import { FIELD_COLOR } from '../src/lib/tokens';

describe('scaffold smoke', () => {
  it('renders a Material icon as a decorative svg', () => {
    const { container } = render(<Icon name="home" />);
    const svg = container.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.querySelector('path')).not.toBeNull();
  });

  it('exposes the field colours', () => {
    expect(FIELD_COLOR.PQC).toBe('#A779E9');
  });
});
