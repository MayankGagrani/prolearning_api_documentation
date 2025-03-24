import React, { useEffect, useState } from "react";
import WelcomeBanner from "../layouts/WelcomeBanner";
import Recommended from "../layouts/Recommended";
import MyProgress from "../layouts/MyProgress";
import NeedHelp from "../layouts/NeedHelp";

const Home = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="page-container" data-testid="home-page">
      {!loading ? (
        <>
          <WelcomeBanner />
          <MyProgress />
          <Recommended /> 
          <NeedHelp />
        </>
      ) : (
        <>
          <div
            id="staticloader"
            className="vst-dot-loader vst-dot-loader-option-3dot  vst-dot-loader-size-large "
          >
            <div></div>
            <div></div>
            <div></div>
            <div></div>
            <div></div>
          </div>
        </>
      )}
    </div>
  );
};

export default Home;
