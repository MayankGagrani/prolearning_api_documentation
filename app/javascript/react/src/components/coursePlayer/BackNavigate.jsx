import React from "react";
import backButton from "../../assests/images/small_left.svg";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";

const BackNavigate = (props) => {
  const navigate = useNavigate();
  const NAVIGATON_SOURCE = useSelector(
    (state) => state.course.COURSE_DETAILS?.NAVIGATON_SOURCE
  );

  const onBackClick = () => {
    if (NAVIGATON_SOURCE) {
      navigate(NAVIGATON_SOURCE);
    } else {
      navigate("/home");
    }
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
