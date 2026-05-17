import type { AppPage } from '../components/AppLayout';

export interface ShopRouteMeta {
  page: AppPage;
  title: string;
  subtitle?: string;
  wide?: boolean;
}

export const SHOP_ROUTE_META: Record<string, ShopRouteMeta> = {
  '/': {
    page: 'home',
    title: 'ร้านของคุณ',
    subtitle: 'ยอดขายและรายการวันนี้',
  },
  '/pos': {
    page: 'pos',
    title: 'บันทึกขาย',
    subtitle: 'แตะชื่อสินค้าเพื่อใส่ตะกร้า แล้วกดรับเงิน',
    wide: true,
  },
  '/analytics': {
    page: 'analytics',
    title: 'สรุปยอดขาย',
    subtitle: 'วันนี้',
  },
  '/costs': {
    page: 'costs',
    title: 'รายจ่าย & ต้นทุน',
    subtitle: 'บันทึกวัตถุดิบ ตั้งสูตร และดูกำไรต่อชิ้น',
    wide: true,
  },
  '/settings': {
    page: 'settings',
    title: 'ตั้งค่าร้าน',
    subtitle: 'เพิ่มชื่อและราคาสินค้าสำหรับหน้าบันทึกขาย',
  },
};

export function getShopRouteMeta(pathname: string): ShopRouteMeta {
  return SHOP_ROUTE_META[pathname] ?? SHOP_ROUTE_META['/'];
}
