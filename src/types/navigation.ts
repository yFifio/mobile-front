
export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};


export type AppTabParamList = {
  HomeTab: undefined;
  ProductsTab: undefined;
  CartTab: undefined;
  OrdersTab: undefined;
  ProfileTab: undefined;
  AdminTab: undefined;
};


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

export type RootStackParamList = {
  Auth: undefined;
  App: undefined;
  Admin: undefined;
};
