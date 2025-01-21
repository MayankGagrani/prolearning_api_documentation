import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Link, NavLink } from "react-router-dom";
import { selectTheme } from "../redux/themeSlice";

const Sidebar = (props) => {
  const theme = useSelector(selectTheme);
  return (
    <div className="sidebar-wrapper border-end bg-white" id="sidebar-wrapper">
      <div className="list-group list-group-flush">
        <div className="vst-logo-wrapper"></div>
        <Link
          to="/home"
          className={`list-group-item list-group-item-action list-group-item-light p-3 active ${theme}`}
        >
          <span> Home</span>
        </Link>
        <Link
          to="/search"
          className="list-group-item list-group-item-action list-group-item-light p-3 "
        >
          <span>Search</span>
        </Link>
        <span className="sidebar-text">MY SHELVES</span>
        <Link
          to="/my-library"
          className="list-group-item list-group-item-action list-group-item-light p-3 "
        >
          My Library
        </Link>
      </div>
      <div className="button-group-with-line">
        <button
          className="list-group-item  list-group-item-light "
          id="sidebarToggle"
        >
          My Account
        </button>
        <button
          className="list-group-item  list-group-item-light"
          id="sidebarToggle"
          // onClick={true}
        >
          Help
        </button>
        <button
          className="list-group-item  list-group-item-light vst-icon-with-text"
          id="sidebarToggle"
          // onClick={true}
        >
          Feedback
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
