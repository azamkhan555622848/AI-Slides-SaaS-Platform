import { applyThemeToSlideCode } from '../themeService';
import { defaultThemes } from '../themeService';
import { describe, it, expect } from 'vitest';

describe('applyThemeToSlideCode', () => {
  it('applies theme colors to slide HTML', () => {
    const html = "<div style='background: #FFF;'>Hello</div>";
    const themed = applyThemeToSlideCode(html, defaultThemes[0]);
    expect(themed).toContain('linear-gradient');
  });
});
