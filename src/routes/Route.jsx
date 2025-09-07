import { createBrowserRouter } from "react-router-dom";
import Signup from "../pages/Signup";
import Login from "../pages/Login";
import ProductDashboard from "../layout/ProductDashboard";
import Allproduct from "../pages/Admin/Allproducts";
import Addproducts from "../pages/Admin/Addproducts";
import Protectedroute from "../components/Protectedroute";
import Notfound from "../pages/Notfound";

const Route = createBrowserRouter([
  {
    path: "/",
    element: <Login />,
  },
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/sign-up",
    element: <Signup />,
  },
  //   {
  //     path: "/dashboard/",
  //     element: <ProductDashboard />,
  //     children: [
  //       {
  //         path: "product-list",
  //         element: <Allproduct />,
  //       },
  //       {
  //         path: "add-products",
  //         element: <Addproducts />,
  //       },
  //     ],
  //   },

  {
    path: "/dashboard/",
    element: <Protectedroute />,
    children: [
      {
        path: "",
        element: <ProductDashboard />,
        children: [
          {
            path: "product-list",
            element: <Allproduct />,
          },
          {
            path: "add-products",
            element: <Addproducts />,
          },
          {
            path: "update-products/:id",
            element: <Addproducts />,
          },
        ],
      },
    ],
  },
  {
    path: "*",
    element: <Notfound />,
  },
]);

export default Route;
