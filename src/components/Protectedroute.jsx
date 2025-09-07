import Cookies from "js-cookie"
import { Navigate, Outlet } from "react-router-dom"

const Protectedroute = () => {

  const isAuth = Cookies.get("token")
  return isAuth ? <Outlet/> : <Navigate to="/" />
}

export default Protectedroute