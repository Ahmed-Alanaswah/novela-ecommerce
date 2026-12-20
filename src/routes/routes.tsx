/* eslint-disable react-refresh/only-export-components -- route table module (lazy page bindings), not a component file */
import { lazy } from "react";
import { Navigate, redirect, type LoaderFunctionArgs, type RouteObject } from "react-router";
import Error from "@pages/Error";
import MainLayout from "@layoutes/index";
import ProtectedRoute from "@components/Auth/ProtectedRoute";
import GuestRoute from "@components/Auth/GuestRoute";
import { CATEGORY_SLUG } from "@utils/catalogParams";

const AccountLayout = lazy(() => import("@layoutes/AccountLayout/AccountLayout"));
const Home = lazy(() => import("@pages/Home"));
const Shop = lazy(() => import("@pages/Shop"));
const ProductDetails = lazy(() => import("@pages/ProductDetails"));
const Categories = lazy(() => import("@pages/Categories"));
const About = lazy(() => import("@pages/About"));
const Login = lazy(() => import("@pages/Login"));
const Register = lazy(() => import("@pages/Register"));
const Cart = lazy(() => import("@pages/Cart"));
const Wishlist = lazy(() => import("@pages/Wishlist"));
const Account = lazy(() => import("@pages/Account"));
const Orders = lazy(() => import("@pages/Orders"));
const OrderDetails = lazy(() => import("@pages/OrderDetails"));

const badRequest = () => {
  throw new Response("Bad Request", { status: 400, statusText: "Invalid request" });
};

const notFound = () => {
  throw new Response("Not Found", { status: 404, statusText: "Not Found" });
};

/** Malformed slugs/ids never reach the API: they render the "Invalid request" page. */
const validateCategory = ({ params }: LoaderFunctionArgs) => {
  if (params.category !== undefined && !CATEGORY_SLUG.test(params.category)) badRequest();
  return null;
};
const validateId = ({ params }: LoaderFunctionArgs) => {
  if (!/^[1-9]\d{0,8}$/.test(params.id ?? "")) badRequest();
  return null;
};

/** Old (Phase 1) URLs keep working and land on their new equivalents. */
const legacyRedirects: RouteObject[] = [
  { path: "category", element: <Navigate to="/categories" replace /> },
  {
    path: "category/products/:prefix",
    loader: ({ params, request }) => {
      if (!CATEGORY_SLUG.test(params.prefix ?? "")) badRequest();
      return redirect(`/shop/${params.prefix}${new URL(request.url).search}`);
    },
  },
  { path: "about-us", element: <Navigate to="/about" replace /> },
  { path: "profile", element: <Navigate to="/account" replace /> },
  { path: "profile/orders", element: <Navigate to="/account/orders" replace /> },
];

/** Exported so tests can mount the real route tree in a memory router. */
export const routes: RouteObject[] = [
  {
    path: "/",
    element: <MainLayout />,
    // Only reached when the layout itself fails: a standalone error page.
    errorElement: <Error />,
    children: [
      {
        // Errors in pages (400 for malformed ids/slugs, 404 for unknown paths) render
        // inside the layout, so the header, navigation and footer stay available.
        errorElement: <Error inLayout />,
        children: [
          { index: true, element: <Home /> },
          { path: "shop", element: <Shop /> },
          { path: "shop/:category", element: <Shop />, loader: validateCategory },
          { path: "products/:id", element: <ProductDetails />, loader: validateId },
          { path: "categories", element: <Categories /> },
          { path: "about", element: <About /> },
          { path: "cart", element: <Cart /> },
          { path: "login", element: <GuestRoute><Login /></GuestRoute> },
          { path: "register", element: <GuestRoute><Register /></GuestRoute> },
          {
            element: <ProtectedRoute><AccountLayout /></ProtectedRoute>,
            children: [
              { path: "account", element: <Account /> },
              { path: "account/orders", element: <Orders /> },
              { path: "account/orders/:id", element: <OrderDetails />, loader: validateId },
              { path: "wishlist", element: <Wishlist /> },
            ],
          },
          ...legacyRedirects,
          { path: "*", loader: notFound },
        ],
      },
    ],
  },
];
