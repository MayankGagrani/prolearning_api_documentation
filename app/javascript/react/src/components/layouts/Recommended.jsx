import React from "react";
import SuggestedIcon from "../../assests/images/icons/workbook.svg";
import PerformanceIcon from "../../assests/images/icons/recommendation.svg";
import CalendarIcon from "../../assests/images/icons/calendar.svg";
import MyCertificate from "./MyCertificate";

const Recommended = () => {
  
  return (
    <div className="my-certificate">
      <h2>Recommended For You</h2>
      <div className="row mt-4 mb-4">
        <div className="col">
          <div className="certificate-card">
            <div className="card-icon">
              <img src={SuggestedIcon} alt="Suggested Courses" />
            </div>
            <div>
              <h5>Suggested Courses</h5>
              <p>
                Browse courses based on what you’ve already learned, perfect for
                building your skills further
              </p>
            </div>
          </div>
          <div className="certificate-card">
            <div className="card-icon">
              <img src={PerformanceIcon} alt="Performance Overview" />
            </div>
            <div>
              <h5>Performance Overview</h5>
              <p>
                Track your learning progress at a glance! See your completed
                courses, time spent learning, current streak, and more—all in
                one place.
              </p>
            </div>
          </div>
          <div className="certificate-card">
            <div className="card-icon">
              <img src={CalendarIcon} alt="Calendar" />
            </div>
            <div>
              <h5>Calendar</h5>
              <p>
                Stay organized with your calendar. Keep track of assigned
                training, upcoming events, and the latest announcements.
              </p>
            </div>
          </div>
        </div>
        <div className="col">
          <MyCertificate />
        </div>
      </div>
    </div>
  );
};

export default Recommended;
