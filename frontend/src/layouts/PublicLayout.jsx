import { Outlet } from "react-router-dom";
import Navbar from "../pages/Navbar";
import Footer from "../pages/Footer";
import PublicNavbar from "../publicWebsite/components/PublicNavbar/PublicNavbar";
import PublicFooter from "../publicWebsite/components/PublicFooter/PublicFooter";
import ScrollToTop from "../components/ScrollToToP.JSX";

function PublicLayout() {
  return (
    <>
      {/* <Navbar /> */}
    <ScrollToTop/>
     <PublicNavbar/>
      <main>
        <Outlet />
      </main>
      <PublicFooter/>

      {/* <Footer /> */}
    </>
  );
}

export default PublicLayout;