import React from "react";
import backButton from "../../assests/images/small_left.svg";
import { useNavigate } from "react-router-dom";

const BackNavigate = (props) => {
  const navigate = useNavigate();
  const onBackClick = () => {
    navigate("/my-library");
  };
  return (
    <div className="back-button-nav">
      <button
        data-testid="back-button"
        className="back-button vst-button-size-large vst-button-variant-naked  vst-button-rectangle"
        onClick={onBackClick}
      >
        <img src={backButton} alt="Back" className="back-icon" />
        Back
      </button>

      <h1 className="course-title">{props.courseTitle}</h1>
    </div>
  );
};

export default BackNavigate;
