// ─── Auth (rotas públicas) ────────────────────────────────────────────────────
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

// ─── App Tabs (raiz autenticada) ──────────────────────────────────────────────
export type AppTabParamList = {
  HomeTab: undefined;
  ProductsTab: undefined;
  CartTab: undefined;
  OrdersTab: undefined;
  ProfileTab: undefined;
  AdminTab: undefined;
};

// ─── Stacks filhos das tabs ───────────────────────────────────────────────────
export type HomeStackParamList = {
  Home: undefined;
  ProductDetail: { productId: number };
};

export type ProductsStackParamList = {
  Products: { categoryId?: number; search?: string; tab?: 'digital' | 'physical' } | undefined;
  ProductDetail: { productId: number };
};

export type CartStackParamList = {
  Cart: undefined;
  Checkout: undefined;
  OrderSuccess: { orderId: number };
};

export type OrdersStackParamList = {
  MyOrders: undefined;
  MyDownloads: undefined;
};

export type ProfileStackParamList = {
  Profile: undefined;
  ProfilePersonalData: undefined;
  ProfilePassword: undefined;
  ProfileFavorites: undefined;
  ProfileNotifications: undefined;
  ProfileTerms: undefined;
};

// ─── Admin Stack (separado) ───────────────────────────────────────────────────
export type AdminStackParamList = {
  AdminDashboard: undefined;
  AdminCategoryList: { refreshTimestamp?: number } | undefined;
  AdminCategoryForm: { categoryId?: number } | undefined;
  AdminProductList: { refreshTimestamp?: number } | undefined;
  AdminProductForm: { productId?: number } | undefined;
  AdminOrders: undefined;
  AdminCoupons: undefined;
  AdminCouponForm: { couponId?: number } | undefined;
};

// ─── Root Navigator ───────────────────────────────────────────────────────────
export type RootStackParamList = {
  Auth: undefined;
  App: undefined;
  Admin: undefined;
};
