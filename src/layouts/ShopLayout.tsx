import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import { getShopRouteMeta } from '../config/shopRoutes';
import { PageMetaProvider, usePageMeta } from '../context/PageMetaContext';

function ShopLayoutInner() {
  const location = useLocation();
  const { overrides, clearPageMeta } = usePageMeta();
  const routeMeta = getShopRouteMeta(location.pathname);

  useEffect(() => {
    clearPageMeta();
  }, [location.pathname, clearPageMeta]);

  const title = overrides.title ?? routeMeta.title;
  const subtitle = overrides.subtitle ?? routeMeta.subtitle;
  const wide = overrides.wide ?? routeMeta.wide;

  return (
    <AppLayout page={routeMeta.page} title={title} subtitle={subtitle} wide={wide}>
      <div key={location.pathname}>
        <Outlet />
      </div>
    </AppLayout>
  );
}

export default function ShopLayout() {
  return (
    <PageMetaProvider>
      <ShopLayoutInner />
    </PageMetaProvider>
  );
}
