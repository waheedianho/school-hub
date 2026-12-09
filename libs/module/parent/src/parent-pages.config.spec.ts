import { PARENT_PAGES, getParentPage } from './parent-pages.config';
import { PARENT_SIDEBAR_SECTIONS } from './parent-sidebar.config';
import { parentRoutes } from './parent.routes';

describe('Parent Pages & Routes Configuration', () => {
  it('should define unique paths, labels, icons, and descriptions for all parent pages', () => {
    const paths = PARENT_PAGES.map((p) => p.path);
    expect(new Set(paths).size).toBe(paths.length);

    for (const page of PARENT_PAGES) {
      expect(page.path).toBeTruthy();
      expect(page.label).toBeTruthy();
      expect(page.icon).toBeTruthy();
      expect(page.description).toBeTruthy();
    }
  });

  it('should look up pages via getParentPage', () => {
    expect(getParentPage('dashboard')?.label).toBe('Dashboard');
    expect(getParentPage('consents')?.label).toBe('Consents & Safeguarding');
    expect(getParentPage('non-existent')).toBeUndefined();
  });

  it('should align sidebar items and routes for every page', () => {
    const layoutRoute = parentRoutes[0];
    const registeredPaths = layoutRoute.children?.map((r) => r.path) ?? [];

    expect(PARENT_SIDEBAR_SECTIONS[0].items.length).toBe(PARENT_PAGES.length);
    for (const page of PARENT_PAGES) {
      expect(registeredPaths).toContain(page.path);
    }
  });
});
