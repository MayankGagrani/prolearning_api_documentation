import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { NavLink } from "react-router-dom";
import { Image } from "react-bootstrap";
import VstLogo from "../../assests/images/vitalsource_logo.svg";
import HomeIcon from "../../assests/images/home.svg";
import SearchIcon from "../../assests/images/search.svg";
import MyAccountIcon from "../../assests/images/account_small.svg";
import HelpIcon from "../../assests/images/question_circle.svg";
import FeedbackIcon from "../../assests/images/chat.svg";
import MyAccountPopup from "../popups/MyAccountPopup";

const SideBarContent = () => {
  const sortColorTheme = useSelector((state) => state.theme.COLOR_THEME);
  const { default: defaultColor, lightest, dark, lighter } = sortColorTheme;
  const [showModal, setShowModal] = useState(false);

  // Function to close modal
  const closeModal = () => {
    setShowModal(!showModal);
  };

  return (
    <div className="sidebar-wrapper border-end" id="sidebar-wrapper">
      <div className="list-group list-group-flush">
        <div className="vst-logo-wrapper">
          <Image
            src={VstLogo}
            alt="VitalSource Logo"
            className="sidebar-logo"
          />
        </div>

        {/* Home Link */}
        <NavLink
          to="/home"
          className="list-group-item list-group-item-action list-group-item-light p-3"
          style={({ isActive }) => ({
            backgroundColor: isActive ? lightest : "transparent",
            borderRight: isActive ? `8px solid ${defaultColor}` : "none",
          })}
        >
          <span>
            <Image
              src={HomeIcon}
              alt="Home"
              style={{
                width: "18px",
                height: "18px",
                marginRight: "8px",
                verticalAlign: "middle",
                marginTop: "-5px",
              }}
            />
          </span>
          <span>Home</span>
        </NavLink>

        {/* Search Link */}
        <NavLink
          to="/search"
          className="list-group-item list-group-item-action list-group-item-light p-3"
          style={({ isActive }) => ({
            backgroundColor: isActive ? lightest : "transparent",
            borderRight: isActive ? `8px solid ${defaultColor}` : "none",
          })}
        >
          <span>
            <Image
              src={SearchIcon}
              alt="Search"
              style={{
                width: "18px",
                height: "18px",
                marginRight: "8px",
                verticalAlign: "middle",
                marginTop: "-5px",
              }}
            />
          </span>
          <span>Search</span>
        </NavLink>

        <span className="sidebar-text">MY SHELVES</span>

        {/* My Library Link */}
        <NavLink
          to="/my-library"
          className="list-group-item list-group-item-action list-group-item-light p-3"
          style={({ isActive }) => ({
            backgroundColor: isActive ? lightest : "transparent",
            borderRight: isActive ? `8px solid ${defaultColor}` : "none",
          })}
        >
          My Library
        </NavLink>
      </div>

      <div className="button-group-with-line">
        <button
          className="list-group-item list-group-item-light"
          onClick={closeModal} // Open modal
        >
          <img
            src={MyAccountIcon}
            alt="My Account"
            style={{
              width: "16px",
              height: "16px",
              marginRight: "8px",
              verticalAlign: "middle",
            }}
          />
          My Account
        </button>

        <button className="list-group-item list-group-item-light">
          <Image
            src={HelpIcon}
            alt="Help"
            style={{
              width: "16px",
              height: "16px",
              marginRight: "8px",
              verticalAlign: "middle",
            }}
          />
          Help
        </button>

        <button className="list-group-item list-group-item-light">
          <Image
            src={FeedbackIcon}
            alt="Feedback"
            style={{
              width: "16px",
              height: "16px",
              marginRight: "8px",
              verticalAlign: "middle",
            }}
          />
          Feedback
        </button>
      </div>

      {/* Conditionally render the modal */}
      <MyAccountPopup showModal={showModal} closeModal={closeModal} />
    </div>
  );
};

export default SideBarContent;
