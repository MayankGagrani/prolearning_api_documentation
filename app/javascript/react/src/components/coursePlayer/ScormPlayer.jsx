import React, { use, useEffect } from "react";
import { useSelector } from "react-redux";
import { CONTENT_URL } from "../../services/APIService";
import axios from "axios";
import { Logout } from "../../services/CommonServices";
import backButton from "../../assests/images/small_left.svg";
import { useNavigate } from "react-router-dom";
import { ScormLoad } from "../javascript/ScormLoad";

const ScormPlayer = () => {
  const oid = useSelector((state) => state.course.COURSE_DETAILS?.OID);
  const cid = useSelector((state) => state.course.COURSE_DETAILS?.CID);
  const currentFilePath = useSelector(
    (state) => state.course.COURSE_DETAILS?.CURRENT_FILE_PATH
  );
  const courseTitle = useSelector((state) => state.course.COURSE_DETAILS.TITLE);
  const navigate = useNavigate();
  const currentSectionId = useSelector(
    (state) => state.course.COURSE_DETAILS?.CURRENT_SECTION_ID
  );

  function loadjquery(src, callback) {
    var script = document.createElement("script");
    script.src = src;
    script.onload = callback; // Call callback once jQuery is loaded
    script.onerror = function () {
      console.error("Error loading jQuery script.");
    };
    document.head.appendChild(script);
  }

  function loadScript(src) {
    var script = document.createElement("script");
    script.src = src;
    document.head.appendChild(script);
  }

  useEffect(() => {
    if (oid && cid && currentFilePath) {
      const url = `${CONTENT_URL}/${oid}/${cid}/protected/${currentFilePath}`;
      axios
        .request(url)
        .then((response) => {
          if (response.status === 200) {
            const iframe = document.getElementById("content-frame-scorm");
            const responseUrl = response.config.url;
            iframe.src = responseUrl;
            localStorage.setItem("scormUrl", responseUrl);
            if (iframe.src) {
              loadjquery("/javascript/jquery-3.2.1.min.js", function () {
                // jQuery is now available
                iframe.src = responseUrl;
                // Load courseScorm.js after jQuery is loaded
                setTimeout(function () {
                  // ScormLoad(iframe.src ,currentSectionId);
                  loadScript("/javascript/scorm.js");
                }, 1000);
              });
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
  }, [oid, cid, currentFilePath]);

  const onBackClick = () => {
    navigate("/my-library");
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
      </div>
      <div className="scorm-container">
        <div className="iframe-wrapper">
          <iframe
            id="content-frame-scorm"
            style={{
              width: "100%",
              height: "100%",
              zIndex: 9999,
            }}
            src=""
            className="vst-ignore vst-skip"
            seamless="seamless"
          />
        </div>
        <div
          id="loading"
          style={{ width: "100%", height: "100%", position: "absolute" }}
        ></div>
        <div
          id="done"
          style={{
            width: "100%",
            height: "100%",
            position: "absolute",
            display: "none",
          }}
        ></div>
        <div
          id="error"
          style={{
            width: "100%",
            height: "100%",
            position: "absolute",
            display: "none",
          }}
        ></div>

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
    </>
  );
};

export default ScormPlayer;
