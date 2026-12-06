// Admin sidebar. Same tabs as the reference design, plus Brands, Coupons,
// Enquiries, Learning Center and Pages from the plan.
export const ADMIN_NAV = [
  { label: "Dashboard", icon: "dashboard", href: "/admin", exact: true },
  {
    label: "Category",
    icon: "category",
    base: "/admin/categories",
    children: [
      { label: "Category List", href: "/admin/categories" },
      { label: "Add Category", href: "/admin/categories/new" },
    ],
  },
  {
    label: "Products",
    icon: "inventory_2",
    base: "/admin/products",
    children: [
      { label: "Product List", href: "/admin/products" },
      { label: "Add Product", href: "/admin/products/new" },
      { label: "Bulk Price & Stock", href: "/admin/products/bulk" },
    ],
  },
  {
    label: "Brands",
    icon: "verified",
    base: "/admin/brands",
    children: [
      { label: "Brand List", href: "/admin/brands" },
      { label: "Add Brand", href: "/admin/brands/new" },
    ],
  },
  {
    label: "Home Banners",
    icon: "view_carousel",
    base: "/admin/banners",
    children: [
      { label: "Slide List", href: "/admin/banners" },
      { label: "Add Slide", href: "/admin/banners/new" },
    ],
  },
  {
    label: "Coupons",
    icon: "sell",
    base: "/admin/coupons",
    children: [
      { label: "Coupon List", href: "/admin/coupons" },
      { label: "Add Coupon", href: "/admin/coupons/new" },
    ],
  },
  { label: "Users", icon: "group", href: "/admin/users" },
  { label: "Orders", icon: "shopping_bag", href: "/admin/orders" },
  { label: "Enquiries", icon: "mail", href: "/admin/enquiries" },
  {
    label: "Learning Center",
    icon: "school",
    base: "/admin/learning-center",
    children: [
      { label: "Article List", href: "/admin/learning-center" },
      { label: "Add Article", href: "/admin/learning-center/new" },
    ],
  },
  {
    label: "Blogs",
    icon: "article",
    base: "/admin/blogs",
    children: [
      { label: "Blog List", href: "/admin/blogs" },
      { label: "Add Blog", href: "/admin/blogs/new" },
    ],
  },
  { label: "Pages", icon: "description", href: "/admin/pages" },
];
