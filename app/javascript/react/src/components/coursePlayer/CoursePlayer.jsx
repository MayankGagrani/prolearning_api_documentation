import React, { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import CourseToc from "./CourseToc";
import { CONTENT_URL } from "../../services/APIService";
import axios from "axios";
import { Logout } from "../../services/CommonServices";
import backButton from "../../assests/images/small_left.svg";
import { useSelector } from "react-redux";
import VideoPlayer from "./VideoPlayer";

const CoursePlayer = () => {
  const iframeRef = useRef(null);
  const navigate = useNavigate();
  const [sideBarToggle, setSideBarToggle] = useState(false);
  const courseTitle = useSelector((state) => state.course.COURSE_DETAILS.TITLE);
  const tocLength = useSelector(
    (state) => state.course.COURSE_DETAILS?.TOC?.length || 0
  );
  const [videoUrl, setVideoUrl] = useState(null);

  const loadContent = (contentId, cid, oid, file_path, updatedType) => {
    const url = `${CONTENT_URL}/${oid}/${cid}/protected/${file_path}`;

    if (updatedType === "video") {
      setVideoUrl(url);
    } else {
      axios
        .request(url)
        .then((response) => {
          if (response.status === 200) {
            const iframe = document.getElementById("content-iframe-course");
            const responseUrl = response.config.url;
            if (updatedType === "html") {
              iframe.src = responseUrl;
            } else if (updatedType === "scorm") {
              iframe.src = responseUrl;
            }
            else if (updatedType === "xapi") {
              iframe.src = responseUrl;
            }       
          }
        })
        .catch((error) => {
          if (error.response?.status === 401) {
            Logout();
          } else {
            console.error("Error fetching content:", error.response?.data);
          }
        });
    }
  };

  const onBackClick = () => {
    navigate("/my-library");
  };
  
  const onSidebarToggle = () => {
    setSideBarToggle(!sideBarToggle);
  };

  return (
    <>
      <div className="back-button-nav">
        <button
          className="back-button vst-button-size-large vst-button-variant-naked  vst-button-rectangle"
          onClick={onBackClick}
        >
          <img src={backButton} alt="Back" className="back-icon" />
          Back
        </button>

        <h1 className="course-title">{courseTitle}</h1>
      </div>
      <div class={tocLength >= 1 ? "component-container" : ""}>
        <div className={tocLength >= 1 ? "content-frame" : ""}>
          <div className="content">
            <CourseToc
              loadContent={loadContent}
              setVideoUrl={setVideoUrl}
              tocLength={tocLength}
              sideBarToggle={sideBarToggle}
              onSidebarToggle={onSidebarToggle}
            />

            <div
              className={
                tocLength <= 1 ? "single-content-wrapper" : sideBarToggle
                 
                  ? "content-wrapper-full" : "content-wrapper"
              }
            >
              {videoUrl ? (
                <VideoPlayer videoUrl={videoUrl} />
              ) : (
                <iframe ref={iframeRef} id="content-iframe-course" />
              )}
            </div>
            <div
              id="scormdebug"
              style={{
                width: "50%",
                height: "50%",
                position: "absolute",
                display: "none",
                top: "0",
                left: "0",
                overflowX: "scroll",
                border: "1px solid black",
              }}
            >
              DEBUG
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CoursePlayer;
