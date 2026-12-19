import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import i18n from '../i18n/index.js';
import { StatusLabel } from './StatusLabel.jsx';

describe('StatusLabel (T-3.1)', () => {
  it('shows nothing for an up-to-date open terminal', () => {
    const { container } = render(<StatusLabel status="Active" freshness="Verified" />);
    expect(container).toBeEmptyDOMElement();
  });

  it('says "May be outdated" in words, not only in colour (NFR-2.5)', () => {
    render(<StatusLabel status="Active" freshness="MayBeOutdated" />);
    expect(screen.getByText('May be outdated')).toHaveClass('status--outdated');
  });

  it('shows the closing date of a closed terminal', () => {
    render(<StatusLabel status="Closed" freshness="Verified" closedDate="2026-11-12" />);
    expect(screen.getByText('Closed since 12 Nov 2026')).toBeInTheDocument();
  });

  it('uses the Ethiopian calendar in Amharic', async () => {
    await i18n.changeLanguage('am');
    try {
      render(<StatusLabel status="Closed" closedDate="2026-11-12" />);
      expect(screen.getByText('ከኅዳር 3፣ 2019 ዓ.ም. ጀምሮ ተዘግቷል')).toBeInTheDocument();
    } finally {
      await i18n.changeLanguage('en');
    }
  });
});
