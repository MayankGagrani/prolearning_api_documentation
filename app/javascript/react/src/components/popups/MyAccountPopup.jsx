import { render } from "@testing-library/react";
import React, { useEffect, useState } from "react";
import { Button, Dropdown, Modal } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { FETCH_USER, LOGIN_URL } from "../../services/APIService";
import { useDispatch, useSelector } from "react-redux";
import CloseWhiteIcon from "../../assests/images/icons/Closewhite.svg";
import EditIcon from "../../assests/images/icons/EditIcon.svg";
import LockIcon from "../../assests/images/icons/LockIcon.svg";
import LogoutIcon from "../../assests/images/icons/LogoutIcon.svg";
import { logout } from "../../redux";

 const MyAccountPopup = ({showModal,closeModal}) => {
  if (!showModal) return null; 
  const [dropdownValue, setDropdownValue] = useState("English");
  const [loading, setLoading] = useState(true); // To track user dawta loading
  const dispatch = useDispatch();
  const sortcolorTheme = useSelector((state) => state.theme.COLOR_THEME);
  const user = useSelector((state) => state.login.USER_DETAILS);
   const email = user?.email;
  const firstLetter = user?.first_name.charAt(0).toUpperCase();
  const userName = user?.first_name + " " + user?.last_name;
 
  const {
    default: defaultColor,
    light,
    lightest,
    dark,
    lighter,
  } = sortcolorTheme;


  const handleSelect = (selectedValue) => {
    setDropdownValue(selectedValue);
  };

  const confirmLogout = () => {
    window.location.href = `https://login-dev.vitalsource.com/logout?context=prolearninghub&redirect_uri=${window.location.origin}/login?&brand=prolearninghub-dev.vitalsource.com&method=universal&auth_host=prolearninghub-dev.vitalsource.com&auth_protocol=https`;
    setTimeout(() => {
      dispatch(logout());
    }, 3000);
  };


  return(
    <> 
      <div className="custom-modal-overlay" data-testid="MyAccount">
        <div className="custom-modal">
          <div
            className="modal-header"
            style={{ backgroundColor: defaultColor }}
          >
            <h5>My Account</h5>
            <button onClick={closeModal}  className="close-btn">
              <img src={CloseWhiteIcon} alt="close" />
            </button>
          </div>
          <div className="modal-body">
            {!loading ? (
              <div>Loading...</div>
            ) : (
              <div className="user-info">
                <div className="avatar">{firstLetter}</div>
                <p className="user-name">{userName}</p>
                <p className="user-email">{email}</p>
                <div className="edit-user">
                  <a href="#Edit-Profile" style={{ color: defaultColor }}>
                    <img src={EditIcon} alt="edit" /> Edit Profile
                  </a>
                  <a href="#Reset-Password" style={{ color: defaultColor }}>
                    <img src={LockIcon} alt="reset" /> Reset Password
                  </a>
                </div>
              </div>
            )}

            <div className="lang mb-4 mt-4">
              <label className="mb-1">Select Language</label>
              <Dropdown onSelect={handleSelect}>
                <Dropdown.Toggle className="custom-dropdown-toggle">
                  {dropdownValue || "Select an Option"}
                </Dropdown.Toggle>

                <Dropdown.Menu className="custom-dropdown-menu">
                  <Dropdown.Item eventKey="English">English</Dropdown.Item>
                  <Dropdown.Item eventKey="English(UK)">
                    English(UK)
                  </Dropdown.Item>
                  <Dropdown.Item eventKey="Dansk">Dansk</Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
            <button
              className="btn-logout"
              onClick={confirmLogout}
              style={{ backgroundColor: defaultColor }}
              data-testid="logout"
              aria-label="Sign out" 
            >
              <img src={LogoutIcon} alt="Signout" />
              Sign Out
            </button>
            <div className="logout-section">
              <div className="d-flex flex-column align-items-center w-100">
                <div className="links-row mb-2 d-flex  justify-content-between">
                  <a href="#CA-Notice" style={{ color: defaultColor }}>
                    CA Notice of Collection
                  </a>
                  <a href="#About-Us" style={{ color: defaultColor }}>
                    About Us
                  </a>
                  <a href="#Privacy-Policy" style={{ color: defaultColor }}>
                    Privacy Policy
                  </a>
                </div>
                <div className="links-row d-flex justify-content-center">
                  <a href="#Cookie-Settings" style={{ color: defaultColor }}>
                    Cookie Settings
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default MyAccountPopup;
