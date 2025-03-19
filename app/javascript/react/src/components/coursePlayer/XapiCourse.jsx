import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { CONTENT_URL } from "../../services/APIService";
import axios from "axios";
import { Logout } from "../../services/CommonServices";
import BackNavigate from "./BackNavigate";

const XapiCourse = () => {
  const oid = useSelector((state) => state.course.COURSE_DETAILS?.OID);
  const cid = useSelector((state) => state.course.COURSE_DETAILS?.CID);
  const courseTitle = useSelector((state) => state.course.COURSE_DETAILS.TITLE);
  const currentFilePath = useSelector(
    (state) => state.course.COURSE_DETAILS?.CURRENT_FILE_PATH
  );

  useEffect(() => {
    if (oid && cid && currentFilePath) {
      const url = `${CONTENT_URL}/${oid}/${cid}/protected/${currentFilePath}`;
      axios
        .request(url)
        .then((response) => {
          if (response.status === 200) {
            const iframe = document.getElementById("content-frame-xapi");
            const responseUrl = response.config.url;
            iframe.src = responseUrl;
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

  return (
    <>
      <BackNavigate courseTitle={courseTitle} />
      <div className="scorm-container">
        <iframe
          id="content-frame-xapi"
          style={{
            width: "100%",
            height: "100%",
            zIndex: 9999,
          }}
        />
      </div>
    </>
  );
};

export default XapiCourse;
