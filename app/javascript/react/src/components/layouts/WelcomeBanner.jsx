import React from "react";
import { useNavigate } from "react-router-dom";
import WelcomeImage from "../../assests/images/banner/welcome-image.png";
import WelcomeBannerImage from "../../assests/images/banner/welcomeBanner.svg";

const WelcomeBanner = () => {
  const navigate = useNavigate();

  const onSearchClick = () => {
    navigate("/search");
  };
  const style = {
    backgroundImage: `url(${WelcomeBannerImage})`,
  };
  return (
    <div className="welcome-banner" style={style}>
      <div className="heading-banner">
        <h2>
          Welcome to the Professional <br />
          Learning Hub!
        </h2>

        <button className="link-to-search" onClick={onSearchClick}>
          Discover Courses
        </button>
      </div>
      <div>
        <img src={WelcomeImage} alt="welcome " />
      </div>
    </div>
  );
};

export default WelcomeBanner;
