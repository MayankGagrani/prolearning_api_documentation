import React, { useEffect, useState } from "react";
import WelcomeBanner from "../layouts/WelcomeBanner";
import MyCertificate from "../layouts/MyCertificate";

const Home = () => {
  return (
    <div className="page-container">
     <WelcomeBanner />
     <MyCertificate />
    </div>
  );
};

export default Home;
